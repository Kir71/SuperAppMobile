
import { StyleSheet, Text, View } from 'react-native';

import LoginPage from './src/apps/screens/LoginPage';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <>
      <LoginPage />
      <StatusBar style="auto" />
    </>
  );
}
