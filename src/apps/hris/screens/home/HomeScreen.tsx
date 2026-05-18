import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Animated, Easing, Dimensions, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, Settings, Sparkles, LogOut, UserPlus, } from 'lucide-react-native';
import { Colors } from '../../../../shared/constants/Colors';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authstores';
import { useNotificationStore } from '../../store/notificationStore';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  // ── ANIMATION REFS ──
  const star1Opacity = useRef(new Animated.Value(0.2)).current;
  const star2Opacity = useRef(new Animated.Value(0.1)).current;
  const star3Opacity = useRef(new Animated.Value(0.3)).current;

  const floatAnim = useRef(new Animated.Value(0)).current;
  const shootAnim = useRef(new Animated.Value(0)).current;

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

    Animated.parallel([
      createTwinkle(star1Opacity, 2000),
      createTwinkle(star2Opacity, 3500),
      createTwinkle(star3Opacity, 2700),
      createFloat,
    ]).start();

    triggerShootingStar();
  }, []);

  useEffect(() => {
    if (!user?.userId) return;

    fetchUnreadCount(Number(user.userId));
    const intervalId = setInterval(() => {
      fetchUnreadCount(Number(user.userId));
    }, 30000);

    return () => clearInterval(intervalId);
  }, [user?.userId, fetchUnreadCount]);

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

  return (
    <View style={styles.root}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.bgBlue}>
        <View style={styles.decoContainer} pointerEvents="none">
          
          {/* Constant deco stars */}
          <View style={[styles.staticStar, { top: 180, left: 40, opacity: 0.1 }]} />
          
          {/* ANIMATED DECORATIONS */}
          <Animated.View style={[styles.staticStar, { top: 60, left: 80, opacity: star1Opacity }]} />
          <Animated.View style={[styles.staticStar, { top: 120, left: 280, opacity: star2Opacity, width: 3, height: 3 }]} />
          <Animated.View style={[styles.staticStar, { top: 40, left: 200, opacity: star3Opacity, width: 5, height: 5 }]} />
          
          {/* SHOOTING STAR - Intercepted transform and rotation */}
          <Animated.View 
            style={[
              styles.shootingStar, 
              { 
                opacity: shootOpacity,
                transform: [
                  { translateX: shootX }, 
                  { translateY: shootY }, 
                  { rotate: '-25deg' }
                ], 
              }
            ]} 
          />

          <View style={styles.moonPositioner}>
             <View style={styles.moonWrapper}>
                <View style={styles.moonMainShape} />
                <View style={styles.moonCutter} />
             </View>
          </View>
        </View>
      </LinearGradient>

      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          
          <View style={styles.header}>
            <Image source={require('../../../../shared/assets/image/logo.png')} style={styles.logoImage} />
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

          {/* GREETING - Animation Commented Out */}
          <Animated.View 
            style={[
              styles.greetContainer, 
              { transform: [{ translateY: floatAnim }] } 
            ]}
          >
            <View style={styles.greetLeft}>
              <View style={styles.greetBadge}>
                <Sparkles size={12} color="#FFF" />
                <Text style={styles.greetBadgeText}>Good Afternoon</Text>
              </View>
              <Text style={styles.greetName}>MUHAMMAD{"\n"}SYAKIR</Text>
            </View>
            <View style={styles.avatarRing}>
              <View style={styles.avatarCircle}><Text style={styles.avatarText}>MSH</Text></View>
            </View>
          </Animated.View>

          <View style={styles.whiteCardLayer}>
            <Text style={styles.sectionTitle}>Top Favourites</Text>
            <View style={styles.favEmptyState}>
              <TouchableOpacity style={styles.addFavCircle}>
                 <UserPlus size={28} color="#2b78c5" />
                 <View style={styles.plusBadge}><Text style={styles.plusText}>+</Text></View>
              </TouchableOpacity>
              <Text style={styles.emptyText}>You don't have any Favourites yet.</Text>
            </View>

            <Text style={styles.sectionTitle}>Announcements</Text>
            {/* ANNOUNCEMENTS SECTION COMMENTED OUT FOR STABILITY */}
            <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
               <Text style={{ color: '#94a3b8' }}>Announcements space preserved</Text>
            </View>
            
            {/* <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.annScroll}>
               <View style={styles.announcementCard}>
                  <Image source={require('../../../../shared/assets/image/announcement_placeholder.png')} style={styles.annImg} />
                  <View style={styles.annBadge}><Text style={styles.annBadgeText}>ANNOUNCEMENTS</Text></View>
                  <Text style={styles.annContent} numberOfLines={4}>
                    We would like to inform all employees that a new company policy...
                  </Text>
               </View>
            </ScrollView> 
            */}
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
  
  // ✅ New style for Shooting Star streak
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
  greetName: { color: '#FFF', fontSize: 38, fontWeight: '900', lineHeight: 42 },
  avatarRing: { width: 74, height: 74, borderRadius: 37, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  avatarCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  whiteCardLayer: { backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25, marginTop: 30, minHeight: 800 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1e293b', marginBottom: 20 },
  favEmptyState: { alignItems: 'center', paddingVertical: 40 },
  addFavCircle: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center' },
  plusBadge: { position: 'absolute', top: 5, right: 5, backgroundColor: '#3b82f6', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFF' },
  plusText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  emptyText: { color: '#94a3b8', marginTop: 15, fontSize: 14 },
});
