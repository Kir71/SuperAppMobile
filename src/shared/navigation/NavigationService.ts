import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/StackNavigator'; // adjust path to your RootStackParams

// Create a navigation ref
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Reset navigation stack and go to Login
export function resetToLogin() {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: 'Login' }], 
    });
  }
}

// Optional: generic navigate function
export function navigate(name: keyof RootStackParamList, params?: any) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}
