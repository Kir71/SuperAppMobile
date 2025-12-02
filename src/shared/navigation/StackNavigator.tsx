import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';

// Import your screens
import LoginPage from '../../apps/screens/LoginPage';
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
import CalendarScreen from '../../shared/components/ui/Calender';
import { BirthdayPerson, AnniversaryPerson } from "../../apps/hris/store/profileStores";
import { useAuthStore } from '../../apps/hris/store/authstores';

// Define the types for your navigation stack
export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Profile: undefined;
  ProfileMain: undefined;
  profileOverview: undefined;
  ProfilePersonal: undefined;
  ProfileEmployment: undefined;
  ProfileCareer: undefined;
  MainTabs: undefined;
  DirectoryScreen: undefined;
  CalendarScreen: undefined;
  ProfileDocuments: undefined;
  RequestLeaveForm: { onClose: () => void };
  UpcomingEventsListExtend: {
    birthdays: BirthdayPerson[];
    anniversaries: AnniversaryPerson[];
  };
};

const Stack = createStackNavigator<RootStackParamList>();

const StackNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          
          <Stack.Screen 
            name="Login" 
            component={LoginPage}
            options={{ 
              title: 'Login',
              // ✅ Prevent going back to authenticated screens
              gestureEnabled: false,
            }}
          />
        ) : (
          // 🏠 MAIN APP STACK - Show ONLY when authenticated
          <>
            {/* Main Tabs - Default landing after login */}
            <Stack.Screen 
              name="MainTabs"
              component={TabNavigator}
              options={{
                // ✅ Prevent going back to login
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
            <Stack.Screen name="RequestLeaveForm" options={{ headerShown: false }}>
              {({ navigation }) => <RequestLeaveForm onClose={() => navigation.goBack()} />}
            </Stack.Screen>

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