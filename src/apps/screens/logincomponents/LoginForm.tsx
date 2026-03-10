import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Input from '../../../shared/components/ui/loginInput';
import Button from '../../../shared/components/ui/loginButton';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../hris/store/authstores';
import { usePermissionStore } from '../../hris/store/permissionStore';
import { loginWithBiometrics, isBiometricLoginEnabled, getBiometricType,checkBiometricSupport,enableBiometricLogin, disableBiometricLogin } from '../../../shared/utils/biometricAuth';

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
  const [usePasswordLogin, setUsePasswordLogin] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const { login, isLoading, token, refreshTokenWithDevice } = useAuthStore();
  const { setFirstLoginFlag } = usePermissionStore();

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const isSupported = await checkBiometricSupport();
      
      if (!isSupported) {
        setUsePasswordLogin(true); // No biometric,show password form
        return;
      }

      const isEnabled = await isBiometricLoginEnabled();
      
      if (isEnabled) {
        const type = await getBiometricType();
        setBiometricType(type);
        setShowBiometricButton(true);
        setUsePasswordLogin(false); 
      } else {
        setUsePasswordLogin(true); 
      }
    } catch (error) {
      //console.error('Error checking biometric availability:', error);
      setUsePasswordLogin(true); 
    }
  };

  // Handle biometric login
  // const handleBiometricLogin = async () => {
  //   try {
  //     setIsBiometricLoading(true);
  //     const storedToken = await loginWithBiometrics();
      
  //     if (storedToken) {
  //       const result = await login('', '', storedToken);
        
  //       if (result.success) {
  //         // Success - navigation handled automatically
  //         setSessionExpired(false);
  //       } else {
  //         await disableBiometricLogin();

  //         Alert.alert(
  //           'Session Expired',
  //           'Your session has expired. Please login with your username and password to continue.',
  //           [
  //             {
  //               text: 'OK',
  //               onPress: () => {
  //                 setSessionExpired(true);
  //                 setUsePasswordLogin(true);
  //                 setShowBiometricButton(false);
  //               }
  //             }
  //           ]
  //         );
  //       }
  //     } else {
  //       Alert.alert(
  //         'Authentication Failed',
  //         'Please try again or login with your password'
  //       );
  //     }
  //   } catch (error) {
  //     //console.error('Biometric login error:', error);
  //     Alert.alert(
  //       'Error',
  //       'An error occurred during biometric login. Please use your password.'
  //     );
  //   } finally {
  //     setIsBiometricLoading(false);
  //   }
  // };
    const handleBiometricLogin = async () => {
      try {
        setIsBiometricLoading(true);

        // Step 1: Show biometric prompt to verify it's the device owner
        // loginWithBiometrics() handles the prompt + checks enrollment
        const biometricPassed = await loginWithBiometrics();

        if (!biometricPassed) {
          // User cancelled or biometric failed
          Alert.alert(
            'Authentication Failed',
            'Please try again or login with your password.'
          );
          return;
        }

        // Step 2: Get a fresh token via username + device_id
        const freshToken = await refreshTokenWithDevice();

        if (!freshToken) {
          // Refresh failed — session can't be recovered via biometric
          await disableBiometricLogin();
          Alert.alert(
            'Session Expired',
            'Your session has expired. Please login with your username and password to continue.',
            [{
              text: 'OK',
              onPress: () => {
                setSessionExpired(true);
                setUsePasswordLogin(true);
                setShowBiometricButton(false);
              }
            }]
          );
          return;
        }

        // Step 3: Login with fresh token (your existing login handles everything)
        const result = await login('', '', freshToken);

        if (result.success) {
          setSessionExpired(false);
          //  Navigation handled automatically by your auth state
        } else {
          await disableBiometricLogin();
          Alert.alert(
            'Login Failed',
            result.error || 'Unable to login. Please use your password.',
            [{
              text: 'OK',
              onPress: () => {
                setSessionExpired(true);
                setUsePasswordLogin(true);
                setShowBiometricButton(false);
              }
            }]
          );
        }

      } catch (error) {
        Alert.alert('Error', 'An error occurred during biometric login. Please use your password.');
      } finally {
        setIsBiometricLoading(false);
      }
    };

  // Enable biometric login after successful password login
  const offerBiometricSetup = async (userToken: string) => {
    try {
      const isSupported = await checkBiometricSupport();
      
      if (!isSupported) {
        return;
      }

      const isEnabled = await isBiometricLoginEnabled();
      
      // If biometric was already enabled and we're here due to session expiry,
      // or if it's never been enabled, offer setup
      if (!isEnabled || sessionExpired) {
        const type = await getBiometricType();

        const message = sessionExpired
          ? `Your previous session expired. Would you like to set up ${type} login again for faster access next time?`
          : `Login faster next time with ${type}. You won't need to enter your password every time.`;

        Alert.alert(
          `Enable ${type}?`,
          message,
          [
            {
              text: 'Not Now',
              style: 'cancel',
            },
            {
              text: 'Enable',
              onPress: async () => {
                //const success = await enableBiometricLogin(userToken);
                const currentUsername = useAuthStore.getState().user?.username ?? '';
                const success = await enableBiometricLogin(userToken, currentUsername);
                
                if (success) {
                  Alert.alert(
                    'Success!',
                    `${type} login enabled. You can now use ${type} to login quickly.`
                  );
                  
                  setBiometricType(type);
                  setShowBiometricButton(true);
                  setUsePasswordLogin(false);
                  setSessionExpired(false);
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
      }
    } catch (error) {
      //console.error('Error offering biometric setup:', error);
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
      const currentToken = useAuthStore.getState().token;

      const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
      if (hasGranted !== 'true') {
        await setFirstLoginFlag();
      }
      
      if (currentToken) {
        setTimeout(() => {
          offerBiometricSetup(currentToken);
        }, 500);
      }
    } else {
      Alert.alert('Error', result.error || 'Login failed. Please try again.');
    }
  };

  return (
    <View style={styles.form}>
      {showBiometricButton && !usePasswordLogin && (
        <>
          <TouchableOpacity 
            style={styles.biometricButton}
            onPress={handleBiometricLogin}
            disabled={isBiometricLoading}
            activeOpacity={0.7}
          >
            <View style={styles.biometricContent}>
              <Text style={styles.biometricIcon}></Text>
              <Text style={styles.biometricText}>
                {isBiometricLoading 
                  ? 'Authenticating...' 
                  : 'Login with ' + biometricType  
                }
              </Text>
            </View>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Toggle Password Login Button */}
           <TouchableOpacity 
            style={styles.passwordToggleLink}
            onPress={() => setUsePasswordLogin(true)}
            activeOpacity={0.7}
          >
            <View style={styles.biometricContent}>
              <Text style={styles.passwordToggleLinkText}>
                Login with Password
              </Text>
            </View>
          </TouchableOpacity>
        </>
      )}

      {/* PASSWORD LOGIN VIEW */}
      {usePasswordLogin && (
        <>
          {/* Show back to biometric link only if biometric is available */}
          {showBiometricButton && (
            <TouchableOpacity 
              style={styles.backToBiometricLink}
              onPress={() => setUsePasswordLogin(false)}
              activeOpacity={0.7}
            >
              <Ionicons
                  name="arrow-back"
                  size={18}
                  color={styles.backToBiometricText.color}
                  style={{ marginRight: 6 }}
                />
              <Text style={styles.backToBiometricText}>
                Back to Biometric Login
              </Text>
            </TouchableOpacity>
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
        </>
      )}

      {/* Sign In Button - Always visible */}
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
    padding: 5,
    marginBottom: 14,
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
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
  passwordToggleLink: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  passwordToggleLinkText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
    backToBiometricLink: {
    paddingVertical: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backToBiometricText: {
    fontSize: 13,
    color: '#f8f9fa',
    fontWeight: '500',
  },

});

export default LoginForm;