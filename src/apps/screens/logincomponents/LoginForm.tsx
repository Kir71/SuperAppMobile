import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert ,TouchableOpacity,Text} from 'react-native';
import Input from '../../../shared/components/ui/loginInput';
import Button from '../../../shared/components/ui/loginButton';
import { useAuthStore } from '../../hris/store/authstores';
import { loginWithBiometrics, isBiometricLoginEnabled, getBiometricType,checkBiometricSupport,enableBiometricLogin } from '../../../shared/utils/biometricAuth';

type Props = {
  labelColor?: string; 
};

function LoginForm({ labelColor = '#ffffffff' }: Props) {
  // Local state for form inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ username: '', password: '' });

  const [showBiometricButton, setShowBiometricButton] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isBiometricLoading, setIsBiometricLoading] = useState(false);

  const { login, isLoading , token} = useAuthStore();

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  /**
   * Check if biometric authentication is available and enabled
   */
  const checkBiometricAvailability = async () => {
  try {
    
    const isSupported = await checkBiometricSupport();
    
    if (!isSupported) {
      //console.log('Device does not support biometrics');
      return;
    }

    const isEnabled = await isBiometricLoginEnabled();
    //console.log(' Biometric enabled:', isEnabled);
    
    if (isEnabled) {
      const type = await getBiometricType();
      console.log('Biometric type:', type);
      setBiometricType(type);
      setShowBiometricButton(true);
      //console.log('Biometric button will be shown');
    } else {
      //console.log('Biometric not enabled yet (user needs to set it up)');
    }
  } catch (error) {
    //console.error('Error checking biometric availability:', error);
  }
};

  /**
   * Handle biometric login
   */
  const handleBiometricLogin = async () => {
    try {
      setIsBiometricLoading(true);
      const storedToken = await loginWithBiometrics();
      
      if (storedToken) {
        // Token retrieved successfully
        // The login function will validate the token with your backend
        const result = await login('', '', storedToken);
        
        if (result.success) {
          //console.log('Biometric login successful');
        } else {
          // Token might be expired or invalid
          Alert.alert(
            'Session Expired',
            'Please login with your username and password',
            [
              {
                text: 'OK',
                onPress: () => {
                }
              }
            ]
          );
        }
      } else {
        // User cancelled or authentication failed
        Alert.alert(
          'Authentication Failed',
          'Please try again or login with your password'
        );
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      Alert.alert(
        'Error',
        'An error occurred during biometric login. Please use your password.'
      );
    } finally {
      setIsBiometricLoading(false);
    }
  };

  /**
   * Offer to enable biometric login after successful password login
   */
  const offerBiometricSetup = async (userToken: string) => {
    try {
      // Check if device supports biometrics
      const isSupported = await checkBiometricSupport();
      
      if (!isSupported) {
        // Device doesn't support it, skip
        return;
      }

      // Check if already enabled
      const isEnabled = await isBiometricLoginEnabled();
      
      if (isEnabled) {
        // Already set up, skip
        return;
      }

      // Get the biometric type for a friendly message
      const type = await getBiometricType();

      // Ask user if they want to enable biometric login
      Alert.alert(
        `Enable ${type}?`,
        `Login faster next time with ${type}. You won't need to enter your password every time.`,
        [
          {
            text: 'Not Now',
            style: 'cancel',
            // User declined, that's okay
          },
          {
            text: 'Enable',
            onPress: async () => {
              // enableBiometricLogin does 3 things:
              // 1. Shows biometric prompt to confirm
              // 2. Saves 'biometric_enabled' = true to SecureStore
              // 3. Saves the user token to SecureStore (encrypted)
              const success = await enableBiometricLogin(userToken);
              
              if (success) {
                Alert.alert(
                  'Success!',
                  `${type} login enabled. You can now use ${type} to login quickly.`
                );
                
                // Show the biometric button for next time
                setBiometricType(type);
                setShowBiometricButton(true);
              } else {
                Alert.alert(
                  'Failed',
                  `Could not enable ${type} login. You can try again later in settings.`
                );
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error offering biometric setup:', error);
      // Silent fail - don't bother user with error
    }
  };


  const validateForm = (): boolean => {
    let hasError = false;
    const newErrors = { username: '', password: '' };

    if (!username.trim()) {
      newErrors.username = 'Username is required';
      hasError = true;
    }

    if (!password) {
      newErrors.password = 'Password is required';
      hasError = true;
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      hasError = true;
    }

    setErrors(newErrors);
    return !hasError;
  };

   const handleLogin = async () => {
  setErrors({ username: '', password: '' });
  if (!validateForm()) {
    return;
  }
  
  const result = await login(username.toUpperCase(), password);

  if (result.success) {
    // Get the token from the store AFTER login
    const currentToken = useAuthStore.getState().token;
    //console.log('Token available:', !!currentToken);
    
    if (currentToken) {
      setTimeout(() => {
        offerBiometricSetup(currentToken);
      }, 500);
    } else {
      console.warn(' Token not available after login');
    }
  } else {
    Alert.alert('Error', result.error || 'Login failed. Please try again.');
  }
};

  return (
    <View style={styles.form}>
      {/* Show biometric login button if available */}
      {showBiometricButton && (
        <TouchableOpacity 
          style={styles.biometricButton}
          onPress={handleBiometricLogin}
          disabled={isBiometricLoading}
          activeOpacity={0.7}
        >
          <View style={styles.biometricContent}>
            <Text style={styles.biometricIcon}>
              {/* Show appropriate icon based on type */}
              {biometricType.includes('Face') ? '' : ''}
            </Text>
            <Text style={styles.biometricText}>
              {isBiometricLoading 
                ? 'Authenticating...' 
                : `Login with ${biometricType}`
              }
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Divider if biometric button is shown */}
      {showBiometricButton && (
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>
      )}

      <Input
        label="Username"
        labelColor={labelColor}
        placeholder="Enter your username"
        value={username}
        onChangeText={setUsername}
        error={errors.username}
        autoCapitalize="characters"
      />
      <Input
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        error={errors.password}
        labelColor={labelColor}
      />
      <View style={styles.buttonContainer}>
        <Button 
          title="Sign In" 
          onPress={handleLogin} 
          loading={isLoading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
  },
  buttonContainer: {
    marginTop: 12,
  },
  biometricButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  biometricContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  biometricText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  // Divider styles
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
});

export default LoginForm;