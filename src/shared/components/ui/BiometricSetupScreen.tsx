import React, { useState, useEffect } from 'react';
import { View,Text,TouchableOpacity,StyleSheet,Image,Alert,} from 'react-native';
import { checkBiometricSupport, getBiometricType } from '../../utils/biometricAuth';
import { useAuthStore } from '../../../apps/hris/store/authstores';

interface Props {
  onComplete: () => void;
  userToken: string; // The auth token after successful login
}

export default function BiometricSetupScreen({ onComplete, userToken }: Props) {
  const [biometricType, setBiometricType] = useState<string>('Biometric');
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const { enableBiometric } = useAuthStore();

  // Check if biometrics are supported when component mounts
  useEffect(() => {
    checkSupport();
  }, []);

  const checkSupport = async () => {
    const supported = await checkBiometricSupport();
    setIsSupported(supported);
    
    if (supported) {
      const type = await getBiometricType();
      setBiometricType(type);
    }
  };

  const handleEnableBiometric = async () => {
    const success = await enableBiometric(userToken);
    
    if (success) {
      Alert.alert(
        'Success!',
        `${biometricType} login enabled. You can now use ${biometricType} to login quickly.`,
        [{ text: 'OK', onPress: onComplete }]
      );
    } else {
      Alert.alert(
        'Failed',
        `Could not enable ${biometricType} login. Please try again later.`
      );
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  if (!isSupported) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image 
          source={require('../../assets/image/jb-small-logo.png')} 
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.icon}>
          {biometricType.includes('Face') ? '' : ''}
        </Text>

        <Text style={styles.title}>Enable {biometricType}?</Text>
        
        <Text style={styles.subtitle}>
          Login faster and more securely with {biometricType}. 
          You won't need to enter your password every time.
        </Text>

        <View style={styles.benefits}>
          <View style={styles.benefit}>
            <Text style={styles.checkmark}>✓</Text>
            <Text style={styles.benefitText}>Quick and secure access</Text>
          </View>
          <View style={styles.benefit}>
            <Text style={styles.checkmark}>✓</Text>
            <Text style={styles.benefitText}>No password needed</Text>
          </View>
          <View style={styles.benefit}>
            <Text style={styles.checkmark}>✓</Text>
            <Text style={styles.benefitText}>Your data stays on your device</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={handleEnableBiometric}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>
            Enable {biometricType}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={handleSkip}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryButtonText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 24,
  },
  icon: {
    fontSize: 80,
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
    paddingHorizontal: 20,
  },
  benefits: {
    width: '100%',
    paddingHorizontal: 20,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkmark: {
    fontSize: 24,
    color: '#34C759',
    marginRight: 12,
  },
  benefitText: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  buttons: {
    padding: 24,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  secondaryButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '600',
  },
});