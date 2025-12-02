// import { SafeAreaProvider } from 'react-native-safe-area-context';
// import { StyleSheet, Text, View } from 'react-native';
// import StackNavigator from './src/shared/navigation/StackNavigator';

// import LoginPage from './src/apps/screens/LoginPage';
// import { StatusBar } from 'expo-status-bar';
// import MainTabNavigator from './src/shared/navigation/MainTabNavigator';

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       <StackNavigator />
//       <StatusBar style="auto" />
//     </SafeAreaProvider>
//   );
// }

import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState, AppStateStatus } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import StackNavigator from './src/shared/navigation/StackNavigator';
import { useAuthStore } from './src/apps/hris/store/authstores';

export default function App() {
  const { 
    loadToken, 
    startTokenExpiryCheck, 
    stopTokenExpiryCheck,
    checkTokenExpiry 
  } = useAuthStore();

  useEffect(() => {
    // ✅ Initialize authentication
    const initAuth = async () => {
      //console.log('🚀 App starting, loading token...');
      await loadToken(); // Load token from storage
      checkTokenExpiry(); // Check if it's expired immediately
      
      const authState = useAuthStore.getState();
      // console.log('🔐 Auth state after load:', {
      //   isAuthenticated: authState.isAuthenticated,
      //   hasToken: !!authState.token,
      //   hasUser: !!authState.user,
      // });
    };

    initAuth();

    // ✅ Handle app state changes (background/foreground)
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        console.log('📱 App state changed:', nextAppState);
        
        if (nextAppState === 'active') {
          // App came to foreground
          //console.log('✅ App active, starting expiry check');
          startTokenExpiryCheck();
          checkTokenExpiry(); // Check immediately
        } else {
          // App went to background
          //console.log('⏸️ App inactive, stopping expiry check');
          stopTokenExpiryCheck();
        }
      }
    );

    // ✅ Cleanup on unmount
    return () => {
      //console.log('🧹 Cleaning up App...');
      subscription.remove();
      stopTokenExpiryCheck();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StackNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
