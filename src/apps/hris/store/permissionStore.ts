import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PermissionState {
  hasGrantedPermissions: boolean;
  pushToken: string | null;
  location: { latitude: number; longitude: number } | null;
  shouldRequestPermissions: boolean;
  setPermissions: (token: string, location: any) => Promise<void>;
  loadPermissions: () => Promise<void>;
  clearPermissions: () => Promise<void>;
  setFirstLoginFlag: () => Promise<void>;
  checkAndResetPermissionRequest: () => Promise<boolean>;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  hasGrantedPermissions: false,
  pushToken: null,
  location: null,
  shouldRequestPermissions: false,

  setPermissions: async (token: string, location: any) => {
    try {
      await AsyncStorage.setItem('hasGrantedPermissions', 'true');
      await AsyncStorage.setItem('pushToken', token);
      if (location) {
        await AsyncStorage.setItem('location', JSON.stringify(location));
      }
      set({ 
        hasGrantedPermissions: true, 
        pushToken: token, 
        location,
        shouldRequestPermissions: false  
      });
    } catch (error) {
      console.error('Error saving permissions:', error);
    }
  },

  loadPermissions: async () => {
    try {
      const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
      const token = await AsyncStorage.getItem('pushToken');
      const locationStr = await AsyncStorage.getItem('location');
      const shouldRequest = await AsyncStorage.getItem('shouldRequestPermissions');
      
      set({ 
        hasGrantedPermissions: hasGranted === 'true',
        pushToken: token,
        location: locationStr ? JSON.parse(locationStr) : null,
        shouldRequestPermissions: shouldRequest === 'true',
      });
    } catch (error) {
      console.error('Error loading permissions:', error);
    }
  },

  clearPermissions: async () => {
    try {
      await AsyncStorage.removeItem('hasGrantedPermissions');
      await AsyncStorage.removeItem('pushToken');
      await AsyncStorage.removeItem('location');
      await AsyncStorage.removeItem('shouldRequestPermissions');
      set({ 
        hasGrantedPermissions: false, 
        pushToken: null, 
        location: null,
        shouldRequestPermissions: false 
      });
    } catch (error) {
      console.error('Error clearing permissions:', error);
    }
  },
  setFirstLoginFlag: async () => {
    try {
      const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
      if (hasGranted !== 'true') {
        await AsyncStorage.setItem('shouldRequestPermissions', 'true');
        set({ shouldRequestPermissions: true });
      }
    } catch (error) {
      console.error('Error setting first login flag:', error);
    }
  },
  checkAndResetPermissionRequest: async () => {
    try {
      const shouldRequest = get().shouldRequestPermissions;
      const hasGranted = get().hasGrantedPermissions;
      
      return shouldRequest && !hasGranted;
    } catch (error) {
      console.error('Error checking permission request:', error);
      return false;
    }
  },

}));