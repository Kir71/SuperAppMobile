import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Animated, Easing, Dimensions, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, Settings, Sparkles, LogOut, UserPlus } from 'lucide-react-native';
import { Colors } from '../../constants/Colors';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../../../apps/hris/store/authstores';
import { useNotificationStore } from '../../../apps/hris/store/notificationStore';
import { useProfileStore } from '../../../apps/hris/store/profileStores';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { getTopServices, navigateToService, recordServiceClick, type ServiceItem } from '../servicesRegistry';
import AnnouncementsCarousel from '../../components/ui/AnnouncementsCarousel';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  const { employee, fetchProfile } = useProfileStore();
  const [topServices, setTopServices] = useState<ServiceItem[]>([]);
  const [heroPeriod, setHeroPeriod] = useState<'morning' | 'evening'>('evening');
  // ── ANIMATION REFS ──
  const star1Opacity = useRef(new Animated.Value(0.2)).current;
  const star2Opacity = useRef(new Animated.Value(0.1)).current;
  const star3Opacity = useRef(new Animated.Value(0.3)).current;

  const floatAnim = useRef(new Animated.Value(0)).current;
  const shootAnim = useRef(new Animated.Value(0)).current;
  const cloudAnim1 = useRef(new Animated.Value(-160)).current;
  const cloudAnim2 = useRef(new Animated.Value(width)).current;
  const birdAnim = useRef(new Animated.Value(-80)).current;
  const birdBobAnim = useRef(new Animated.Value(0)).current;
  const birdFlapAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const hour = new Date().getHours();
    setHeroPeriod(hour >= 5 && hour < 17 ? 'morning' : 'evening');
  }, []);

  useEffect(() => {
    const createTwinkle = (anim: Animated.Value, duration: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0.2, duration, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      );
    };

    const createFloat = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -10, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    const triggerShootingStar = () => {
      shootAnim.setValue(0);
      Animated.timing(shootAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        setTimeout(triggerShootingStar, Math.random() * 6000 + 4000);
      });
    };

    const animateClouds = () => {
      cloudAnim1.setValue(-160);
      cloudAnim2.setValue(width);
      birdAnim.setValue(-80);
      birdBobAnim.setValue(0);
      birdFlapAnim.setValue(0);
      Animated.loop(
        Animated.timing(cloudAnim1, {
          toValue: width + 80,
          duration: 26000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      Animated.loop(
        Animated.timing(cloudAnim2, {
          toValue: -200,
          duration: 32000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      Animated.loop(
        Animated.timing(birdAnim, {
          toValue: width + 120,
          duration: 17000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      Animated.loop(
        Animated.timing(birdBobAnim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        })
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(birdFlapAnim, {
            toValue: 1,
            duration: 220,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(birdFlapAnim, {
            toValue: 0,
            duration: 220,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(120),
        ])
      ).start();
    };

    createFloat.start();

    if (heroPeriod === 'morning') {
      animateClouds();
      return;
    }

    Animated.parallel([
      createTwinkle(star1Opacity, 2000),
      createTwinkle(star2Opacity, 3500),
      createTwinkle(star3Opacity, 2700),
    ]).start();
    triggerShootingStar();
  }, [
    heroPeriod,
    birdAnim,
    birdBobAnim,
    birdFlapAnim,
    cloudAnim1,
    cloudAnim2,
    floatAnim,
    shootAnim,
    star1Opacity,
    star2Opacity,
    star3Opacity,
  ]);

  useEffect(() => {
    if (!user?.userId) return;

    fetchUnreadCount(Number(user.userId));
    const intervalId = setInterval(() => {
      fetchUnreadCount(Number(user.userId));
    }, 30000);

    return () => clearInterval(intervalId);
  }, [user?.userId, fetchUnreadCount]);

  useEffect(() => {
    if (!employee) {
      fetchProfile();
    }
  }, [employee, fetchProfile]);

  useFocusEffect(
    React.useCallback(() => {
      const loadTopServices = async () => {
        const top = await getTopServices(4);
        setTopServices(top);
      };
      loadTopServices();
    }, [])
  );

  // Move interpolations inside the render block but before the return
  const shootX = shootAnim.interpolate({ 
    inputRange: [0, 1], 
    outputRange: [width, -width * 0.5] 
  });
  
  const shootY = shootAnim.interpolate({ 
    inputRange: [0, 1], 
    outputRange: [0, width * 0.8] 
  });
  
  const shootOpacity = shootAnim.interpolate({ 
    inputRange: [0, 0.1, 0.8, 1], 
    outputRange: [0, 1, 1, 0] 
  });
  const birdY = birdBobAnim.interpolate({
    inputRange: [0, 0.33, 0.66, 1],
    outputRange: [0, -6, 2, 0],
  });
  const leftWingRotate = birdFlapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-24deg', '-6deg'],
  });
  const rightWingRotate = birdFlapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['24deg', '6deg'],
  });
  const birdScale = birdFlapAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.92],
  });

  const handleLogoutPress = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleFavouritePress = async (item: ServiceItem) => {
    await recordServiceClick(item.label);
    navigateToService(navigation, item.label);
  };

  const firstName = employee?.basicInfo?.first_name?.trim() || user?.username || 'User';
  const lastName = employee?.basicInfo?.last_name?.trim() || '';
  const employeeNo = employee?.basicInfo?.employee_no?.trim() || '';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  const avatarLabel = employeeNo || (initials || 'U');
  const greetingLabel = heroPeriod === 'morning' ? 'Good Morning' : 'Good Evening';
  const heroGradient: readonly [string, string, ...string[]] =
    heroPeriod === 'morning' ? ['#f59e0b', '#fbbf24', '#fde68a'] : Colors.gradientPrimary;

  return (
  <View style={styles.root}>
    <LinearGradient colors={heroGradient} style={styles.bgBlue}>
      <View style={styles.decoContainer} pointerEvents="none">
        {heroPeriod === 'morning' ? (
          <>
            <View style={styles.sunGlow} />
            <View style={styles.sunCore} />
            <Animated.View style={[styles.cloud, styles.cloudLarge, { transform: [{ translateX: cloudAnim1 }] }]} />
            <Animated.View style={[styles.cloud, styles.cloudSmall, { transform: [{ translateX: cloudAnim2 }] }]} />
            <Animated.View style={[styles.birdRow, { transform: [{ translateX: birdAnim }, { translateY: birdY }] }]}>
              {[0, 1, 2].map((bird) => (
                <Animated.View
                  key={bird}
                  style={[
                    styles.bird,
                    {
                      opacity: 1 - bird * 0.2,
                      transform: [{ translateY: bird * 2 }, { scale: birdScale }],
                    },
                  ]}
                >
                  <Animated.View style={[styles.wing, styles.leftWing, { transform: [{ rotate: leftWingRotate }] }]} />
                  <Animated.View style={[styles.wing, styles.rightWing, { transform: [{ rotate: rightWingRotate }] }]} />
                </Animated.View>
              ))}
            </Animated.View>
          </>
        ) : (
          <>
            <View style={[styles.staticStar, { top: 180, left: 40, opacity: 0.1 }]} />
            <Animated.View style={[styles.staticStar, { top: 60, left: 80, opacity: star1Opacity }]} />
            <Animated.View style={[styles.staticStar, { top: 120, left: 280, opacity: star2Opacity, width: 3, height: 3 }]} />
            <Animated.View style={[styles.staticStar, { top: 40, left: 200, opacity: star3Opacity, width: 5, height: 5 }]} />
            <Animated.View
              style={[
                styles.shootingStar,
                {
                  opacity: shootOpacity,
                  transform: [{ translateX: shootX }, { translateY: shootY }, { rotate: '-25deg' }],
                },
              ]}
            />
            <View style={styles.moonPositioner}>
              <View style={styles.moonWrapper}>
                <View style={styles.moonMainShape} />
                <View style={styles.moonCutter} />
              </View>
            </View>
          </>
        )}
      </View>
    </LinearGradient>

    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.header}>
          <Image source={require('../../assets/image/logo.png')} style={styles.logoImage} />
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
              <Bell size={20} color="#000" />
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Settings')}>
              <Settings size={20} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogoutPress}>
              <LogOut size={20} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        <Animated.View style={[styles.greetContainer, { transform: [{ translateY: floatAnim }] }]}>
          <View style={styles.greetLeft}>
            <View style={styles.greetBadge}>
              <Sparkles size={12} color="#FFF" />
              <Text style={styles.greetBadgeText}>{greetingLabel}</Text>
            </View>
            <Text style={styles.greetName}>
              {firstName}
              {lastName ? '' : ''} {lastName}
            </Text>
          </View>
          <View style={styles.avatarRing}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{avatarLabel}</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.whiteCardLayer}>
          <Text style={styles.sectionTitle}>Top Favourites</Text>
          {topServices.length === 0 ? (
            <View style={styles.favEmptyState}>
              <TouchableOpacity style={styles.addFavCircle}>
                <UserPlus size={25} color="#2b78c5" />
                <View style={styles.plusBadge}>
                  <Text style={styles.plusText}>+</Text>
                </View>
              </TouchableOpacity>
              <Text style={styles.emptyText}>Tap services to build your favourites.</Text>
            </View>
          ) : (
            <View style={styles.favouritesGrid}>
              {topServices.map((item) => (
                <TouchableOpacity
                  key={item.label}
                  style={styles.favouriteCard}
                  activeOpacity={0.85}
                  onPress={() => handleFavouritePress(item)}
                >
                  <Image source={item.image} style={styles.favouriteImage} />
                  <Text style={styles.favouriteLabel} numberOfLines={2}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.sectionTitle}>Announcements</Text>
          <AnnouncementsCarousel />
        </View>
      </ScrollView>
    </SafeAreaView>
  </View>
);

}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF' },
  bgBlue: { position: 'absolute', top: 0, left: 0, right: 0, height: 360 },
  decoContainer: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' }, // Crucial for shooting star bounds
  staticStar: { position: 'absolute', width: 4, height: 4, backgroundColor: '#FFF', borderRadius: 10 },
  
  shootingStar: { 
    position: 'absolute', 
    width: 60, 
    height: 1.5, 
    backgroundColor: '#FFF', 
    borderRadius: 100, // Create the streak look
    top: 50, // Starting Y-offset
    shadowColor: '#FFF',
    shadowOpacity: 1,
    shadowRadius: 5,
    elevation: 3, // Tiny android glow
  },

  moonPositioner: { position: 'absolute', top: 60, right: 50, width: 50, height: 50 },
  moonWrapper: { width: '100%', height: '100%', overflow: 'hidden' },
  moonMainShape: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFDE7' },
  moonCutter: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1D3461', position: 'absolute', left: 10, top: -5 },
  sunCore: {
    position: 'absolute',
    top: 84,
    right: 52,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fef08a',
    shadowColor: '#fde68a',
    shadowOpacity: 0.8,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  sunGlow: {
    position: 'absolute',
    top: 32,
    right: 40,
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(253, 224, 71, 0.35)', // soft yellow halo
  },
  cloud: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 22,
  },
  cloudLarge: {
    top: 86,
    width: 120,
    height: 34,
  },
  cloudSmall: {
    top: 136,
    width: 90,
    height: 26,
  },
  birdRow: {
    position: 'absolute',
    top: 128,
    left: 0,
    flexDirection: 'row',
    gap: 10,
  },
  bird: {
    width: 22,
    height: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  wing: {
    width: 11,
    height: 7,
    borderTopWidth: 1.8,
    borderColor: 'rgba(30,41,59,0.78)',
  },
  leftWing: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 2,
    marginRight: -1,
  },
  rightWing: {
    borderTopLeftRadius: 2,
    borderTopRightRadius: 12,
    marginLeft: -1,
  },
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 0 : 10 },
  logoImage: { width: 150, height: 45, resizeMode: 'contain' },
  headerActions: { flexDirection: 'row', gap: 10 },
  iconBtn: { width: 42, height: 42, backgroundColor: '#FFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  unreadBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    borderWidth: 1.5,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  unreadBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 10,
  },
  greetContainer: { flexDirection: 'row', paddingHorizontal: 25, marginTop: 40, alignItems: 'center' },
  greetLeft: { flex: 1 },
  greetBadge: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 15, alignItems: 'center', gap: 6 },
  greetBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  greetName: { color: '#FFF', fontSize: 30, fontWeight: '700', lineHeight: 42 },
  avatarRing: { 
    width: 74, 
    height: 74, 
    borderRadius: 37, 
    borderWidth: 2, 
    borderColor: 'rgba(255, 255, 255, 0.31)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  avatarCircle: { 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    backgroundColor: 'rgba(255, 255, 255, 0.3)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  avatarText: { 
    color: '#FFF', 
    fontWeight: '900', 
    fontSize: 17 
  },
  whiteCardLayer: { backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25, marginTop: 30, minHeight: 800 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1e293b', marginBottom: 20 },
  favEmptyState: { alignItems: 'center', paddingVertical: 40 },
  addFavCircle: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center' },
  plusBadge: { 
    position: 'absolute', 
    top: 5, 
    right: 5, 
    backgroundColor: '#3b82f6', 
    width: 20, 
    height: 20, 
    borderRadius: 11, 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderWidth: 2, 
    borderColor: '#FFF' 
  },
  plusText: { color: '#FFF', fontWeight: 'bold', fontSize: 10 },
  emptyText: { color: '#94a3b8', marginTop: 15, fontSize: 14 },
  favouritesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  favouriteCard: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  favouriteImage: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginBottom: 7,
    borderRadius: 12,
  },
  favouriteLabel: {
    color: '#0f172a',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 15,
    width: 64,
  },
});
