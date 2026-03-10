import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Alert, Platform } from 'react-native';

const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
const BIOMETRIC_USERNAME_KEY = 'biometric_username';
const BIOMETRIC_TOKEN_KEY = 'biometric_user_token';

export const checkBiometricSupport = async (): Promise<boolean> => {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    
    if (!hasHardware) {
      return false;
    }
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    
    if (!isEnrolled) {
      return false;
    }
    return true;
  } catch (error) {
    return false;
  }
};

export const getBiometricType = async (): Promise<string> => {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    
    // ANDROID: Prioritize fingerprint over face (more secure and common)
    if (Platform.OS === 'android') {
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return 'Fingerprint';
      }
      
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return 'Face Recognition';
      }
      

      if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) { 
        return 'Iris Scanner';
      }
    }
    
    if (Platform.OS === 'ios') {
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return 'Face ID';
      }
      
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return 'Touch ID';
      }
    }
    
    return 'Biometric';
  } catch (error) {
    return 'Biometric';
  }
};

//Authenticate user with biometrics
export const authenticateWithBiometrics = async (
  promptMessage?: string
): Promise<boolean> => {
  try {
    // First check if device supports it
    const isSupported = await checkBiometricSupport();
    
    if (!isSupported) {
      Alert.alert(
        'Not Available',
        'Biometric authentication is not available on this device. Please set up Face ID or fingerprint in your device settings.'
      );
      return false;
    }

    // Get the biometric type for a friendly message
    const biometricType = await getBiometricType();
    
    // authenticateAsync shows the biometric prompt and waits for user action
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: promptMessage || `Authenticate with ${biometricType}`,
      // Message shown to user in the biometric prompt
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
      // false = allows PIN/password fallback if biometric fails
      // true = biometric only, no fallback option
      fallbackLabel: 'Use Passcode',
      // Text for fallback button (only on iOS)
    });

    if (result.success) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    Alert.alert('Error', 'An error occurred during authentication');
    return false;
  }
};

//Enable biometric login for the user
export const enableBiometricLogin = async (userToken: string,username: string): Promise<boolean> => {
  try {
    // First check if supported
    const isSupported = await checkBiometricSupport();
    
    if (!isSupported) {
      return false;
    }
    // Authenticate to confirm user wants to enable it
    const biometricType = await getBiometricType();
    const authenticated = await authenticateWithBiometrics(
      `Enable ${biometricType} for quick login`
    );

    if (!authenticated) {
      return false;
    }

    // SecureStore encrypts data on device - safer than AsyncStorage for sensitive data
    await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, 'true');
    await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, userToken);
    await SecureStore.setItemAsync(BIOMETRIC_USERNAME_KEY, username);
    
    return true;
  } catch (error) {
    //console.error('Error enabling biometric login:', error);
    return false;
  }
};

//Check if biometric login is enabled
export const isBiometricLoginEnabled = async (): Promise<boolean> => {
  try {
    // getItemAsync retrieves encrypted data from device storage
    const enabled = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
    return enabled === 'true';
  } catch (error) {
    return false;
  }
};

//Login with biometrics
export const loginWithBiometrics = async (): Promise<string | null> => {
  try {
    // First check if it's enabled
    const isEnabled = await isBiometricLoginEnabled();
    
    if (!isEnabled) {
      return null;
    }

    // Authenticate the user
    const biometricType = await getBiometricType();
    const authenticated = await authenticateWithBiometrics(
      `Login with ${biometricType}`
    );

    if (!authenticated) {
      return null;
    }

    // Get the stored token
    const token = await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY);
    return token;
  } catch (error) {
    return null;
  }
};

// Disable biometric login
export const disableBiometricLogin = async (): Promise<void> => {
  try {
    // deleteItemAsync removes data from secure storage
    await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY);
    await SecureStore.deleteItemAsync(BIOMETRIC_TOKEN_KEY);
    await SecureStore.deleteItemAsync(BIOMETRIC_USERNAME_KEY);
  } catch (error) {
    //console.error('Error disabling biometric login:', error);
  }
};

// Add new export to get stored username
export const getBiometricUsername = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(BIOMETRIC_USERNAME_KEY);
  } catch (error) {
    return null;
  }
};