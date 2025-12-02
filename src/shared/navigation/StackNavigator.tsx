import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
  UpcomingEventsListExtend: {
    birthdays: BirthdayPerson[];
    anniversaries: AnniversaryPerson[];
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabNavigator = () => {

  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated, loadToken } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      //console.log('🚀 App starting - loading stored token...');
      await loadToken();
      const authState = useAuthStore.getState();
      
      setIsLoading(false);
    };
    
    initAuth();
  }, []);

  // Show loading screen while checking auth
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }


  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false, // Hide headers if you want custom ones
        }}
      >
        <Stack.Screen 
          name="Login" 
          component={LoginPage}
          options={{ title: 'Login' }}
        />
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
          options={{ headerShown: false }} 
        />

        {/* Main App - With Bottom Tabs */}
        <Stack.Screen 
          name="MainTabs"
          component={TabNavigator} 
        />

        <Stack.Screen 
          name="profileOverview" 
          component={ProfileOverview}
          options={{ headerShown: false }}
        />

        <Stack.Screen 
          name="ProfilePersonal" 
          component={ProfilePersonal}
          options={{ headerShown: false }}
        />

        <Stack.Screen 
          name="ProfileCareer" 
          component={ProfileCareer}
          options={{ headerShown: false }}
        />

        <Stack.Screen 
          name="ProfileDocuments" 
          component={ProfileDocuments}
          options={{ headerShown: false }}
        />

       <Stack.Screen 
          name="DirectoryScreen" 
          component={DirectoryScreen}
          options={{ headerShown: false}}
        />   

        <Stack.Screen 
          name="ProfileEmployment" 
          component={ProfileEmployment}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="UpcomingEventsListExtend"
          component={UpcomingEventsListExtend}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CalendarScreen"
          component={CalendarScreen}
          options={{ headerShown: false }}
        />


      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default MainTabNavigator;