import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import Input from '../../../shared/components/ui/loginInput';
import Button from '../../../shared/components/ui/loginButton';
import { useAuthStore } from '../../hris/store/authstores';

type Props = {
  labelColor?: string; 
};

function LoginForm({ labelColor = '#ffffffff' }: Props) {
  // Local state for form inputs
  const [username, setUsername] = useState('MSH');
  const [password, setPassword] = useState('1234pass');
  const [errors, setErrors] = useState({ username: '', password: '' });
  const { login, isLoading } = useAuthStore();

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
    // Reset errors
    setErrors({ username: '', password: '' });

    // Validate form
    if (!validateForm()) {
      return;
    }

    // Call Zustand login action
    const result = await login(username, password);

    if (result.success) {
      // Navigation is handled automatically by StackNavigator
      // when isAuthenticated becomes true
      Alert.alert('Success', 'Login successful!');
    } else {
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
        onChangeText={(text) => setUsername(text.toUpperCase())}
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