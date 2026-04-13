import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginAPI } from '../../../shared/services/api';
import { decodeToken, isTokenExpired, JWTPayload } from '../../../shared/utils/jwtHelper';
import { enableBiometricLogin, disableBiometricLogin, isBiometricLoginEnabled, checkBiometricSupport, getBiometricUsername} from '../../../shared/utils/biometricAuth';
import { getDeviceId } from '../../../shared/utils/permissions';
import { getPermissionStore } from '../store/storeHelper';

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;


interface User {
  username: string;
  userId?: string;
  sessionId?: string;
  email?: string;
  role?: string;
}

interface SSOModule {
  icon_name: string;
  is_active: boolean;
  module_id: number;
  role_code: string;
  description: string;
  module_code: string;
  module_name: string;
  module_path: string;
}

interface SSOUserData {
  user_id: number;
  company_id: number;
  company_name: string;
  username: string;
  is_active: boolean;
  first_name: string;
  last_name: string;
  email: string;
  role_name: string;
  role_code: string;
  allowed_modules: SSOModule[];
}

interface AuthState {
  // State
  user: User | null;
  token: string | null;
  tokenPayload: JWTPayload | null;
  expiresIn: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  ssoUserData: SSOUserData | null;
  hasHRISAccess: boolean;
  sessionExpired: boolean;
  biometricEnabled: boolean; 
  
  // Actions
  login: (username: string, password: string, storedToken?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  loadToken: () => Promise<void>;
  checkTokenExpiry: () => Promise<boolean>;
  startTokenExpiryCheck: () => void;
  stopTokenExpiryCheck: () => void;
  fetchSSOUserData: (userId: string, token: string) => Promise<{ success: boolean; error?: string }>;
  checkModuleAccess: (moduleName: string) => boolean;
  getModuleByName: (moduleName: string) => SSOModule | null;
  clearSessionExpired: () => void;

  enableBiometric: (token: string) => Promise<boolean>;
  disableBiometric: () => Promise<void>;
  loadBiometricStatus: () => Promise<void>;
  //refreshTokenWithDevice: () => Promise<string | null>;
  refreshTokenWithDevice: () => Promise <{ success: true; token: string }| { success: false; reason: 'unauthorized' | 'locked' | 'error' }| null >;
}

// ============================================
// Constants
// ============================================
const TOKEN_CHECK_INTERVAL_MS = 30000;

const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  TOKEN_EXPIRY: 'token_expiry',
  USER_DATA: 'user_data',
  TOKEN_PAYLOAD: 'token_payload',
  SSO_USER_DATA: 'sso_user_data',
} as const;

// ============================================
// Zustand Store
// ============================================
export const useAuthStore = create<AuthState>()((set, get) => {
  //let expiryCheckInterval: NodeJS.Timeout | null = null;
  let expiryCheckInterval: ReturnType<typeof setInterval> | null = null;

  return {
    // Initial state
    user: null,
    token: null,
    tokenPayload: null,
    expiresIn: null,
    isAuthenticated: false,
    isLoading: false,
    ssoUserData: null,
    hasHRISAccess: false,
    sessionExpired: false,
    biometricEnabled: false,

    clearSessionExpired: () => {
      set({ sessionExpired: false });
    },

    // Check if token is expired
    checkTokenExpiry: async () => {
      const { token, logout } = get();
      
      if (!token) {
        return false;
      }

      if (isTokenExpired(token)) {
        // Set flag for UI to display alert, then logout
        set({ sessionExpired: true });
        await logout();
        return true;
      }
      
      return false;
    },

    // Start periodic token expiry check
    startTokenExpiryCheck: () => {
      const { checkTokenExpiry } = get();
      
      // Clear any existing interval
      if (expiryCheckInterval) {
        clearInterval(expiryCheckInterval);
      }

      expiryCheckInterval = setInterval(() => {
        checkTokenExpiry();
      }, TOKEN_CHECK_INTERVAL_MS);
    },

    // Stop periodic token expiry check
    stopTokenExpiryCheck: () => {
      if (expiryCheckInterval) {
        clearInterval(expiryCheckInterval);
        expiryCheckInterval = null;
      }
    },

    // Fetch SSO User Data
    fetchSSOUserData: async (userId: string, token: string) => {
      try {
        const response = await fetch(`${API_BASE_URL}/sso/user/${userId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch SSO user data: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.status === 'success' && result.data?.length > 0) {
          const ssoUserData: SSOUserData = result.data[0];
          
          const hasHRIS = ssoUserData.allowed_modules.some(
            (module) => module.module_name === 'HRIS' && module.is_active
          );

          set({
            ssoUserData,
            hasHRISAccess: hasHRIS,
          });

          return { success: true };
        }
        
        throw new Error('No SSO user data found');
      } catch (error) {
        return { success: false };
      }
    },

    // Check if user has access to a specific module
    checkModuleAccess: (moduleName: string) => {
      const { ssoUserData } = get();
      
      if (!ssoUserData?.allowed_modules) {
        return false;
      }

      return ssoUserData.allowed_modules.some(
        (module) => module.module_name === moduleName && module.is_active
      );
    },

    // Get module by name
    getModuleByName: (moduleName: string) => {
      const { ssoUserData } = get();
      
      if (!ssoUserData?.allowed_modules) {
        return null;
      }

      return ssoUserData.allowed_modules.find(
        (module) => module.module_name === moduleName && module.is_active
      ) ?? null;
    },

    /**
     * Login user with username/password OR biometric token
     * @param username - User's username (can be empty if using biometricToken)
     * @param password - User's password (can be empty if using biometricToken)
     * @param biometricToken - Optional: Token from biometric authentication
     */

    // Login Action
    login: async (username: string, password: string, biometricToken?: string) => {
      set({ isLoading: true });
      
      try {
        let data;
        let decodedToken;

        if (biometricToken) {
          if (isTokenExpired(biometricToken)) {
            set({ isLoading: false });
            return { 
              success: false, 
              error: 'Session expired. Please login with your password.' 
            };
          }
          // Decode the biometric token
          decodedToken = decodeToken(biometricToken);
          
          if (!decodedToken) {
            set({ isLoading: false });
            return { 
              success: false, 
              error: 'Invalid session. Please login with your password.' 
            };
          }
          // Use the biometric token as the auth token
          data = {
            token: biometricToken,
            expiresIn: decodedToken.exp || 3600, 
            username: decodedToken.username || '',
          };

        } else {
          // Call your login API with username/password
          data = await loginAPI(username, password, 'mobile');
          decodedToken = decodeToken(data.token);

          if (!decodedToken) {
            throw new Error('Failed to decode token');
          }
        }
        
        const userData: User = {
          username: decodedToken.username || data.username,
          userId: decodedToken.userId,
          sessionId: decodedToken.sessionId,
          email: decodedToken.email,
          role: decodedToken.role,
        };
        
        // Fetch SSO user data to check HRIS access
        if (decodedToken.userId) {
          const ssoResult = await get().fetchSSOUserData(decodedToken.userId, data.token);
          
          if (!ssoResult.success) {
            set({ isLoading: false });
            return { 
              success: false, 
              error: 'Unable to verify access permissions' 
            };
          }

          if (!get().hasHRISAccess) {
            set({ 
              isLoading: false,
              ssoUserData: null,
              hasHRISAccess: false,
            });
            
            return { 
              success: false, 
              error: 'Invalid credentials' 
            };
          }
        }

        const deviceId = await getDeviceId();
        
        // Save to AsyncStorage after HRIS check passes
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.AUTH_TOKEN, data.token],
          [STORAGE_KEYS.TOKEN_EXPIRY, String(data.expiresIn)],
          [STORAGE_KEYS.USER_DATA, JSON.stringify(userData)],
          [STORAGE_KEYS.TOKEN_PAYLOAD, JSON.stringify(decodedToken)],
          [STORAGE_KEYS.SSO_USER_DATA, JSON.stringify(get().ssoUserData)],
        ]);
        const { setEmployeeId, syncSystemAccess } = getPermissionStore();
        //const { setEmployeeId } = require('./permissionStore').usePermissionStore.getState();
        const ssoData = get().ssoUserData;
        if (ssoData?.user_id) {
          await setEmployeeId(ssoData.user_id);
        }
        // Update store with authenticated state
        set({
          token: data.token,
          tokenPayload: decodedToken,
          user: userData,
          expiresIn: String(data.expiresIn),
          isAuthenticated: true,
          isLoading: false,
        });
        
        // Try to sync system access immediately if we have a stored push token
        //const { syncSystemAccess } = require('./permissionStore').usePermissionStore.getState();
        try {
          await syncSystemAccess();
        } catch (error) {
          //console.log('Will sync system access after permissions are granted');
        }
        // Start token expiry monitoring
        get().startTokenExpiryCheck();
        
        return { success: true };
        
      } catch (error: unknown) {
        set({ 
          isLoading: false,
          ssoUserData: null,
          hasHRISAccess: false,
        });
        
        const errorMessage = error instanceof Error 
          ? error.message 
          : 'Login failed. Please try again.';
        
        return { success: false, error: errorMessage };
      }
    },
    refreshTokenWithDevice: async () => {
      try {
        const username = await getBiometricUsername();
        if (!username) {
          //console.warn('No stored username found for token refresh');
          return { success: false, reason: 'error' } as const;
        }

        const deviceId = await getDeviceId();
        if (!deviceId) {
          //console.warn('Could not retrieve device ID');
          return { success: false, reason: 'error' } as const;
        }

        //console.log('Refreshing token for:', username, 'device:', deviceId);
        const response = await fetch(`${API_BASE_URL}/sso/app/refresh-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, device_id: deviceId }),
        });
        //console.log('Refresh token response status:', response.status);
        const data = await response.json().catch(() => ({}));
        //console.log('Refresh token response body:', data);

        if (response.status === 401) {
          return { success: false, reason: 'unauthorized' } as const;
        }

        if (response.status === 423) {
          return { success: false, reason: 'locked' } as const;
        }

        if (!response.ok) {
          return { success: false, reason: 'error' } as const;
        }

        const freshToken = data.token ?? data.access_token ?? data.data?.token ?? null;
        if (!freshToken) {
          return { success: false, reason: 'error' } as const;
        }
        return { success: true, token: freshToken } as const;
      } catch (error) {
        return { success: false, reason: 'error' } as const;
      }
    },


    // Logout Action
    logout: async () => {
      try {
        get().stopTokenExpiryCheck();
        
        await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
        
        set({
          user: null,
          token: null,
          tokenPayload: null,
          expiresIn: null,
          isAuthenticated: false,
          ssoUserData: null,
          hasHRISAccess: false,
        });
      } catch (error) {
        //console.error('Logout error:', error);
      }
    },

    // Set User Action
    setUser: (user: User) => {
      set({ user });
      AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    },
    
    // Load Token from Storage
    loadToken: async () => {
      try {
        const values = await AsyncStorage.multiGet(Object.values(STORAGE_KEYS));
        
        const storedToken = values[0][1];
        const storedExpiry = values[1][1];
        const storedUserData = values[2][1];
        const storedTokenPayload = values[3][1];
        const storedSSOData = values[4][1];
        
        if (!storedToken || !storedUserData) {
          return;
        }

        // Check if token is expired
        if (isTokenExpired(storedToken)) {
          await get().logout();
          return;
        }
        
        const userData: User = JSON.parse(storedUserData);
        const tokenPayload: JWTPayload | null = storedTokenPayload 
          ? JSON.parse(storedTokenPayload) 
          : null;
        const ssoUserData: SSOUserData | null = storedSSOData
          ? JSON.parse(storedSSOData)
          : null;

        const hasHRIS = ssoUserData?.allowed_modules.some(
          (module) => module.module_name === 'HRIS' && module.is_active
        ) ?? false;

        set({
          token: storedToken,
          tokenPayload,
          user: userData,
          expiresIn: storedExpiry,
          isAuthenticated: true,
          ssoUserData,
          hasHRISAccess: hasHRIS,
        });

        // Fetch fresh SSO data if not in storage
        if (!ssoUserData && userData.userId && storedToken) {
          await get().fetchSSOUserData(userData.userId, storedToken);
        }
      } catch (error) {
        await get().logout();
      }
    },
 

    /**
     * @param token - The auth token to save for biometric login
     * @returns true if enabled successfully, false otherwise
     */
    enableBiometric: async (token: string) => {
      try {
        const isSupported = await checkBiometricSupport();
        if (!isSupported) return false;

        // Get username from current auth state
        const { user } = get();
        const username = user?.username ?? '';

        // Pass username so it gets saved to SecureStore
        const success = await enableBiometricLogin(token, username);
        
        if (success) {
          set({ biometricEnabled: true });
        }
        return success;
      } catch (error) {
        return false;
      }
    },

   
    disableBiometric: async () => {
      try {
        await disableBiometricLogin();
        set({ biometricEnabled: false });
        //console.log('Biometric login disabled');
      } catch (error) {
        //console.error('Error disabling biometric:', error);
      }
    },

    loadBiometricStatus: async () => {
      try {
        const isEnabled = await isBiometricLoginEnabled();
        set({ biometricEnabled: isEnabled });
      } catch (error) {
        //console.error('Error loading biometric status:', error);
        set({ biometricEnabled: false });
      }
    },
  };
});