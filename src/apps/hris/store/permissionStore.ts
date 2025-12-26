import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PermissionState {
  hasGrantedPermissions: boolean;
  pushToken: string | null;
  location: { latitude: number; longitude: number } | null;
  setPermissions: (token: string, location: any) => Promise<void>;
  loadPermissions: () => Promise<void>;
  clearPermissions: () => Promise<void>;
}

export const usePermissionStore = create<PermissionState>((set) => ({
  hasGrantedPermissions: false,
  pushToken: null,
  location: null,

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
        location 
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
      
      set({ 
        hasGrantedPermissions: hasGranted === 'true',
        pushToken: token,
        location: locationStr ? JSON.parse(locationStr) : null,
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
      set({ 
        hasGrantedPermissions: false, 
        pushToken: null, 
        location: null 
      });
    } catch (error) {
      console.error('Error clearing permissions:', error);
    }
  },
}));