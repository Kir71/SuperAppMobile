import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState, AppStateStatus } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import * as Updates from 'expo-updates';

import { InAppUpdate } from './src/shared/hooks/inAppUpdate';
import StackNavigator from './src/shared/navigation/StackNavigator';
import { useAuthStore } from './src/apps/hris/store/authstores';
import { setupNotificationChannel } from './src/shared/utils/permissions';
import AnimatedSplashScreen from './src/shared/components/ui/AnimatedSplashScreen';

SplashScreen.preventAutoHideAsync().catch(() => {
  // no-op if already hidden
});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldShowAlert: true,
  }),
});

export default function App() {
  InAppUpdate();

  const { loadToken, startTokenExpiryCheck, stopTokenExpiryCheck, checkTokenExpiry } = useAuthStore();
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  const [appReady, setAppReady] = useState(false);
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);

  const checkForUpdates = async () => {
    try {
      if (!__DEV__) {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          await Updates.reloadAsync();
        }
      }
    } catch {
      // ignore update check errors
    }
  };

  useEffect(() => {
    const init = async () => {
      await setupNotificationChannel();
      await loadToken();
      await checkTokenExpiry();
      await checkForUpdates();

      setAppReady(true);
      await SplashScreen.hideAsync();

      setTimeout(() => {
        setShowAnimatedSplash(false);
      }, 2200);
    };

    init();

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        startTokenExpiryCheck();
        checkTokenExpiry();
        checkForUpdates();
      } else {
        stopTokenExpiryCheck();
      }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {
      // notification received hook point
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(() => {
      // notification response hook point
    });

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
  }, [checkTokenExpiry, loadToken, startTokenExpiryCheck, stopTokenExpiryCheck]);

  if (!appReady) {
    return null;
  }

  if (showAnimatedSplash) {
    return <AnimatedSplashScreen />;
  }

  return (
    <SafeAreaProvider>
      <StackNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
