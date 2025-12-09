import React , { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
import NotificationsScreen from '../../apps/hris/screens/notifications/NotificationsScreen';
import LeaveScreen from '../../apps/hris/screens/leave/LeaveScreen';
import StaffStatusScreen from '../../apps/hris/screens/staffstatus/StaffStatusScreen';
//import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text,StyleSheet } from 'react-native';
import { useNotificationStore } from '../../apps/hris/store/notificationStore';
import { useAuthStore } from '../../apps/hris/store/authstores';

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
  const { user } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();

  useEffect(() => {
    if (user?.userId) {
      // Fetch unread count on mount
      fetchUnreadCount(parseInt(user.userId!, 10));

      // Poll every 30 seconds for updates
      const interval = setInterval(() => {
        fetchUnreadCount(parseInt(user.userId!, 10));
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user?.userId]);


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

            if (route.name === 'Notifications' && unreadCount > 0) {
              return (
                <View style={{ width: size, height: size }}>
                  <Ionicons name={iconName} size={size} color={color} />
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Text>
                  </View>
                </View>
              );
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            paddingBottom: 5,
            paddingTop: 0,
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
  badge: {
    position: 'absolute',
    right: -8,
    top: -4,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default MainTabNavigator;