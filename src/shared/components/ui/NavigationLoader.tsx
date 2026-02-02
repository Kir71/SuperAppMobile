import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Text, Image, StatusBar, SafeAreaView } from 'react-native';

const { width, height } = Dimensions.get('window');

interface NavigationLoaderProps {
  visible: boolean;
}

const NavigationLoader: React.FC<NavigationLoaderProps> = ({ visible }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const orbit1Anim = useRef(new Animated.Value(0)).current;
  const orbit2Anim = useRef(new Animated.Value(0)).current;
  const orbit3Anim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();

      // Logo pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Three orbits with different speeds
      Animated.loop(
        Animated.timing(orbit1Anim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();

      Animated.loop(
        Animated.timing(orbit2Anim, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: true,
        })
      ).start();

      Animated.loop(
        Animated.timing(orbit3Anim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const orbit1Rotation = orbit1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const orbit2Rotation = orbit2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['120deg', '480deg'],
  });

  const orbit3Rotation = orbit3Anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['240deg', '600deg'],
  });

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: fadeAnim,
        },
      ]}
      pointerEvents="auto"
    >
      <StatusBar backgroundColor="rgba(243, 244, 246, 0.95)" barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Logo Container */}
          <View style={styles.logoContainer}>
            {/* Logo with Pulse */}
            <Animated.View
              style={[
                styles.logoCircle,
                {
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            >
              <Image
                source={require('../../../../assets/jb-small-logo-resize.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </Animated.View>

            {/* Orbit 1 - Blue Dot */}
            <Animated.View
              style={[
                styles.orbitContainer,
                {
                  transform: [{ rotate: orbit1Rotation }],
                },
              ]}
            >
              <View style={[styles.dot, styles.dot1]} />
            </Animated.View>

            {/* Orbit 2 - Light Blue Dot */}
            <Animated.View
              style={[
                styles.orbitContainer,
                {
                  transform: [{ rotate: orbit2Rotation }],
                },
              ]}
            >
              <View style={[styles.dot, styles.dot2]} />
            </Animated.View>

            {/* Orbit 3 - White Dot */}
            <Animated.View
              style={[
                styles.orbitContainer,
                {
                  transform: [{ rotate: orbit3Rotation }],
                },
              ]}
            >
              <View style={[styles.dot, styles.dot3]} />
            </Animated.View>

            {/* Orbit Path */}
            <View style={styles.orbitPath} />
          </View>

          {/* Loading Text */}
          <Text style={styles.loadingText}>Loading...</Text>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(243, 244, 246, 0.95)',
    zIndex: 99999,
    elevation: 99999,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1E3A8A',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 2,
  },
  logoImage: {
    width: 70,
    height: 70,
  },
  logoText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 3,
  },
  orbitContainer: {
    position: 'absolute',
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  dot: {
    position: 'absolute',
    top: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  dot1: {
    backgroundColor: '#1E3A8A',
  },
  dot2: {
    backgroundColor: '#3B82F6',
  },
  dot3: {
    backgroundColor: '#FFFFFF',
  },
  orbitPath: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: 'rgba(30, 58, 138, 0.15)',
    borderStyle: 'dashed',
  },
  loadingText: {
    marginTop: 35,
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    letterSpacing: 1.5,
  },
});

export default NavigationLoader;