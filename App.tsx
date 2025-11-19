
import { StyleSheet, Text, View } from 'react-native';

import LoginPage from './src/apps/screens/LoginPage';
import { StatusBar } from 'expo-status-bar';
import MainTabNavigator from './src/shared/navigation/MainTabNavigator';

export default function App() {
  return (
    <>
      <MainTabNavigator />
      <StatusBar style="auto" />
    </>
  );
}
