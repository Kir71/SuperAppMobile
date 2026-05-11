import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { House, Folder } from 'lucide-react-native';
import VinexScreen from '../screens/VInexScreen';

const Tab = createBottomTabNavigator();

function CasesScreen() {
  return (
    <View style={styles.casesWrap}>
      <Text style={styles.casesText}>Cases</Text>
    </View>
  );
}

export default function VinexMainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: '#98A2B3',
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={VinexScreen}
        options={{
          tabBarIcon: ({ color }) => <House size={18} color={color} />,
        }}
      />
      <Tab.Screen
        name="Cases"
        component={CasesScreen}
        options={{
          tabBarIcon: ({ color }) => <Folder size={18} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 72,
    paddingBottom: 8,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: '#EAECF0',
    backgroundColor: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  casesWrap: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  casesText: {
    color: '#667085',
    fontSize: 20,
    fontWeight: '700',
  },
});
