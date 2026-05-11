import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../components/layout/colors';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
}

export default function Button({
  title,
  onPress,
  loading = false,
  variant = 'primary',
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={styles.touchable}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={variant === 'outline' ? ['#FFFFFF', '#FFFFFF'] : (Colors.gradientPrimary as [string, string])}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.button,
          variant === 'secondary' && styles.buttonSecondary,
          variant === 'outline' && styles.buttonOutline,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'outline' ? Colors.primary : Colors.white} />
        ) : (
          <Text style={[
            styles.buttonText,
            variant === 'outline' && styles.buttonTextOutline
          ]}>
            {title}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 16,
  },
  button: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: {
    backgroundColor: Colors.primary,
  },
  buttonOutline: {
    borderWidth: 1.5,
    borderColor: '#D5DCE7',
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  buttonTextOutline: {
    color: Colors.primary,
  },
});
