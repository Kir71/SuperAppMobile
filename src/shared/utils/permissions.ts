import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform, Alert } from 'react-native';

// Request Push Notification Permission and Get Token
export async function registerForPushNotificationsAsync() {
  try {
    if (!Device.isDevice) {
      Alert.alert('Error', 'Must use physical device for Push Notifications');
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Push notifications are required to keep you updated with important information!',
        [{ text: 'OK' }]
      );
      return null;
    }

    // Get the Expo Push Token
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const token = await Notifications.getExpoPushTokenAsync({
      projectId: projectId,
    });

    console.log('📱 Push Token:', token.data);
    return token.data;

  } catch (error) {
    console.error('Error getting push token:', error);
    Alert.alert('Error', 'Failed to get push notification token');
    return null;
  }
}

// Request Location Permission
export async function requestLocationPermission() {
  try {
    // Request foreground location permission
    const { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Location permission is needed to provide you with better services and personalized content.',
        [{ text: 'OK' }]
      );
      return null;
    }

    // Get current location
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    
    console.log('Current Location:', {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
    
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };

  } catch (error) {
    console.error('Error getting location:', error);
    Alert.alert('Error', 'Failed to get location');
    return null;
  }
}

// Setup Android Notification Channel (Required for Android 8.0+)
export async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      sound: 'default',
    });
  }
}

// Check if permissions are already granted
export async function checkPermissionsStatus() {
  const notificationStatus = await Notifications.getPermissionsAsync();
  const locationStatus = await Location.getForegroundPermissionsAsync();
  
  return {
    notifications: notificationStatus.granted,
    location: locationStatus.granted,
  };
}