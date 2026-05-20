import React from 'react';
import {View,Text,TouchableOpacity,ActivityIndicator,StyleSheet,ViewStyle,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/Colors';

type RightAction = {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  loading?: boolean;
  accessibilityLabel?: string;
};

type AppHeaderProps = {
  title: string;
  onBack?: () => void;
  rightActions?: RightAction[];
  style?: ViewStyle;
};

const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  onBack,
  rightActions = [],
  style,
}) => {
  return (
    <LinearGradient colors={Colors.gradientPrimary} style={[styles.header, style]}>
      <View style={styles.headerContent}>
        {/* Left: back button or spacer */}
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconPlaceholder} />
        )}

        {/* Centre: title */}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {/* Right: action buttons or spacer */}
        <View style={styles.rightArea}>
          {rightActions.length > 0 ? (
            rightActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                onPress={action.onPress}
                disabled={action.loading}
                style={styles.iconButton}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel}
              >
                {action.loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name={action.icon} size={22} color="#fff" />
                )}
              </TouchableOpacity>
            ))
          ) : (
            /* Keeps title centred when there's no right action */
            <View style={styles.iconPlaceholder} />
          )}
        </View>
      </View>
    </LinearGradient>
  );
};


const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginHorizontal: 8,
  },
  rightArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPlaceholder: {
    width: 36,
  },
});

export default AppHeader;
