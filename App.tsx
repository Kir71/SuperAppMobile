import React, { useEffect,useState, useRef } from 'react';
import { InAppUpdate } from './src/shared/hooks/inAppUpdate';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import StackNavigator from './src/shared/navigation/StackNavigator';
import { useAuthStore } from './src/apps/hris/store/authstores';
import * as Notifications from 'expo-notifications';
import * as Updates from 'expo-updates';
import { usePermissionStore } from './src/apps/hris/store/permissionStore';
import {registerForPushNotificationsAsync,requestLocationPermission,setupNotificationChannel,checkPermissionsStatus,} from './src/shared/utils/permissions';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldShowAlert: true,
  }),
});

// async function sendPushNotification(expoPushToken: string) {
//   const message = {
//     to: expoPushToken,
//     sound: 'default',
//     title: 'Original Title',
//     body: 'And here is the body!',
//     data: { someData: 'goes here' },
//   };

//   await fetch('https://exp.host/--/api/v2/push/send', {
//     method: 'POST',
//     headers: {
//       Accept: 'application/json',
//       'Accept-encoding': 'gzip, deflate',
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify(message),
//   });
// }

export default function App() {
  InAppUpdate();
  const { loadToken, startTokenExpiryCheck, stopTokenExpiryCheck, checkTokenExpiry } = useAuthStore();
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

   const checkForUpdates = async () => {
    try {
      if (!__DEV__) {  // only check in production
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          await Updates.reloadAsync();  // restarts app with new JS
        }
      }
    } catch (error) {
      //console.log('OTA update check failed:', error);
    }
  };

  useEffect(() => {
    const init = async () => {
      // Setup notification channel for Android
      await setupNotificationChannel();
      await loadToken();
      checkTokenExpiry();
      await checkForUpdates();
    };

    init();
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
          startTokenExpiryCheck();
          checkTokenExpiry(); 
          checkForUpdates();
        } else {
          stopTokenExpiryCheck();
        }
      }
    );

    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      // Handle notification received
      const { title, body, data } = notification.request.content;
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      // Handle notification response
    });

    // Handle app state changes
    

    // Cleanup
    return () => {
      subscription.remove();
      stopTokenExpiryCheck();
      
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StackNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
