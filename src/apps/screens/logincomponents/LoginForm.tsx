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
    // const handleBiometricLogin = async () => {
    //   try {
    //     setIsBiometricLoading(true);
    //     // Show biometric prompt to verify it's the device owner
    //     const biometricPassed = await loginWithBiometrics();
    //     if (!biometricPassed) {
    //       Alert.alert(
    //         'Authentication Failed',
    //         'Please try again or login with your password.'
    //       );
    //       return;
    //     }

    //     // Get a fresh token via username + device_id
    //     const freshToken = await refreshTokenWithDevice();

    //     if (!freshToken) {
    //       // Refresh failed — session can't be recovered via biometric
    //       await disableBiometricLogin();
    //       Alert.alert(
    //         'Session Expired',
    //         'Your session has expired. Please login with your username and password to continue.',
    //         [{
    //           text: 'OK',
    //           onPress: () => {
    //             setSessionExpired(true);
    //             setUsePasswordLogin(true);
    //             setShowBiometricButton(false);
    //           }
    //         }]
    //       );
    //       return;
    //     }

    //     // Step 3: Login with fresh token (your existing login handles everything)
    //     const result = await login('', '', freshToken);

    //     if (result.success) {
    //       setSessionExpired(false);
    //       //  Navigation handled automatically by your auth state
    //     } else {
    //       await disableBiometricLogin();
    //       Alert.alert(
    //         'Login Failed',
    //         result.error || 'Unable to login. Please use your password.',
    //         [{
    //           text: 'OK',
    //           onPress: () => {
    //             setSessionExpired(true);
    //             setUsePasswordLogin(true);
    //             setShowBiometricButton(false);
    //           }
    //         }]
    //       );
    //     }

    //   } catch (error) {
    //     Alert.alert('Error', 'An error occurred during biometric login. Please use your password.');
    //   } finally {
    //     setIsBiometricLoading(false);
    //   }
    // };
    const handleBiometricLogin = async () => {
      try {
        setIsBiometricLoading(true);

        const biometricPassed = await loginWithBiometrics();
        if (!biometricPassed) {
          Alert.alert('Authentication Failed', 'Please try again or login with your password.');
          return;
        }

        const result = await refreshTokenWithDevice();

        if (!result || !result.success) {
          // Disable biometric — device no longer trusted
          await disableBiometricLogin();
          const reason = result?.reason;

          if (reason === 'unauthorized' || reason === 'locked') {
            // Generic message — never reveal whether it was username or device mismatch
            Alert.alert(
              'Authentication Failed',
              'We could not verify your identity. Please login with your password.',
              [{
                text: 'OK',
                onPress: () => {
                  setUsePasswordLogin(true);
                  setShowBiometricButton(false);
                  setSessionExpired(false);
                }
              }]
            );
          } else {
            // Network/server error
            Alert.alert(
              'Something Went Wrong',
              'Unable to connect. Please check your connection and try again.',
              [{
                text: 'Try Password Instead',
                onPress: () => {
                  setUsePasswordLogin(true);
                  setShowBiometricButton(false);
                }
              }]
            );
          }
          return;
        }

        const loginResult = await login('', '', result.token);

        if (loginResult.success) {
          setSessionExpired(false);
        } else {
          await disableBiometricLogin();
          Alert.alert(
            'Authentication Failed',
            'We could not verify your identity. Please login with your password.',
            [{
              text: 'OK',
              onPress: () => {
                setUsePasswordLogin(true);
                setShowBiometricButton(false);
              }
            }]
          );
        }

      } catch (error) {
        Alert.alert('Error', 'An error occurred. Please use your password.');
      } finally {
        setIsBiometricLoading(false);
      }
    };

  const offerBiometricSetup = async (userToken: string) => {
    try {
      const isSupported = await checkBiometricSupport();
      
      if (!isSupported) {
        return;
      }

      const isEnabled = await isBiometricLoginEnabled();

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
    <View style={[styles.form, showBiometricButton && !usePasswordLogin && { marginTop: 40 }]}>
      {showBiometricButton && !usePasswordLogin && (
        <>
          <TouchableOpacity 
            style={[styles.biometricButton, isBiometricLoading && { opacity: 0.7 }]}
            onPress={handleBiometricLogin}
            disabled={isBiometricLoading}
            activeOpacity={0.8}
          >
            <View style={styles.biometricContent}>
            <View style={styles.biometricIconWrapper}>
              <Ionicons name="finger-print" size={22} color="#007AFF" />
            </View>
            <View style={styles.biometricTextWrapper}>
              <Text style={styles.biometricLabel}>Quick Access</Text>
              <Text style={styles.biometricText}>
                {isBiometricLoading ? 'Authenticating...' : 'Login with ' + biometricType}
              </Text>
            </View>
            {!isBiometricLoading && (
              <Ionicons name="chevron-forward" size={18} color="#007AFF" />
            )}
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
              <View style={styles.passwordIconWrapper}>
                <Ionicons name="lock-closed-outline" size={22} color="#007AFF" />
              </View>
              <View style={styles.biometricTextWrapper}>
                <Text style={styles.passwordLabel}>Use Credentials</Text>
                <Text style={styles.passwordToggleLinkText}>Login with Password</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#007AFF" />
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

      {(!showBiometricButton || usePasswordLogin) && (
      <View style={styles.buttonContainer}>
        <Button 
          title="Sign In" 
          onPress={handleLogin} 
          loading={isLoading}
        />
      </View>
      )}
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
    backgroundColor: '#EEF4FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#C0D8FF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  }, 
  passwordToggleLink: {
    backgroundColor: '#EEF4FF',
    borderRadius: 16,
    padding: 16,           
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#C0D8FF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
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
  biometricIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#C0D8FF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  

  biometricLabel: {
    fontSize: 11,
    color: '#007AFF',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  biometricText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e8e8e8',
  },
  dividerText: {
    marginHorizontal: 14,
    fontSize: 13,
    color: '#aaa',
    fontWeight: '500',
  },
  

  biometricTextWrapper: {
    flex: 1,               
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
  passwordToggleLinkText: {
    fontSize: 15,
    color: '#1a1a2e',
    fontWeight: '700',
  },
  passwordIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#C0D8FF',
    shadowColor: '#007AFF',
  },
  passwordLabel: {
    fontSize: 11,
    color: '#007AFF',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },

});

export default LoginForm;