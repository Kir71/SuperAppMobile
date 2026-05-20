import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const RING_DOTS = 18;
const RING_RADIUS = 64;
const DOT_SIZE = 6;

export default function AnimatedSplashScreen() {
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const ringRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(350),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.loop(
      Animated.timing(ringRotate, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    return () => {
      ringRotate.stopAnimation();
    };
  }, [logoOpacity, logoScale, ringRotate, titleOpacity]);

  const ringSpin = ringRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#1D3461', '#2563EB']} style={styles.bg}>
        <View style={styles.center}>
          <Animated.View
            style={[
              styles.logoWrap,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Animated.View style={[styles.dotRing, { transform: [{ rotate: ringSpin }] }]}>
              {Array.from({ length: RING_DOTS }).map((_, index) => {
                const angle = (2 * Math.PI * index) / RING_DOTS;
                const x = RING_RADIUS + RING_RADIUS * Math.cos(angle) - DOT_SIZE / 2;
                const y = RING_RADIUS + RING_RADIUS * Math.sin(angle) - DOT_SIZE / 2;
                const alpha = 0.25 + (index / RING_DOTS) * 0.75;
                return (
                  <View
                    key={`ring-dot-${index}`}
                    style={[
                      styles.ringDot,
                      {
                        left: x,
                        top: y,
                        opacity: alpha,
                      },
                    ]}
                  />
                );
              })}
            </Animated.View>

            <Image source={require('../../assets/image/jb-small-logo.png')} style={styles.logo} />
          </Animated.View>

          <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>SuperApp</Animated.Text>
          <Text style={styles.subtitle}>Loading your workspace</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bg: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoWrap: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  dotRing: {
    position: 'absolute',
    width: RING_RADIUS * 2 + DOT_SIZE,
    height: RING_RADIUS * 2 + DOT_SIZE,
  },
  ringDot: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: '#ffffff',
  },
  logo: {
    width: 74,
    height: 74,
    resizeMode: 'contain',
  },
  title: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  subtitle: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.86)',
    fontSize: 14,
    fontWeight: '500',
  },
});
