import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Input from '../../../shared/components/ui/loginInput';
import Button from '../../../shared/components/ui/loginButton';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../hris/store/authstores';
import { usePermissionStore } from '../../hris/store/permissionStore';
import { registerForPushNotificationsAsync, requestLocationPermission } from '../../../shared/utils/permissions';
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
  const { setFirstLoginFlag, setPermissions } = usePermissionStore();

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

    const handleBiometricLogin = async () => {
      try {
        setIsBiometricLoading(true);

        const biometricPassed = await loginWithBiometrics();
        if (!biometricPassed) {
          Alert.alert('Authentication Failed', 'Please try again or login with your password.');
          return;
        }

        const result = await refreshTokenWithDevice();
        //console.log('refreshTokenWithDevice result:', JSON.stringify(result));

        if (!result || !result.success) {
          // Disable biometric — device no longer trusted
          await disableBiometricLogin();
          const reason = result?.reason;
          //console.log('Failure reason:', reason);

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

    const runPermissionFlow = async (userToken: string) => {
      try {
        const isSupported = await checkBiometricSupport();

        // Step 1: Notification permission
        const pushToken = await registerForPushNotificationsAsync();

        // Step 2: Location permission
        const location = await requestLocationPermission();

        // Step 3: Save permissions (don't let this block biometric step)
        try {
          await setPermissions(pushToken ?? '', location);
        } catch {
          // Silent fail — don't block biometric setup
        }

        // Step 4: Offer biometric setup — wrapped in Promise to make Alert awaitable
        if (isSupported) {
          const isEnabled = await isBiometricLoginEnabled();
          if (!isEnabled || sessionExpired) {
            const type = await getBiometricType();
            const message = sessionExpired
              ? `Your previous session expired. Would you like to set up ${type} login again for faster access next time?`
              : `Login faster next time with ${type}. You won't need to enter your password every time.`;

            await new Promise<void>((resolve) => {
              Alert.alert(
                `Enable ${type}?`,
                message,
                [
                  {
                    text: 'Not Now',
                    style: 'cancel',
                    onPress: () => resolve(),
                  },
                  {
                    text: 'Enable',
                    onPress: async () => {
                      const currentUsername = useAuthStore.getState().user?.username ?? '';
                      const success = await enableBiometricLogin(userToken, currentUsername);
                      if (success) {
                        Alert.alert('Success!', `${type} login enabled.`);
                        setBiometricType(type);
                        setShowBiometricButton(true);
                        setUsePasswordLogin(false);
                        setSessionExpired(false);
                      } else {
                        Alert.alert('Failed', `Could not enable ${type} login. Try again in settings.`);
                      }
                      resolve();
                    },
                  },
                ]
              );
            });
          }
        }
      } catch (error) {
        // Silent fail
      }
    };

  // const offerBiometricSetup = async (userToken: string) => {
  //   try {
  //     const isSupported = await checkBiometricSupport();
      
  //     if (!isSupported) {
  //       return;
  //     }

  //     const isEnabled = await isBiometricLoginEnabled();

  //     if (!isEnabled || sessionExpired) {
  //       const type = await getBiometricType();

  //       const message = sessionExpired
  //         ? `Your previous session expired. Would you like to set up ${type} login again for faster access next time?`
  //         : `Login faster next time with ${type}. You won't need to enter your password every time.`;

  //       Alert.alert(
  //         `Enable ${type}?`,
  //         message,
  //         [
  //           {
  //             text: 'Not Now',
  //             style: 'cancel',
  //           },
  //           {
  //             text: 'Enable',
  //             onPress: async () => {
  //               //const success = await enableBiometricLogin(userToken);
  //               const currentUsername = useAuthStore.getState().user?.username ?? '';
  //               const success = await enableBiometricLogin(userToken, currentUsername);
                
  //               if (success) {
  //                 Alert.alert(
  //                   'Success!',
  //                   `${type} login enabled. You can now use ${type} to login quickly.`
  //                 );
                  
  //                 setBiometricType(type);
  //                 setShowBiometricButton(true);
  //                 setUsePasswordLogin(false);
  //                 setSessionExpired(false);
  //               } else {
  //                 Alert.alert(
  //                   'Failed',
  //                   `Could not enable ${type} login. You can try again later in settings.`
  //                 );
  //               }
  //             }
  //           }
  //         ]
  //       );
  //     }
  //   } catch (error) {
  //     //console.error('Error offering biometric setup:', error);
  //   }
  // };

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
      
      // if (currentToken) {
      //   setTimeout(() => {
      //     offerBiometricSetup(currentToken);
      //   }, 500);
      // }
      if (currentToken) {
      const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
        if (hasGranted !== 'true') {
          setTimeout(() => {
            runPermissionFlow(currentToken);
          }, 500);
        }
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
            placeholder="username"
            value={username}
            onChangeText={setUsername}
            error={errors.username}
            autoCapitalize="characters"
            iconName="person-outline"
          />
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            labelColor={labelColor}
            iconName="lock-closed-outline"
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
    marginTop: 10,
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
    color: '#5B667A',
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
