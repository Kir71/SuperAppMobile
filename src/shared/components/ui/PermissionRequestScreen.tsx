import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,Dimensions,Image,Alert,Clipboard,Platform} from 'react-native';
import { usePermissionStore } from '../../../apps/hris/store/permissionStore';
import Constants from 'expo-constants';

const { width } = Dimensions.get('window');

interface Props {
  onPermissionsGranted: () => void;
}

export default function PermissionRequestScreen({ onPermissionsGranted }: Props) {
  const [loading, setLoading] = useState(false);
  const { pushToken } = usePermissionStore();

  // Check if running on iOS simulator
  const isIOSSimulator = Platform.OS === 'ios' && !Constants.isDevice;

  const handleContinue = async () => {
    setLoading(true);
    await onPermissionsGranted();
    setLoading(false);
  };
  const copyToken = () => {
    if (pushToken) {
      Clipboard.setString(pushToken);
      Alert.alert('Copied!', 'Push token copied to clipboard');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Logo */}
        <Image 
          source={require('../../assets/image/jb-small-logo.png')} 
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>Welcome to SUPERAPP</Text>
        <Text style={styles.subtitle}>
          To provide you with the best experience, we need a couple of permissions
        </Text>
        
        {/* Notification Permission */}
        <View style={styles.permissionCard}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>🔔</Text>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.permissionTitle}>Push Notifications</Text>
            <Text style={styles.permissionDesc}>
              Stay updated with important announcements, schedule changes, and reminders
            </Text>
          </View>
        </View>

        {/* Location Permission */}
        <View style={styles.permissionCard}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>📍</Text>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.permissionTitle}>Location Access</Text>
            <Text style={styles.permissionDesc}>
              Enable location-based features and personalized content for your area
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Your privacy is important to us. We only use this data to improve your experience.
          </Text>
        </View>
      </View>

      {/* Continue Button */}
      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleContinue}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  logo: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  permissionCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 28,
  },
  textContainer: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
    color: '#1a1a1a',
  },
  permissionDesc: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  footer: {
    marginTop: 32,
    paddingHorizontal: 8,
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
  },
  button: {
    backgroundColor: '#007AFF',
    margin: 24,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});