import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
import NotificationsScreen from '../../apps/hris/screens/notifications/NotificationsScreen';
import LeaveScreen from '../../apps/hris/screens/leave/LeaveScreen';
import StaffStatusScreen from '../../apps/hris/screens/staffstatus/StaffStatusScreen';
import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

export type MainTabParamList = {
  Home: undefined;
  Notifications: undefined;
  Leave: { initialTab?: string} | undefined;
  StaffStatus: undefined;
  //DirectoryScreen: undefined;
  ProfileMain: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Notifications') {
              iconName = focused ? 'notifications' : 'notifications-outline';
            } else if (route.name === 'Leave') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'StaffStatus') {
              iconName = focused ? 'people' : 'people-outline';
            } else if (route.name === 'ProfileMain') {
              iconName = focused ? 'person' : 'person-outline';
            }
            else {
              iconName = 'help-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerShown: false,
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ tabBarLabel: 'Home' }}
        />
        <Tab.Screen 
          name="Leave" 
          component={LeaveScreen}
          options={{ tabBarLabel: 'Leave' }}
        />
        <Tab.Screen 
          name="Notifications" 
          component={NotificationsScreen}
          options={{ tabBarLabel: 'Notifications' }}
        />
        
        <Tab.Screen 
          name="StaffStatus" 
          component={StaffStatusScreen}
          options={{ tabBarLabel: 'Staff Status' }}
        /> 
      {/* <Tab.Screen 
          name="DirectoryScreen" 
          component={DirectoryScreen}
          options={{ tabBarLabel: 'Directory' }}
        />   */}
        <Tab.Screen 
          name="ProfileMain" 
          component={ProfileMain}
          options={{ tabBarLabel: 'Profile' }}
        />
      </Tab.Navigator>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default MainTabNavigator;