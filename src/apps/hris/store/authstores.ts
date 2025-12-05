import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginAPI, ApiError } from '../../../shared/services/api';
import { decodeToken, isTokenExpired, JWTPayload } from '../../../shared/utils/jwtHelper';
import { Alert } from 'react-native';

// Types
// ============================================
interface User {
  username: string;
  userId?: string;
  sessionId?: string;
  email?: string;
  role?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  tokenPayload: JWTPayload | null;
  expiresIn: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  loadToken: () => Promise<void>;
  checkTokenExpiry: () => Promise<boolean>; 
  startTokenExpiryCheck: () => void; 
  stopTokenExpiryCheck: () => void; 
  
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

  // ============================================
  // NEW: Stop Token Expiry Check
  // ============================================
  stopTokenExpiryCheck: () => {
    if (expiryCheckInterval) {
      clearInterval(expiryCheckInterval);
      expiryCheckInterval = null;
    }
  },

  // ============================================
  // Login Action
  // ============================================
  login: async (username: string, password: string) => {
    set({ isLoading: true });
    
    try {
      // Call API service
      const data = await loginAPI(username, password);
      const decodedToken = decodeToken(data.token);

      if (!decodedToken) {
        throw new Error('Failed to decode token');
      }

      // if (isTokenExpired(data.token)) {
      //   throw new Error('Token is expired');
      // }
      
      // Create user object from decoded token
      const userData: User = {
        username: decodedToken.username || data.username,
        userId: decodedToken.userId,
        sessionId: decodedToken.sessionId,
        email: decodedToken.email,
        role: decodedToken.role,
      };
      
      // Save to AsyncStorage
      await AsyncStorage.multiSet([
        ['auth_token', data.token],
        ['token_expiry', String(data.expiresIn)],
        ['user_data', JSON.stringify(userData)],
        ['token_payload', JSON.stringify(decodedToken)],
      ]);
      
      // Update Zustand store
      set({
        token: data.token,
        tokenPayload: decodedToken,
        user: userData,
        expiresIn: String(data.expiresIn),
        isAuthenticated: true,
        isLoading: false,
      });
      
     // console.log(' Login successful!');
      // console.log('Store state:', {
      //   hasToken: true,
      //   hasUser: true,
      //   username: userData.username,
      //   isAuthenticated: true,
      // });
      get().startTokenExpiryCheck();
      return { success: true };
      
    } catch (error: any) {
      console.error('Login error:', error);
      set({ isLoading: false });
      
      const apiError = error as ApiError;
      return { 
        success: false, 
        error: apiError.message || 'Login failed. Please try again.' 
      };
    }
  },
  
  // ============================================
  // Logout Action
  // ============================================
  logout: async () => {
    try {

      get().stopTokenExpiryCheck();

      // Remove all auth data from AsyncStorage
      await AsyncStorage.multiRemove([
        'auth_token',
        'token_expiry',
        'user_data',
        'token_payload'
      ]);
      
      // Clear Zustand store
      set({
        user: null,
        token: null,
        tokenPayload: null,
        expiresIn: null,
        isAuthenticated: false,
      });
      
    } catch (error) {
      console.error('Logout error:', error);
    }
  },
  
  // ============================================
  // Set User Action
  // ============================================
  setUser: (user: User) => {
    //console.log('Updating user:', user);
    set({ user });
    AsyncStorage.setItem('user_data', JSON.stringify(user));
  },
  
  // ============================================
  // Load Token from Storage
  // ============================================
  loadToken: async () => {
    
    try {
      // Get all stored data
      const values = await AsyncStorage.multiGet([
        'auth_token',
        'token_expiry',
        'user_data',
        'token_payload'
      ]);
      
      const storedToken = values[0][1];
      const storedExpiry = values[1][1];
      const storedUserData = values[2][1];
      const storedTokenPayload = values[3][1];
      
      if (!storedToken || !storedUserData) return;
      // console.log('Found in storage:', {
      //   hasToken: !!storedToken,
      //   hasUserData: !!storedUserData,
      //   hasTokenPayload: !!storedTokenPayload,
      //   expiry: storedExpiry,
      // });
      
      // if (!storedToken || !storedUserData) {
      //   //console.log('No stored auth data found');
      //   return;
      // }
      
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
      
      // Restore auth state
      set({
        token: storedToken,
        tokenPayload: tokenPayload,
        user: userData,
        expiresIn: storedExpiry,
        isAuthenticated: true,
      });
      
      // console.log('Auth state restored:', {
      //   username: userData.username,
      //   userId: userData.userId,
      //   isAuthenticated: true,
      // });
      
    } catch (error) {
      console.error('Load token error:', error);
      await get().logout();
    }
  },
  
}));