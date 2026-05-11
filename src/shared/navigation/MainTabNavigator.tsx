import React, { useRef, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Modal, Pressable, Image, Animated, Easing, Alert } from 'react-native';
import { Home, Zap, Grid, Users, User, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';

// Screen Imports
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
//import VinexScreen from '../../apps/vinex/screens/VinexScreen'; // Using project Vinex module
import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import LeaveScreen from '../../apps/hris/screens/leave/LeaveScreen';
import StaffStatusScreen from '../../apps/hris/screens/staffstatus/StaffStatusScreen';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';

const Tab = createBottomTabNavigator();
export type MainTabParamList = {
  Home: undefined;
  Directory: undefined;
  Services: undefined;
  Leave: { initialTab?: string } | undefined;
  'My Team': undefined;
  StaffStatus: undefined;
  Profile: undefined;
};
const serviceItems = [
  { label: 'Request Leave', image: require('../assets/image/request_leave.png') },
  { label: 'Leave Status', image: require('../assets/image/leave_status_new.png') },
  { label: 'Leave Approval', image: require('../assets/image/leave_approval.png') },
  { label: 'Leave Overview', image: require('../assets/image/leave_overview.png') },
  { label: 'Leave History', image: require('../assets/image/leave_history.png') },
  { label: 'Staff Status', image: require('../assets/image/staff_status.png') },
  { label: 'Staff Directory', image: require('../assets/image/staff_directory.png') },
  { label: 'View Calendar', image: require('../assets/image/calendar.png') },
  { label: 'Vinex Overview', image: require('../assets/image/vinex_overview.png') },
  { label: 'Valuation', image: require('../assets/image/valuation.png') },
  { label: 'Fee Calculator', image: require('../assets/image/calculator.png') },
];

export default function MainTabNavigator() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  // Keep state inside the component to prevent "useState of null" crash
  const [isServicesVisible, setServicesVisible] = useState(false);
  const [isServicesMounted, setServicesMounted] = useState(false);
  const sheetAnim = useRef(new Animated.Value(420)).current;

  const openServices = () => {
    setServicesMounted(true);
    setServicesVisible(true);
    sheetAnim.setValue(420);
    Animated.timing(sheetAnim, {
      toValue: 0,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const closeServices = () => {
    Animated.timing(sheetAnim, {
      toValue: 420,
      duration: 260,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setServicesVisible(false);
      setServicesMounted(false);
    });
  };

  const handleServiceNavigation = (label: string) => {
    closeServices();

    switch (label) {
      case 'Request Leave':
        navigation.navigate('RequestLeaveForm');
        break;
      case 'Leave Status':
        navigation.navigate('MainTabs', {
          screen: 'Services',
          params: { initialTab: 'Status' },
        } as any);
        break;
      case 'Leave Approval':
        navigation.navigate('LeaveApproval');
        break;
      case 'Leave Overview':
        navigation.navigate('MainTabs', {
          screen: 'Services',
          params: { initialTab: 'Entitlement' },
        } as any);
        break;
      case 'Leave History':
        navigation.navigate('MainTabs', {
          screen: 'Services',
          params: { initialTab: 'History' },
        } as any);
        break;
      case 'Staff Status':
        navigation.navigate('MainTabs', { screen: 'My Team' });
        break;
      case 'Directory':
        navigation.navigate('MainTabs', { screen: 'Directory' });
        break;
      case 'Calendar':
        navigation.navigate('CalendarScreen');
        break;
      case 'Vinex':
        navigation.navigate('VinexMainTabs');
        break;
      case 'Valuation':
      case 'Fee Calculator':
        Alert.alert('Coming Soon', `${label} is not available yet.`);
        break;
      default:
        Alert.alert('Unavailable', `${label} is not wired yet.`);
        break;
    }
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            ...styles.tabBar,
            height: Platform.OS === 'ios' ? 90 : 74 + insets.bottom,
            paddingBottom: Platform.OS === 'ios' ? 26 : insets.bottom + 6,
          },
          tabBarActiveTintColor: Colors.primaryLight,
          tabBarInactiveTintColor: Colors.textTertiary,
          tabBarShowLabel: true, // Matching screenshot labels
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarIcon: ({ color }) => <Home size={24} color={color} />
          }}
        />

        <Tab.Screen
          name="Directory"
          component={DirectoryScreen}
          options={{
            tabBarIcon: ({ color }) => <Zap size={24} color={color} />
          }}
        />

        <Tab.Screen
          name="Services"
          component={LeaveScreen} // Placeholder component
          options={{
            tabBarButton: (props) => (
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.fabWrapper}
                onPress={() => {
                  openServices();
                }}
              >
                <View style={styles.fabOuterRing}>
                  <LinearGradient colors={Colors.gradientPrimary} style={styles.fab}>
                    <Grid size={26} color="#FFF" />
                  </LinearGradient>
                </View>
                <Text style={[styles.fabLabel, { color: props.accessibilityState?.selected ? Colors.primaryLight : Colors.textTertiary }]}>
                  Services
                </Text>
              </TouchableOpacity>
            )
          }}
        />

        <Tab.Screen
          name="My Team"
          component={StaffStatusScreen}
          options={{
            tabBarIcon: ({ color }) => <Users size={24} color={color} />
          }}
        />

        <Tab.Screen
          name="Profile"
          component={ProfileMain}
          options={{
            tabBarIcon: ({ color }) => <User size={24} color={color} />
          }}
        />

      </Tab.Navigator>
      <Modal
        animationType="fade"
        visible={isServicesMounted}
        transparent
        onRequestClose={closeServices}
      >
        <Pressable style={styles.overlay} onPress={closeServices}>
          <View />
        </Pressable>

        <Animated.View style={[styles.sheetContainer, { transform: [{ translateY: sheetAnim }] }]}>
          <View style={styles.sheetHandle} />

          <View style={styles.servicesGrid}>
            {serviceItems.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.serviceCard}
                activeOpacity={0.85}
                onPress={() => handleServiceNavigation(item.label)}
              >
                <Image source={item.image} style={styles.serviceImage} />
                <Text style={styles.serviceLabel} numberOfLines={2}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* <View style={styles.toolsRow}>
          <TouchableOpacity style={styles.toolCard} activeOpacity={0.85}>
            <ZapIcon size={34} color="#0f172a" strokeWidth={2.2} />
            <Text style={styles.toolLabel}>Vinex</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolCard} activeOpacity={0.85}>
            <SquarePen size={34} color="#0f172a" strokeWidth={2.2} />
            <Text style={styles.toolLabel}>Valuation{"\n"}(Coming Soon)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolCard} activeOpacity={0.85}>
            <Calculator size={34} color="#0f172a" strokeWidth={2.2} />
            <Text style={styles.toolLabel}>Fee Calculator{"\n"}(Coming Soon)</Text>
          </TouchableOpacity>
        </View> */}
        </Animated.View>

        <Animated.View style={[styles.closeWrap, { transform: [{ translateY: sheetAnim }] }]}>
          <TouchableOpacity style={styles.closeFabWrapper} onPress={closeServices} activeOpacity={0.9}>
            <View style={styles.fabOuterRing}>
              <LinearGradient colors={Colors.gradientPrimary} style={styles.fab}>
                <X size={26} color="#fff" />
              </LinearGradient>
            </View>
          </TouchableOpacity>
          <View style={styles.homeIndicator} />
        </Animated.View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    height: Platform.OS === 'ios' ? 90 : 74,
    backgroundColor: '#FFF',
    borderTopWidth: 0, // Clean look like screenshot
    elevation: 20, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    paddingTop: Platform.OS === 'ios' ? 2 : 6,
  },
  fabWrapper: {
    top: -20,
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
  },
  fabOuterRing: {
    padding: 4,
    backgroundColor: '#FFF',
    borderRadius: 35,
    // Soft glow effect around the FAB
    shadowColor: Colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  sheetContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 108 : 90,
    left: 0,
    right: 0,
    backgroundColor: '#f8fafc',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  sheetHandle: {
    width: 84,
    height: 9,
    borderRadius: 6,
    backgroundColor: '#d5dbe5',
    alignSelf: 'center',
    marginBottom: 18,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  serviceCard: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  serviceImage: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
    marginBottom: 7,
    borderRadius: 12,
  },
  serviceLabel: {
    color: '#0f172a',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 15,
    width: 60,
  },
  // toolsRow: {
  //   marginTop: 8,
  //   borderTopWidth: 1,
  //   borderTopColor: '#e2e8f0',
  //   paddingTop: 24,
  //   flexDirection: 'row',
  //   justifyContent: 'space-around',
  // },
  // toolCard: {
  //   width: '31%',
  //   alignItems: 'center',
  //   minHeight: 116,
  // },
  // toolLabel: {
  //   color: '#0f172a',
  //   textAlign: 'center',
  //   fontSize: 13,
  //   fontWeight: '500',
  //   marginTop: 12,
  //   lineHeight: 18,
  // },
  closeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  closeFabWrapper: {
    top: -28,
    width: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  homeIndicator: {
    width: 126,
    height: 7,
    borderRadius: 8,
    backgroundColor: '#4b5563',
    opacity: 0.65,
  },
});
