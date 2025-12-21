import { useEffect } from 'react';
import { Alert } from 'react-native';
import { useAuthStore } from '../../apps/hris/store/authstores';

/**
 * Hook to handle session expiry alerts.
 * This keeps UI logic (Alert) separate from the store.
 * 
 * Usage: Place this in your root navigator component (StackNavigator)
 */
export const useSessionExpiryAlert = () => {
  const { sessionExpired, clearSessionExpired } = useAuthStore();

  useEffect(() => {
    if (sessionExpired) {
      Alert.alert(
        'Session Expired',
        'Your session has expired. Please login again.',
        [
          {
            text: 'OK',
            onPress: () => clearSessionExpired(),
          },
        ],
        { cancelable: false }
      );
    }
  }, [sessionExpired, clearSessionExpired]);
};