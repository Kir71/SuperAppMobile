import React, { useState } from 'react';
import { TextInput, StyleSheet, View, Text ,TouchableOpacity} from 'react-native';
import { Colors } from '../../components/layout/colors';
import { Ionicons } from '@expo/vector-icons';


interface InputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  label?: string;
  labelColor?: string; 
  error?: string;
  autoCapitalize?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  iconName?: keyof typeof Ionicons.glyphMap;
}

export default function Input({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  label,
  error,
  labelColor,
  keyboardType = 'default', 
  iconName,
}: InputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: labelColor || '#ffffffff' }]}>
        {label}
      </Text>

      <View style={[styles.inputContainer, isFocused && styles.inputContainerFocused, error && styles.inputContainerError]}>
        {iconName ? (
          <Ionicons
            name={iconName}
            size={24}
            color={isFocused ? '#2563EB' : '#94A3B8'}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          placeholderTextColor={Colors.textSecondary}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {secureTextEntry && (
          <TouchableOpacity
            style={styles.eyeIcon}
            onPress={togglePasswordVisibility}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-outline' : 'eye-off-outline'}
              size={24}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  inputContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF2F6',
    borderWidth: 1,
    borderColor: '#D8DEE8',
    borderRadius: 18,
    minHeight: 64,
    paddingHorizontal: 16,
  },
  inputContainerFocused: {
    borderColor: '#2563EB',
    backgroundColor: '#FFFFFF',
  },
  inputContainerError: {
    borderColor: Colors.error,
  },
  leftIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 12,
  },
   eyeIcon: {
    marginLeft: 10,
  },
  errorText: {
    color: Colors.error,
    fontSize: 12,
    marginTop: 4,
  },
});
