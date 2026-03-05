import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

    //console.log('Push Token:', token.data);
    return token.data;

  } catch (error) {
    //console.error('Error getting push token:', error);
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
    
    // console.log('Current Location:', {
    //   latitude: location.coords.latitude,
    //   longitude: location.coords.longitude,
    // });
    
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };

  } catch (error) {
    //console.error('Error getting location:', error);
    Alert.alert('Error', 'Failed to get location');
    return null;
  }
}

export async function getDeviceId(): Promise<string | null> {
  try {
    let deviceId = await AsyncStorage.getItem('deviceId');
    
    if (deviceId) {
      return deviceId;
    }
    if (Platform.OS === 'android') {
      deviceId = Application.getAndroidId() || null;
    } else if (Platform.OS === 'ios') {
      deviceId = await Application.getIosIdForVendorAsync();
    }

    // Save to storage for future use
    if (deviceId) {
      await AsyncStorage.setItem('deviceId', deviceId);
    }

    return deviceId;
  } catch (error) {
    //console.error('Error getting device ID:', error);
    return null;
  }
}

export async function clearDeviceId() {
  try {
    await AsyncStorage.removeItem('deviceId');
  } catch (error) {
    //console.error('Error clearing device ID:', error);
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
      enableVibrate: true,
      showBadge: true,
      enableLights: true,
    });
  }
}

export async function checkPermissionsStatus() {
  const notificationStatus = await Notifications.getPermissionsAsync();
  const locationStatus = await Location.getForegroundPermissionsAsync();
  
  return {
    notifications: notificationStatus.granted,
    location: locationStatus.granted,
  };
}
export async function shouldShowPermissionPrompt(): Promise<boolean> {
  const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
  const isFirstLogin = await AsyncStorage.getItem('isFirstLogin');
  
  // Only show if it's first login AND permissions haven't been granted
  return isFirstLogin === 'true' && hasGranted !== 'true';
}

// Mark permissions as granted and clear first login flag
export async function markPermissionsAsGranted() {
  await AsyncStorage.setItem('hasGrantedPermissions', 'true');
  await AsyncStorage.removeItem('isFirstLogin');
}