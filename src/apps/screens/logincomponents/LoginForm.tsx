import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Input from '../../../shared/components/ui/loginInput';
import Button from '../../../shared/components/ui/loginButton';
import { useAuthStore } from '../../hris/store/authstores';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../shared/navigation/StackNavigator';

type LoginNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;
type Props = {
  labelColor?: string; 
};
// REMOVED duplicate export default - keeping only one at the end
function LoginForm({ labelColor = '#ffffffff' }: Props) {
  const navigation = useNavigation<LoginNavigationProp>();
  
  // Local state for form inputs
  const [username, setUsername] = useState('MSH');
  const [password, setPassword] = useState('1234Pass@');
  const [errors, setErrors] = useState({ username: '', password: '' });

  // Get login function and loading state from Zustand store
  const { login, isLoading } = useAuthStore();

  const validateForm = () => {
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
    //console.log('🔵 Login button pressed');
    
    // Reset errors
    setErrors({ username: '', password: '' });

    // Validate
    if (!validateForm()) {
      console.log('❌ Validation failed');
      return;
    }

    //console.log('✅ Validation passed, calling login...');

    // Call Zustand login action
    const result = await login(username, password);

    if (result.success) {
      //console.log('🎉 Login successful!');
      
      // Debug: Check store state
      const state = useAuthStore.getState();
      // console.log('📊 Current Store State:', {
      //   hasToken: !!state.token,
      //   hasUser: !!state.user,
      //   username: state.user?.username,
      //   userId: state.user?.userId,
      //   isAuthenticated: state.isAuthenticated
      // });
      
      Alert.alert('Success', 'Login successful!');
      
      // Navigate to main screen
      //router.replace('/HomeScreen'); // Change to your main route
      //navigation.navigate('Home');
      navigation.replace('MainTabs');
    } else {
      console.log('❌ Login failed:', result.error);
      Alert.alert('Error', result.error || 'Login failed. Please try again.');
    }
  };

  return (
    <View style={styles.form}>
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
});
export default LoginForm;