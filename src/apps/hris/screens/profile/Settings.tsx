import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import { usePermissionStore } from '../../store/permissionStore';
import { registerForPushNotificationsAsync, requestLocationPermission } from '../../../../shared/utils/permissions';
import AppHeader from '../../../../shared/components/ui/AppHeader';
import { checkBiometricSupport, getBiometricType } from '../../../../shared/utils/biometricAuth';
import { useAuthStore } from '../../store/authstores';
import BiometricSetupScreen from '../../../../shared/components/ui/BiometricSetupScreen';

export default function Settings() {
  const navigation = useNavigation();
  const { disableBiometric, loadBiometricStatus, biometricEnabled: storedBiometricEnabled } = useAuthStore();
  const { setPermissions } = usePermissionStore();

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [isCheckingPermissions, setIsCheckingPermissions] = useState(true);

  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [showBiometricSetup, setShowBiometricSetup] = useState(false);

  useEffect(() => {
    checkPermissions();
    checkBiometric();
  }, []);

  useEffect(() => {
    setBiometricEnabled(storedBiometricEnabled);
  }, [storedBiometricEnabled]);

  const checkPermissions = async () => {
    try {
      // Check notification permission
      const notifSettings = await Notifications.getPermissionsAsync();
      setNotificationsEnabled(notifSettings.status === 'granted');

      // Check location permission
      const locationSettings = await Location.getForegroundPermissionsAsync();
      setLocationEnabled(locationSettings.status === 'granted');
    } catch (error) {
      //console.error('Error checking permissions:', error);
    } finally {
      setIsCheckingPermissions(false);
    }
  };

  const checkBiometric = async () => {
    const supported = await checkBiometricSupport();
    setBiometricSupported(supported);
    if (supported) {
      const type = await getBiometricType();
      setBiometricType(type);
    }
    await loadBiometricStatus(); // loads into store
    //setBiometricEnabled(storedBiometricEnabled);
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      // Show the BiometricSetupScreen prompt
      setShowBiometricSetup(true);
    } else {
      Alert.alert(
        `Disable ${biometricType}`,
        `Are you sure you want to disable ${biometricType} login?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            style: 'destructive',
            onPress: async () => {
              // Call your disableBiometric from authStore if you have it
              await disableBiometric();
              //setBiometricEnabled(false);
            },
          },
        ]
      );
    }
  };

  const handleNotificationToggle = async (value: boolean) => {
    if (value) {
      try {
        const token = await registerForPushNotificationsAsync();
        
        if (token && token !== 'permission-denied') {
          setNotificationsEnabled(true);
          
          // Update permission store
          const locationSettings = await Location.getForegroundPermissionsAsync();
          const locationData = locationSettings.status === 'granted' 
            ? await requestLocationPermission() 
            : null;
          await setPermissions(token, locationData);
          
          Alert.alert(
            'Success',
            'Notifications enabled successfully!',
            [{ text: 'OK' }]
          );
        } else {
          setNotificationsEnabled(false);
          Alert.alert(
            'Permission Denied',
            'Please enable notifications in your device settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
        }
      } catch (error) {
        //console.error('Error requesting notification permission:', error);
        setNotificationsEnabled(false);
      }
    } else {
      Alert.alert(
        'Disable Notifications',
        'To disable notifications, please go to your device settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      // Don't change the switch state since we can't disable from app
    }
  };

  const handleLocationToggle = async (value: boolean) => {
    if (value) {
      try {
        const locationData = await requestLocationPermission();
        
        if (locationData) {
          setLocationEnabled(true);
          
          // Update permission store
          const notifSettings = await Notifications.getPermissionsAsync();
          const token = notifSettings.status === 'granted' 
            ? (await Notifications.getExpoPushTokenAsync()).data 
            : 'permission-denied';
          await setPermissions(token, locationData);
          
          Alert.alert(
            'Success',
            'Location enabled successfully!',
            [{ text: 'OK' }]
          );
        } else {
          setLocationEnabled(false);
          Alert.alert(
            'Permission Denied',
            'Please enable location in your device settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
        }
      } catch (error) {
        //console.error('Error requesting location permission:', error);
        setLocationEnabled(false);
      }
    } else {
      Alert.alert(
        'Disable Location',
        'To disable location services, please go to your device settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      // Don't change the switch state since we can't disable from app
    }
  };

  if (showBiometricSetup) {
    return (
      <BiometricSetupScreen
        userToken={useAuthStore.getState().token ?? ''}
        onComplete={() => {
          setShowBiometricSetup(false);
          loadBiometricStatus(); // refreshes store → useEffect updates toggle
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        title="Settings"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Permissions</Text>
        <Text style={styles.sectionSubtitle}>
          Manage app permissions and preferences
        </Text>

        {/* Biometric Setting — only show if device supports it */}
        {biometricSupported && (
          <View style={styles.settingCard}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#8B5CF6' }]}>
                <Ionicons name="finger-print-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>{biometricType}</Text>
                <Text style={styles.settingSubtitle}>
                  {biometricEnabled ? 'Enabled' : 'Disabled'}
                </Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: '#D1D5DB', true: '#8B5CF6' }}
              thumbColor={biometricEnabled ? '#FFFFFF' : '#F3F4F6'}
              ios_backgroundColor="#D1D5DB"
            />
          </View>
        )}

        {/* Notification Setting */}
        <View style={styles.settingCard}>
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: '#3B82F6' }]}>
              <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Notifications</Text>
              <Text style={styles.settingSubtitle}>
                {notificationsEnabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleNotificationToggle}
            trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
            thumbColor={notificationsEnabled ? '#FFFFFF' : '#F3F4F6'}
            ios_backgroundColor="#D1D5DB"
            disabled={isCheckingPermissions}
          />
        </View>

        {/* Location Setting */}
        <View style={styles.settingCard}>
          <View style={styles.settingLeft}>
            <View style={[styles.iconContainer, { backgroundColor: '#10B981' }]}>
              <Ionicons name="location-outline" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Location</Text>
              <Text style={styles.settingSubtitle}>
                {locationEnabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
          </View>
          <Switch
            value={locationEnabled}
            onValueChange={handleLocationToggle}
            trackColor={{ false: '#D1D5DB', true: '#10B981' }}
            thumbColor={locationEnabled ? '#FFFFFF' : '#F3F4F6'}
            ios_backgroundColor="#D1D5DB"
            disabled={isCheckingPermissions}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F3F4F6' 
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },

  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  iconContainer: { 
    width: 50, 
    height: 50, 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 15 
  },

  settingTextContainer: {
    flex: 1,
  },

  settingTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#1F2937',
    marginBottom: 4,
  },

  settingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
});