import { useAuthStore } from '../../apps/hris/store/authstores';
import { Alert } from 'react-native';

export const authFetch = async (url: string, options: RequestInit = {}) => {
  const token = useAuthStore.getState().token;
  
  // Add auth header
  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  try {
    const response = await fetch(url, { ...options, headers });

    // Check for 401 Unauthorized
    if (response.status === 401) {
      //console.log('🔴 401 Unauthorized - Logging out');
      
      // Show alert and logout
      Alert.alert(
        'Session Expired',
        'Your session has expired. Please login again.',
        [
          {
            text: 'OK',
            onPress: async () => {
              await useAuthStore.getState().logout();
            }
          }
        ],
        { cancelable: false }
      );
      
      throw new Error('Session expired');
    }

    return response;
  } catch (error) {
    throw error;
  }
};