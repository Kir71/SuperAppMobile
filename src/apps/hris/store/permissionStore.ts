import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDeviceId } from '../../../shared/utils/permissions';
import { Platform } from 'react-native';

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

interface PermissionState {
  hasGrantedPermissions: boolean;
  pushToken: string | null;
  location: { latitude: number; longitude: number } | null;
  shouldRequestPermissions: boolean;
  deviceId: string | null;
  employeeId: number | null; 
  setPermissions: (token: string, location: any) => Promise<void>;
  loadPermissions: () => Promise<void>;
  clearPermissions: () => Promise<void>;
  setFirstLoginFlag: () => Promise<void>;
  checkAndResetPermissionRequest: () => Promise<boolean>;
  syncSystemAccess: () => Promise<void>; // No need to pass employee_id
  loadDeviceId: () => Promise<void>;
  setEmployeeId: (id: number) => Promise<void>;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  hasGrantedPermissions: false,
  pushToken: null,
  location: null,
  shouldRequestPermissions: false,
  deviceId: null,
  employeeId: null,

  loadDeviceId: async () => {
    try {
      const deviceId = await getDeviceId();
      set({ deviceId });
    } catch (error) {
      //console.error('Error loading device ID:', error);
    }
  },

  setEmployeeId: async (id: number) => {
    try {
      await AsyncStorage.setItem('employeeId', String(id));
      set({ employeeId: id });
      //console.log('Employee ID set:', id);
    } catch (error) {
      //console.error('Error saving employee ID:', error);
    }
  },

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
    try {
        await get().syncSystemAccess();
      } catch (error) {
        //console.log('Failed to sync system access immediately');
      }
    } catch (error) {
      //console.error('Error saving permissions:', error);
    }
  },

  loadPermissions: async () => {
    try {
      const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
      const token = await AsyncStorage.getItem('pushToken');
      const locationStr = await AsyncStorage.getItem('location');
      const shouldRequest = await AsyncStorage.getItem('shouldRequestPermissions');
      const storedEmployeeId = await AsyncStorage.getItem('employeeId'); // Load employee ID
      
      set({ 
        hasGrantedPermissions: hasGranted === 'true',
        pushToken: token,
        location: locationStr ? JSON.parse(locationStr) : null,
        shouldRequestPermissions: shouldRequest === 'true',
        employeeId: storedEmployeeId ? parseInt(storedEmployeeId) : null, // Set employee ID
      });

      // Also load device ID
      await get().loadDeviceId();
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
      await AsyncStorage.removeItem('employeeId'); // Clear employee ID
      
      set({ 
        hasGrantedPermissions: false, 
        pushToken: null, 
        location: null,
        shouldRequestPermissions: false,
        employeeId: null, // Clear employee ID from state
        // deviceId stays - it's tied to the device, not the user
      });
    } catch (error) {
      console.error('Error clearing permissions:', error);
    }
  },

  setFirstLoginFlag: async () => {
    try {
      const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
      console.log('🔍 setFirstLoginFlag - hasGrantedPermissions:', hasGranted);
        if (hasGranted !== 'true') {
        console.log('✅ setFirstLoginFlag - Setting isFirstLogin to true');
        await AsyncStorage.setItem('isFirstLogin', 'true');
        set({ shouldRequestPermissions: true });
        console.log('✅ setFirstLoginFlag - Done!');
      } else {
        console.log('❌ setFirstLoginFlag - Skipping (already granted)');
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
  syncSystemAccess: async () => {
    try {
      const state = get();
      
      if (!state.deviceId) {
        await get().loadDeviceId();
      }
      
      const { deviceId, pushToken, location, hasGrantedPermissions, employeeId } = get();
      // Validate required data
      if (!employeeId) {
        console.warn('No employee ID available for system access sync');
        return;
      }

      if (!deviceId) {
        console.warn('No device ID available for system access sync');
        return;
      }

      if (!pushToken) {
        console.warn('No push token available for system access sync');
        return;
      }

      // Prepare payload
      const payload = {
        device_id: deviceId,
        platform: Platform.OS as 'android' | 'ios',
        push_token: pushToken,
        enable_notification: hasGrantedPermissions,
        enable_push_notification: hasGrantedPermissions,
        enable_location: !!location,
        is_active: true,
      };

      // Get auth token
      const { useAuthStore } = require('../store/authstores');
      const authToken = useAuthStore.getState().token;

      if (!authToken) {
        console.warn('No auth token available for system access sync');
        return;
      }

      const response = await fetch(
        `${EXPO_PUBLIC_API_BASE_URL}/hr/employee/${employeeId}/system-access`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('System access sync failed:', {
          status: response.status,
          error: errorData,
        });
        throw new Error(`Failed to update system access: ${response.status}`);
      }

      const result = await response.json();
      //console.log('System access synced successfully:', result);

    } catch (error) {
      //console.error('Error syncing system access:', error);
      throw error;
    }
  },
}));