import React, { useEffect,useState, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState, AppStateStatus } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import StackNavigator from './src/shared/navigation/StackNavigator';
import { useAuthStore } from './src/apps/hris/store/authstores';
import * as Notifications from 'expo-notifications';
import PermissionRequestScreen from './src/shared/components/ui/PermissionRequestScreen';
import { usePermissionStore } from './src/apps/hris/store/permissionStore';
import {
  registerForPushNotificationsAsync,
  requestLocationPermission,
  setupNotificationChannel,
  checkPermissionsStatus,
} from './src/shared/utils/permissions';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function sendPushNotification(expoPushToken: string) {
  const message = {
    to: expoPushToken,
    sound: 'default',
    title: 'Original Title',
    body: 'And here is the body!',
    data: { someData: 'goes here' },
  };

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });
}


export default function App() {
  const { 
    loadToken, 
    startTokenExpiryCheck, 
    stopTokenExpiryCheck,
    checkTokenExpiry 
  } = useAuthStore();

  const { 
    hasGrantedPermissions, 
    setPermissions, 
    loadPermissions,
    pushToken 
  } = usePermissionStore();

  const [showPermissionScreen, setShowPermissionScreen] = useState(false);
  const [isCheckingPermissions, setIsCheckingPermissions] = useState(true);
  // const notificationListener = useRef<any>();
  // const responseListener = useRef<any>();
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    // Initialize permissions
    const initPermissions = async () => {
      await loadPermissions();
      
      // Setup notification channel for Android
      await setupNotificationChannel();

      // Check if permissions are already granted
      const status = await checkPermissionsStatus();
      
      if (!status.notifications || !status.location) {
        setShowPermissionScreen(true);
      }
    };

    initPermissions();

    // Initialize authentication
    const initAuth = async () => {
      await loadToken();
      checkTokenExpiry();
    };

    initAuth();

    // Notification listeners
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      //console.log('Notification Received:', notification);
      // You can handle the notification here (e.g., show custom UI)
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      //console.log(' Notification Tapped:', response);
      const data = response.notification.request.content.data;
      //console.log('Notification Data:', data);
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
      
      // Fix: Use remove() method instead of removeNotificationSubscription
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  // Log push token when it's available
  useEffect(() => {
    if (pushToken) {
      //console.log('Stored Push Token:', pushToken);
    }
  }, [pushToken]);

  const handlePermissionsGranted = async () => {
    try {
      // Request notifications
      const token = await registerForPushNotificationsAsync();
      
      // Request location
      const location = await requestLocationPermission();

      if (token) {
        await setPermissions(token, location);
        setShowPermissionScreen(false);
      }
    } catch (error) {
      console.error('Error granting permissions:', error);
    }
  };

  if (showPermissionScreen && !hasGrantedPermissions) {
    return (
      <SafeAreaProvider>
        <PermissionRequestScreen onPermissionsGranted={handlePermissionsGranted} />
        <StatusBar style="auto" />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StackNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
