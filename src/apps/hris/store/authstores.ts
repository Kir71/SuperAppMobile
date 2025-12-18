import { EXPO_API_BASE_URL } from '@env';
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginAPI, ApiError } from '../../../shared/services/api';
import { decodeToken, isTokenExpired, JWTPayload } from '../../../shared/utils/jwtHelper';
import { Alert } from 'react-native';

export const API_BASE_URL = EXPO_API_BASE_URL;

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
  user: User | null;
  token: string | null;
  tokenPayload: JWTPayload | null;
  expiresIn: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  ssoUserData: SSOUserData | null; 
  hasHRISAccess: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  loadToken: () => Promise<void>;
  checkTokenExpiry: () => Promise<boolean>; 
  startTokenExpiryCheck: () => void; 
  stopTokenExpiryCheck: () => void; 
  fetchSSOUserData: (userId: string, token: string) => Promise<{ success: boolean; error?: string }>;
  checkModuleAccess: (moduleName: string) => boolean; 
  getModuleByName: (moduleName: string) => SSOModule | null; 
  
}
let expiryCheckInterval: NodeJS.Timeout | null = null;
// Zustand Store
// ============================================
export const useAuthStore = create<AuthState>((set, get) => ({
  // Initial state
  user: null,
  token: null,
  tokenPayload: null,
  expiresIn: null,
  isAuthenticated: false,
  isLoading: false,
  ssoUserData: null,
  hasHRISAccess: false,

  

  checkTokenExpiry: async () => {
    const { token, logout } = get();
    
    if (!token) {
      return false;
    }
    // Check if token is expired
    if (isTokenExpired(token)) {
      Alert.alert(
        'Session Expired',
        'Your session has expired. Please login again.',
        [
          {
            text: 'OK',
            onPress: () => logout(),
          },
        ],
        { cancelable: false }
      );
      return true; 
    }
    return false; 
  },

  startTokenExpiryCheck: () => {
    const { checkTokenExpiry } = get();
    if (expiryCheckInterval) clearInterval(expiryCheckInterval);

    expiryCheckInterval = setInterval(() => {
      checkTokenExpiry();
    }, 30000);
  },
  // Stop Token Expiry Check
  stopTokenExpiryCheck: () => {
    if (expiryCheckInterval) {
      clearInterval(expiryCheckInterval);
      expiryCheckInterval = null;
    }
  },

  // Fetch SSO User Data (for module access)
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
      
      if (result.status === 'success' && result.data && result.data.length > 0) {
        const ssoUserData: SSOUserData = result.data[0];
        
        // Check if user has HRIS access
        const hasHRIS = ssoUserData.allowed_modules.some(
          (module: SSOModule) => module.module_name === 'HRIS' && module.is_active
        );

        // Save SSO data to AsyncStorage
        //await AsyncStorage.setItem('sso_user_data', JSON.stringify(ssoUserData));
        
        // Update store
        set({
          ssoUserData: ssoUserData,
          hasHRISAccess: hasHRIS,
        });

        return { success: true };
      } else {
        throw new Error('No SSO user data found');
      }
    } catch (error: any) {
      //console.error('Fetch SSO user data error:', error);
      return { 
        success: false, 
        //error: error.message || 'Failed to fetch SSO user data' 
      };
    }
  },

  // Check Module Access
  checkModuleAccess: (moduleName: string) => {
    const { ssoUserData } = get();
    
    if (!ssoUserData || !ssoUserData.allowed_modules) {
      return false;
    }

    return ssoUserData.allowed_modules.some(
      (module: SSOModule) => module.module_name === moduleName && module.is_active
    );
  },

  // Get Module by Name
  getModuleByName: (moduleName: string) => {
    const { ssoUserData } = get();
    
    if (!ssoUserData || !ssoUserData.allowed_modules) {
      return null;
    }

    return ssoUserData.allowed_modules.find(
      (module: SSOModule) => module.module_name === moduleName && module.is_active
    ) || null;
  },

  // Login Action
  login: async (username: string, password: string) => {
    set({ isLoading: true });
    
    try {
      // Call API service
      const data = await loginAPI(username, password);
      const decodedToken = decodeToken(data.token);

      if (!decodedToken) {
        throw new Error('Failed to decode token');
      }
      
      // Create user object from decoded token
      const userData: User = {
        username: decodedToken.username || data.username,
        userId: decodedToken.userId,
        sessionId: decodedToken.sessionId,
        email: decodedToken.email,
        role: decodedToken.role,
      };
      
      // Save to AsyncStorage
      // await AsyncStorage.multiSet([
      //   ['auth_token', data.token],
      //   ['token_expiry', String(data.expiresIn)],
      //   ['user_data', JSON.stringify(userData)],
      //   ['token_payload', JSON.stringify(decodedToken)],
      // ]);
      
      // Update Zustand store
      // set({
      //   token: data.token,
      //   tokenPayload: decodedToken,
      //   user: userData,
      //   expiresIn: String(data.expiresIn),
      //   isAuthenticated: true,
      //   isLoading: false,
      // });
    
      // Fetch SSO user data to check HRIS access
      if (decodedToken.userId) {
        //console.log('Fetching SSO user data for userId:', decodedToken.userId);
        const ssoResult = await get().fetchSSOUserData(decodedToken.userId, data.token);
        
        if (!ssoResult.success) {
          //console.warn('Failed to fetch SSO user data:', ssoResult.error);
          // You can decide whether to proceed or fail here
          // For now, we'll show a warning but allow login
          set({ isLoading: false });
          return { 
            success: false, 
            error: 'Unable to verify access permissions' 
          };
        }

        // Check HRIS access
        // const hasAccess = get().hasHRISAccess;
        
        // if (!hasAccess) {
        //   // User doesn't have HRIS access - logout and show error
        //   await get().logout();
        //   set({ isLoading: false });
          
        //   // Alert.alert(
        //   //   'Access Denied',
        //   //   'You do not have permission to access the HRIS module. Please contact your administrator.',
        //   //   [{ text: 'OK' }]
        //   // );
          
        //   return { 
        //     success: false, 
        //     //errorRIS module access' 
        //   };
        // }
        //console.log('HRIS access verified!');
      const hasAccess = get().hasHRISAccess;
        
        if (!hasAccess) {
          // User doesn't have HRIS access
          // Don't save anything, don't set authenticated
          set({ 
            isLoading: false,
            // Clear any temporary SSO data
            ssoUserData: null,
            hasHRISAccess: false,
          });
          
          return { 
            success: false, 
            //error: 'No HRIS module access' 
            error: 'Invalid credentials' 
          };
        }
        
        // HRIS access verified! Now we can proceed
      }
      
      // ONLY NOW save to AsyncStorage (after HRIS check passed)
      await AsyncStorage.multiSet([
        ['auth_token', data.token],
        ['token_expiry', String(data.expiresIn)],
        ['user_data', JSON.stringify(userData)],
        ['token_payload', JSON.stringify(decodedToken)],
        ['sso_user_data', JSON.stringify(get().ssoUserData)], // Save SSO data now
      ]);
      
      // ONLY NOW update Zustand store with authenticated state
      set({
        token: data.token,
        tokenPayload: decodedToken,
        user: userData,
        expiresIn: String(data.expiresIn),
        isAuthenticated: true, // CHANGED: Only set this AFTER HRIS check passes
        isLoading: false,
        // ssoUserData and hasHRISAccess already set by fetchSSOUserData
      });
      
      // Start token expiry monitoring
      get().startTokenExpiryCheck();
      
      return { success: true };
      
    } catch (error: any) {
      // Login failed (wrong credentials or network error)
      set({ 
        isLoading: false,
        // Clear any partial data
        ssoUserData: null,
        hasHRISAccess: false,
      });
      
      return { 
        success: false, 
        error: error.message || 'Login failed. Please try again.' 
      };
    }
  },

  // Logout Action
  logout: async () => {
    try {

      get().stopTokenExpiryCheck();
      // Remove all auth data from AsyncStorage
      await AsyncStorage.multiRemove([
        'auth_token',
        'token_expiry',
        'user_data',
        'token_payload',
        'sso_user_data',
      ]);
      
      // Clear Zustand store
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
      console.error('Logout error:', error);
    }
  },
  // Set User Action
  setUser: (user: User) => {
    set({ user });
    AsyncStorage.setItem('user_data', JSON.stringify(user));
  },
  
  // Load Token from Storage
  loadToken: async () => {
    
    try {
      // Get all stored data
      const values = await AsyncStorage.multiGet([
        'auth_token',
        'token_expiry',
        'user_data',
        'token_payload',
        'sso_user_data',
      ]);
      
      const storedToken = values[0][1];
      const storedExpiry = values[1][1];
      const storedUserData = values[2][1];
      const storedTokenPayload = values[3][1];
      const storedSSOData = values[4][1];
      
      if (!storedToken || !storedUserData) return;
      // Check if token is expired
      if (isTokenExpired(storedToken)) {
        await get().logout();
        return;
      }
      
      // Parse stored data
      const userData: User = JSON.parse(storedUserData);
      const tokenPayload: JWTPayload = storedTokenPayload 
        ? JSON.parse(storedTokenPayload) 
        : null;
      const ssoUserData: SSOUserData | null = storedSSOData
        ? JSON.parse(storedSSOData)
        : null;

        // Check HRIS access from stored SSO data
      const hasHRIS = ssoUserData
        ? ssoUserData.allowed_modules.some(
            (module: SSOModule) => module.module_name === 'HRIS' && module.is_active
          )
        : false;
      // Restore auth state
      set({
        token: storedToken,
        tokenPayload: tokenPayload,
        user: userData,
        expiresIn: storedExpiry,
        isAuthenticated: true,
        ssoUserData: ssoUserData,
        hasHRISAccess: hasHRIS,
      });

      if (!ssoUserData && userData.userId && storedToken) {
        //console.log('SSO data not found in storage, fetching...');
        await get().fetchSSOUserData(userData.userId, storedToken);
      }
      
    } catch (error) {
      console.error('Load token error:', error);
      await get().logout();
    }
  },
}));