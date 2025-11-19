import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import your screens
import LoginPage from '../../apps/screens/LoginPage';
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
import Profile from '../../apps/hris/screens/profile/Profile';

// Define the types for your navigation stack
export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabNavigator = () => {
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

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default MainTabNavigator;