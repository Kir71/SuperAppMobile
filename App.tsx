import React, { useEffect,useState, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState, AppStateStatus, Platform , Alert} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import StackNavigator from './src/shared/navigation/StackNavigator';
import { useAuthStore } from './src/apps/hris/store/authstores';
import * as Notifications from 'expo-notifications';
import PermissionRequestScreen from './src/shared/components/ui/PermissionRequestScreen';
import { usePermissionStore } from './src/apps/hris/store/permissionStore';
import {registerForPushNotificationsAsync,requestLocationPermission,setupNotificationChannel,checkPermissionsStatus,} from './src/shared/utils/permissions';

Notifications.setNotificationHandler({
  handleNotification: async (notification) => ({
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
  const { loadToken, startTokenExpiryCheck, stopTokenExpiryCheck, checkTokenExpiry } = useAuthStore();
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    const init = async () => {
      // Setup notification channel for Android
      await setupNotificationChannel();

      const { status } = await Notifications.getPermissionsAsync();
      console.log('📱 Notification permission status:', status);
      
      if (status !== 'granted') {
        const { status: newStatus } = await Notifications.requestPermissionsAsync();
        console.log('📱 New permission status:', newStatus);
      }
      
      // Initialize authentication
      await loadToken();
      checkTokenExpiry();
    };

    init();
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('📬 FOREGROUND Notification received:', JSON.stringify(notification, null, 2));
      // Handle notification received
      const { title, body, data } = notification.request.content;
            Alert.alert(
        title || 'Notification',
        body || 'New notification received',
        [{ text: 'OK' }]
      );

    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      // Handle notification response
    });

    // Handle app state changes
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
          startTokenExpiryCheck();
          checkTokenExpiry(); 
        } else {
          stopTokenExpiryCheck();
        }
      }
    );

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
