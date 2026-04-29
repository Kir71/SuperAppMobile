import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Home, Zap, Grid, Users, User } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors';

// Screen Imports
import HomeScreen from '../../apps/hris/screens/home/HomeScreen';
//import VinexScreen from '../../apps/vinex/screens/VinexScreen'; // Using project Vinex module
import DirectoryScreen from '../../apps/hris/screens/directory/DirectoryScreen';
import LeaveScreen from '../../apps/hris/screens/leave/LeaveScreen';
import StaffStatusScreen from '../../apps/hris/screens/staffstatus/StaffStatusScreen';
import ProfileMain from '../../apps/hris/screens/profile/ProfileMain';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
  // ✅ Keep state inside the component to prevent "useState of null" crash
  const [isServicesVisible, setServicesVisible] = useState(false);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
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
        name="Vinex" 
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
                // Here is where you would eventually trigger your custom Modal
                if (props.onPress) props.onPress(null as any);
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
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    height: Platform.OS === 'ios' ? 90 : 70,
    backgroundColor: '#FFF',
    borderTopWidth: 0, // Clean look like screenshot
    elevation: 20, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    paddingBottom: Platform.OS === 'ios' ? 30 : 12,
  },
  fabWrapper: {
    top: -28, // Pull the button up more to match Screenshot_1776732284.jpg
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
    marginTop: 6,
  }
});