import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator, AppState, AppStateStatus } from 'react-native';
import { navigationRef } from './NavigationService';
import { RootStackParamList } from './types';

import LoginPage from '../../apps/screens/LoginPage';
import BranchLocatorScreen from '../../apps/screens/branchLocator';
import TabNavigator from './MainTabNavigator';
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
import Profile from '../../apps/hris/screens/profile/Profile';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';
import ProfileOverview from '../../apps/hris/screens/profile/profileOverview';
import ProfilePersonal from '../../apps/hris/screens/profile/ProfilePersonal';
import ProfileEmployment from '../../apps/hris/screens/profile/ProfileEmployment';
import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import ProfileCareer from '../../apps/hris/screens/profile/ProfileCareer';
import ProfileDocuments from '../../apps/hris/screens/profile/ProfileDocuments';
import Settings from '../../apps/hris/screens/profile/Settings';
import NotificationsScreen from '../../apps/hris/screens/notifications/NotificationsScreen';
import UpcomingEventsListExtend from '../components/ui/UpcomingEventsListExtend';
import RequestLeaveForm from '../../apps/hris/screens/leave/components/RequestLeaveForm';
import LeaveApproval from '../../apps/hris/screens/leave/components/LeaveApproval';
import LeaveStatusScreen from '../../apps/hris/screens/leave/LeaveStatusScreen';
import CalendarScreen from '../components/ui/Calender';
import VinexMainTabNavigator from '../../apps/vinex/navigation/VinexMainTabNavigator';
import { useAuthStore } from '../../apps/hris/store/authstores';
import { useSessionExpiryAlert } from '../hooks/useSessionExpiryAlert';
import { NavigationLoadingProvider, useNavigationLoading } from '../components/ui/NavigationLoadingContext';
import NavigationLoader from '../components/ui/NavigationLoader';

// Re-export types for convenience
export type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();
const StackNavigatorContent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const { 
    isAuthenticated, 
    loadToken, 
    checkTokenExpiry, 
    startTokenExpiryCheck, 
    stopTokenExpiryCheck 
  } = useAuthStore();

  // NEW: Get navigation loading state
  const { isNavigating, showNavigationLoader, hideNavigationLoader } = useNavigationLoading();

  // Handle session expiry alerts
  useSessionExpiryAlert();

  // Initialize auth on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await loadToken();
        // checkTokenExpiry handles logout internally if expired
        const isExpired = await checkTokenExpiry();
        
        if (!isExpired) {
          startTokenExpiryCheck();
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
    
    return () => {
      stopTokenExpiryCheck();
    };
  }, []);

  // Check token when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change', 
      async (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active' && isAuthenticated) {
          await checkTokenExpiry();
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, checkTokenExpiry]);

  // Start/stop expiry check based on auth state
  useEffect(() => {
    if (isAuthenticated) {
      startTokenExpiryCheck();
    } else {
      stopTokenExpiryCheck();
    }
  }, [isAuthenticated, startTokenExpiryCheck, stopTokenExpiryCheck]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <>
      <NavigationContainer 
        ref={navigationRef}
        onStateChange={() => {
          // Show loader when navigation state changes
          showNavigationLoader();
          
          // Hide loader after a short delay
          setTimeout(() => {
            hideNavigationLoader();
          }, 500);
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            // AUTH STACK - Show when not authenticated
            <>
              <Stack.Screen 
                name="Login" 
                component={LoginPage}
                options={{ 
                  title: 'Login',
                  gestureEnabled: false,
                }}
              />
              <Stack.Screen 
                name="BranchLocator" 
                component={BranchLocatorScreen}
                options={{ 
                  title: 'BranchLocator',
                  headerShown: false,
                }}
              />
            </>
          ) : (
            // MAIN APP STACK - Show when authenticated
            <>
              <Stack.Screen 
                name="MainTabs"
                component={TabNavigator}
                options={{ gestureEnabled: true }}
              />
              <Stack.Screen
                name="VinexMainTabs"
                component={VinexMainTabNavigator}
                options={{ gestureEnabled: true }}
              />
              <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
              <Stack.Screen name="Profile" component={Profile} />
              <Stack.Screen name="ProfileMain" component={ProfileMain} />
              <Stack.Screen name="profileOverview" component={ProfileOverview} />
              <Stack.Screen name="ProfilePersonal" component={ProfilePersonal} />
              <Stack.Screen name="ProfileCareer" component={ProfileCareer} />
              <Stack.Screen name="ProfileDocuments" component={ProfileDocuments} />
              <Stack.Screen name="Settings" component={Settings} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="DirectoryScreen" component={DirectoryScreen} />
              <Stack.Screen name="ProfileEmployment" component={ProfileEmployment} />
              <Stack.Screen name="UpcomingEventsListExtend" component={UpcomingEventsListExtend} />
              <Stack.Screen name="RequestLeaveForm" component={RequestLeaveForm} options={{ headerShown: false }} />
              <Stack.Screen name="LeaveStatusScreen" component={LeaveStatusScreen} />
              <Stack.Screen name="LeaveApproval" component={LeaveApproval} />
              <Stack.Screen name="CalendarScreen" component={CalendarScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>

      {/* NEW: Navigation Loader Overlay */}
      <NavigationLoader visible={isNavigating} />
    </>
  );
};

// NEW: Wrap with NavigationLoadingProvider
const StackNavigator = () => {
  return (
    <NavigationLoadingProvider>
      <StackNavigatorContent />
    </NavigationLoadingProvider>
  );
};

export default StackNavigator;
