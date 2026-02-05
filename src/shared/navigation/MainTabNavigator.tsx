import React , { useEffect,useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
import NotificationsScreen from '../../apps/hris/screens/notifications/NotificationsScreen';
import LeaveScreen from '../../apps/hris/screens/leave/LeaveScreen';
import RequestLeave from '../../apps/hris/screens/leave/components/RequestLeaveForm';
import StaffStatusScreen from '../../apps/hris/screens/staffstatus/StaffStatusScreen';
//import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text,StyleSheet,Animated, Platform,TouchableOpacity } from 'react-native';
import { useNotificationStore } from '../../apps/hris/store/notificationStore';
import { useAuthStore } from '../../apps/hris/store/authstores';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';

export type MainTabParamList = {
  Home: undefined;
  Notifications: undefined;
  Leave: { initialTab?: string} | undefined;
  StaffStatus: undefined;
  ProfileMain: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

// Custom Floating Tab Button
const FloatingTabButton = ({
  focused,
  iconName,
  onPress,
}: {
  focused: boolean;
  iconName: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          useNativeDriver: true,
          friction: 3,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [focused]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.floatingButton}
      activeOpacity={0.8}
    >
      <Animated.View
        style={[
          styles.floatingButtonInner,
          {
            transform: [{ scale: scaleAnim }, { rotate: rotation }],
          },
        ]}
      >
        <Ionicons name={iconName} size={28} color="#FFFFFF" />
      </Animated.View>
    </TouchableOpacity>
  );
};

const MainTabNavigator = () => {
  const { user } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>(); 

  useEffect(() => {
    if (user?.userId) {
      fetchUnreadCount(parseInt(user.userId!, 10));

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
              // Center button - handled separately
              return null;
            } else if (route.name === 'StaffStatus') {
              iconName = focused ? 'people' : 'people-outline';
            } else if (route.name === 'ProfileMain') {
              iconName = focused ? 'person' : 'person-outline';
            } else {
              iconName = 'help-outline';
            }

            // Badge for notifications
            if (route.name === 'Notifications' && unreadCount > 0) {
              return (
                <View>
                  <Ionicons name={iconName} size={size} color={color} />
                  <View style={styles.smallBadge}>
                    <Text style={styles.smallBadgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                </View>
              );
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarButton: (props) => {
            const { children, onPress, accessibilityState } = props;
            
            // Custom button for center tab (Leave)
            if (route.name === 'Leave') {
              return (
                <View style={styles.floatingButtonContainer}>
                  <FloatingTabButton
                    focused={accessibilityState?.selected || false}
                    iconName="add"
                    onPress={() => {
                      // Navigate to RequestLeaveForm instead of the Leave tab
                      navigation.navigate('RequestLeaveForm');
                    }}
                  />
                </View>
              );
            }
            
            // Default button for other tabs
            return (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onPress}
                style={[
                  { flex: 1, alignItems: 'center', justifyContent: 'center' },
                  props.style,
                ]}
              >
                {children}
              </TouchableOpacity>
            );
          },
          tabBarActiveTintColor: '#1E3A8A',
          tabBarInactiveTintColor: '#94A3B8',
          tabBarShowLabel: true,
          tabBarStyle: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            elevation: 0,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 0,
            height: Platform.OS === 'ios' ? 85 : 65,
            paddingBottom: Platform.OS === 'ios' ? 20 : 10,
            paddingTop: 8,
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: -2,
            },
            shadowOpacity: 0.1,
            shadowRadius: 10,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
            marginTop: 4,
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
          name="Notifications"
          component={NotificationsScreen}
          options={{ tabBarLabel: 'Notifications' }}
        />
        <Tab.Screen
          name="Leave"
          component={LeaveScreen}
          options={{ tabBarLabel: '' }}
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
    backgroundColor: '#F3F4F6',
  },
  floatingButtonContainer: {
    top: -25,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  floatingButton: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1E3A8A',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallBadge: {
    position: 'absolute',
    right: -6,
    top: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  smallBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
});

export default MainTabNavigator;