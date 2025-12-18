import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator, AppState, AppStateStatus } from 'react-native';
import { navigationRef } from '../../shared/navigation/NavigationService';

// Import your screens
import LoginPage from '../../apps/screens/LoginPage';
import BranchLocatorScreen from '../../apps/screens/branchLocator';
import TabNavigator from '../../shared/navigation/MainTabNavigator';
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
import Profile from '../../apps/hris/screens/profile/Profile';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';
import ProfileOverview from '../../apps/hris/screens/profile/profileOverview';
import ProfilePersonal from '../../apps/hris/screens/profile/ProfilePersonal';
import ProfileEmployment from '../../apps/hris/screens/profile/ProfileEmployment';
import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import ProfileCareer from '../../apps/hris/screens/profile/ProfileCareer';
import ProfileDocuments from '../../apps/hris/screens/profile/ProfileDocuments';
import UpcomingEventsListExtend from '../../shared/components/ui/UpcomingEventsListExtend';
import RequestLeaveForm from '../../apps/hris/screens/leave/components/RequestLeaveForm';
import LeaveApproval from '../../apps/hris/screens/leave/components/LeaveApproval';
import CalendarScreen from '../../shared/components/ui/Calender';
import { BirthdayPerson, AnniversaryPerson } from "../../apps/hris/store/profileStores";
import { useAuthStore } from '../../apps/hris/store/authstores';

// Define the types for your navigation stack
export type RootStackParamList = { 
  Login: undefined;
  BranchLocator: undefined;
  Home: undefined;
  Profile: undefined;
  ProfileMain: undefined;
  profileOverview: undefined;
  ProfilePersonal: undefined;
  ProfileEmployment: undefined;
  ProfileCareer: undefined;
  MainTabs: { screen?: string } | undefined;
  DirectoryScreen: undefined;
  CalendarScreen: undefined;
  ProfileDocuments: undefined;
  RequestLeaveForm: undefined;
  LeaveApproval: undefined;
  UpcomingEventsListExtend: {
    birthdays: BirthdayPerson[];
    anniversaries: AnniversaryPerson[];
  };
};

const Stack = createStackNavigator<RootStackParamList>();

const StackNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated, loadToken, checkTokenExpiry, startTokenExpiryCheck, stopTokenExpiryCheck,logout } = useAuthStore();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await loadToken();
        // Check if it's expired
        const isExpired = await checkTokenExpiry();
        
        if (!isExpired) {
          // Start periodic expiry check
          startTokenExpiryCheck();
        }else if (isExpired) {
          //console.log('Token expired during initialization');
          await logout();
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
    const subscription = AppState.addEventListener('change', async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && isAuthenticated) {
        //await checkTokenExpiry();
        const isExpired = await checkTokenExpiry();
        if (isExpired) {
          //console.log('Token expired - logging out...');
          await logout();
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, checkTokenExpiry]);

  // Start/stop expiry check based on auth state
  useEffect(() => {
    if (isAuthenticated) {
      //console.log(' User authenticated, starting token check');
      startTokenExpiryCheck();
    } else {
      //console.log(' User not authenticated, stopping token check');
      stopTokenExpiryCheck();
    }
  }, [isAuthenticated]);


  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          <>
          <Stack.Screen 
            name="Login" 
            component={LoginPage}
            options={{ 
              title: 'Login',
              // Prevent going back to authenticated screens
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
          // MAIN APP STACK - Show ONLY when authenticated
          <>
            {/* Main Tabs - Default landing after login */}
            <Stack.Screen 
              name="MainTabs"
              component={TabNavigator}
              options={{
                gestureEnabled: true,
              }}
            />

            {/* Other Screens */}
            <Stack.Screen 
              name="Home" 
              component={HomeScreen}
              options={{ title: 'Home' }}
            />

            <Stack.Screen 
              name="Profile" 
              component={Profile} 
            />

            <Stack.Screen 
              name="ProfileMain" 
              component={ProfileMain} 
            />

            <Stack.Screen 
              name="profileOverview" 
              component={ProfileOverview}
            />

            <Stack.Screen 
              name="ProfilePersonal" 
              component={ProfilePersonal}
            />

            <Stack.Screen 
              name="ProfileCareer" 
              component={ProfileCareer}
            />

            <Stack.Screen 
              name="ProfileDocuments" 
              component={ProfileDocuments}
            />

            <Stack.Screen 
              name="DirectoryScreen" 
              component={DirectoryScreen}
            />   

            <Stack.Screen 
              name="ProfileEmployment" 
              component={ProfileEmployment}
            />

            <Stack.Screen
              name="UpcomingEventsListExtend"
              component={UpcomingEventsListExtend}
            />
            <Stack.Screen 
              name="RequestLeaveForm" 
              component={RequestLeaveForm}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="LeaveApproval"
              component={LeaveApproval}
            />

            <Stack.Screen
              name="CalendarScreen"
              component={CalendarScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default StackNavigator;