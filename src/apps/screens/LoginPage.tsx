import React, { useState , useEffect, useRef} from 'react';
import { View, Text, StyleSheet, Image,TouchableOpacity,ImageBackground,Dimensions, Animated,Linking,Alert, Keyboard, PanResponder, Modal, StatusBar, SafeAreaView} from 'react-native';
import LoginForm from '../screens/logincomponents/LoginForm';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../shared/navigation/StackNavigator';
import { checkBiometricSupport, isBiometricLoginEnabled, getBiometricType } from '../../shared/utils/biometricAuth';
import prompt from 'react-native-prompt-android';
import DebugPanel from '../../shared/components/ui/DebugPanel';

const { height, width } = Dimensions.get('window');
const isTablet = width >= 768;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LoginScreen() {
  const navigation = useNavigation<NavigationProp>();
  const glowAnim = useRef(new Animated.Value(14)).current;
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [sidebarAnim] = useState(() => new Animated.Value(isTablet ? -width * 0.35 : -width * 0.6));
  const [helpCenterExpanded, setHelpCenterExpanded] = useState(false);

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const [tapCount, setTapCount] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [debugVisible, setDebugVisible] = useState(false);
  const [gestureModalVisible, setGestureModalVisible] = useState(false);
  const [typedHeroTitle, setTypedHeroTitle] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const gesturePoints = useRef<{ x: number; y: number }[]>([]);
  const SECRET_PIN = '2805';

  const handleSecretTap = () => {
    const currentTime = Date.now();
    const newCount = currentTime - lastTapTime > 2000 ? 1 : tapCount + 1;
    setLastTapTime(currentTime);
    setTapCount(newCount);

    if (newCount >= 7) {
      setTapCount(0);
      setGestureModalVisible(true);
    }
  };

  const detectSShape = (points: { x: number; y: number }[]): boolean => {
    if (points.length < 15) return false;

    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const width = maxX - minX;
    const height = maxY - minY;

    if (width < 30 || height < 60) return false;

    const third = Math.floor(points.length / 3);
    const top = points.slice(0, third);
    const mid = points.slice(third, third * 2);
    const bot = points.slice(third * 2);

    const topAvgX = top.reduce((s, p) => s + p.x, 0) / top.length;
    const midAvgX = mid.reduce((s, p) => s + p.x, 0) / mid.length;
    const botAvgX = bot.reduce((s, p) => s + p.x, 0) / bot.length;

    const sCurveForward = topAvgX > midAvgX && botAvgX > midAvgX;
    const sCurveBackward = topAvgX < midAvgX && botAvgX < midAvgX;

    return sCurveForward || sCurveBackward;
  };

  const gesturePanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        gesturePoints.current = [{
          x: e.nativeEvent.locationX,
          y: e.nativeEvent.locationY,
        }];
      },
      onPanResponderMove: (e) => {
        gesturePoints.current.push({
          x: e.nativeEvent.locationX,
          y: e.nativeEvent.locationY,
        });
      },
      onPanResponderRelease: () => {
        const isS = detectSShape(gesturePoints.current);
        gesturePoints.current = [];

        if (isS) {
          setGestureModalVisible(false);
          showPinDialog();
        } else {
          Alert.alert('Try Again', 'Draw the letter S clearly');
        }
      },
    })
  ).current;

  const showPinDialog = () => {
    prompt(
      '🔐 Developer Access',
      'Enter code',
      (pin: string) => {
        if (pin === SECRET_PIN) {
          setDebugVisible(true);
        } else {
          Alert.alert('Access Denied', 'Wrong code');
        }
      },
      { type: 'secure-text', cancelable: true }
    );
  };

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 30,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 14,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    const fullText = 'Welcome Back';
    let index = 0;

    const typingInterval = setInterval(() => {
      index += 1;
      setTypedHeroTitle(fullText.slice(0, index));
      if (index >= fullText.length) {
        clearInterval(typingInterval);
      }
    }, 90);

    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);

    return () => {
      clearInterval(typingInterval);
      clearInterval(cursorInterval);
    };
  }, []);

  useEffect(() => {
    checkBiometricAvailability();
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const isSupported = await checkBiometricSupport();
      if (!isSupported) return;
      const isEnabled = await isBiometricLoginEnabled();
      if (isEnabled) {
        const type = await getBiometricType();
        setBiometricType(type);
        setBiometricAvailable(true);
      }
    } catch (error) {}
  };

  const toggleSidebar = () => {
    if (sidebarVisible) {
      Animated.timing(sidebarAnim, {
        toValue: -width * 0.6,
        duration: 300,
        useNativeDriver: false,
      }).start(() => setSidebarVisible(false));
    } else {
      setSidebarVisible(true);
      Animated.timing(sidebarAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const toggleHelpCenter = () => {
    setHelpCenterExpanded(!helpCenterExpanded);
  };

  const handleCall = async () => {
    const phone = '+60123456789';
    if (!phone || phone.trim() === '') {
      Alert.alert('Error', 'No phone number available');
      return;
    }
    const phoneNumber = `tel:${phone.replace(/\s/g, '')}`;
    try {
      await Linking.openURL(phoneNumber);
    } catch (error) {
      Alert.alert('Error', 'Failed to open phone dialer');
    }
  };

  const handleEmail = async () => {
    const email = 'hello@xnsights.com';
    if (!email || email.trim() === '') {
      Alert.alert('Error', 'No email address available');
      return;
    }
    const mailtoUrl = `mailto:${email}?subject=Help Request`;
    try {
      await Linking.openURL(mailtoUrl);
    } catch (error) {
      Alert.alert('Error', 'Failed to open email app');
    }
  };

  const goToBranchLocator = () => {
    navigation.navigate('BranchLocator');
    toggleSidebar();
  };

  return (
    <ImageBackground
      source={require('../../shared/assets/image/shimmering-blue.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.mainContainer}>

        <View style={styles.topSection}>
          <TouchableOpacity style={styles.menuIcon} onPress={toggleSidebar}>
            <Ionicons name="menu" size={28} color="white" />
          </TouchableOpacity>

          <SafeAreaView style={styles.heroWrapper}>
            <TouchableOpacity
              style={styles.logoContainer}
              onPress={handleSecretTap}
              activeOpacity={1}
            >
              <Image
                source={require('../../shared/assets/image/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {/* ✅ Changed to Animated.Text with animated textShadowRadius */}
            <Animated.Text
              style={[
                styles.heroTitle,
                { textShadowRadius: glowAnim },
              ]}
            >
              {typedHeroTitle}
              {showCursor ? '|' : ' '}
            </Animated.Text>

            <Text style={styles.heroSubtitle}>Let's get you start</Text>
          </SafeAreaView>
        </View>

        <View
          style={[
            styles.bottomSection,
            keyboardHeight > 0 && {
              height: height - keyboardHeight,
              marginTop: -(height * 0.30),
            }
          ]}
        >
          <View style={isTablet ? styles.tabletFormContainer : null}>
            <View style={styles.formContent}>
              <Text style={[styles.title, isTablet && { fontSize: 30 }]}>Sign In</Text>
              <View style={styles.formWrapper}>
                <LoginForm labelColor="#444444" />
              </View>
            </View>
          </View>
        </View>

        {/* Sidebar */}
        <Animated.View style={[styles.sidebar, { left: sidebarAnim }]}>
          <Text style={styles.sidebarTitle}>Quick Menu</Text>

          <View>
            <TouchableOpacity
              style={styles.menuItemRow}
              onPress={toggleHelpCenter}
            >
              <Image
                source={require('../../shared/assets/image/quick-help.png')}
                style={styles.menuIconImage}
              />
              <Text style={styles.menuText}>Help Center</Text>
              <Ionicons
                name={helpCenterExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color="#000"
                style={styles.arrowIcon}
              />
            </TouchableOpacity>

            {helpCenterExpanded && (
              <View style={styles.dropdownContainer}>
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={handleCall}
                >
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color="#1E3A8A"
                    style={styles.dropdownIcon}
                  />
                  <Text style={styles.dropdownText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={handleEmail}
                >
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color="#1E3A8A"
                    style={styles.dropdownIcon}
                  />
                  <Text style={styles.dropdownText}>Email</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.menuItemRow}
            onPress={goToBranchLocator}
          >
            <Image
              source={require('../../shared/assets/image/branch-locator.png')}
              style={styles.menuIconImage}
            />
            <Text style={styles.menuText}>Branch Locator</Text>
          </TouchableOpacity>
        </Animated.View>

        {sidebarVisible && (
          <TouchableOpacity
            style={styles.overlay}
            onPress={toggleSidebar}
          />
        )}
      </View>

      <Modal
        visible={gestureModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setGestureModalVisible(false)}
      >
        <View style={styles.gestureOverlay}>
          <Text style={styles.gestureTitle}>Draw the letter</Text>
          <Text style={styles.gestureLetter}>S</Text>
          <Text style={styles.gestureSubtitle}>Draw it below with your finger</Text>

          <View
            style={styles.gestureCanvas}
            {...gesturePanResponder.panHandlers}
          />

          <TouchableOpacity
            style={styles.gestureCancelBtn}
            onPress={() => setGestureModalVisible(false)}
          >
            <Text style={styles.gestureCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <DebugPanel visible={debugVisible} onClose={() => setDebugVisible(false)} />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: 'transparent',
  },
  topSection: {
    height: height * 0.55,
    width: '100%',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gestureOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  gestureTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  gestureLetter: {
    color: '#1E3A8A',
    fontSize: 80,
    fontWeight: 'bold',
  },
  gestureSubtitle: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 20,
  },
  gestureCanvas: {
    width: 250,
    height: 300,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    borderStyle: 'dashed',
  },
  gestureCancelBtn: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
  },
  gestureCancelText: {
    color: '#fff',
    fontSize: 14,
  },
  menuIcon: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    padding: 8,
    borderRadius: 8,
  },
  heroWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    backgroundColor: 'rgba(28,84,141,0.76)',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: isTablet ? 220 : 170,
    height: isTablet ? 70 : 56,
  },
  heroTitle: {
    fontSize: isTablet ? 38 : 34,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(255,255,255,0.85)',
    textShadowOffset: { width: 0, height: 0 },
    // ✅ removed textShadowRadius from here — now controlled by glowAnim
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: isTablet ? 20 : 16,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  bottomSection: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    borderTopRightRadius: 38,
    borderTopLeftRadius: 38,
    marginTop: -28,
    overflow: 'hidden',
  },
  formContent: {
    padding: 24,
    paddingTop: 22,
    paddingBottom: 10,
  },
  formWrapper: {
    marginTop: 0,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    lineHeight: 34,
    marginBottom: 10,
    textAlign: 'center',
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: isTablet ? width * 0.35 : width * 0.6,
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 20,
    zIndex: 20,
  },
  sidebarTitle: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#000',
  },
  tabletFormContainer: {
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  menuIconImage: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  menuText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
  },
  arrowIcon: {
    marginLeft: 'auto',
  },
  dropdownContainer: {
    marginLeft: 52,
    marginTop: -15,
    marginBottom: 15,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingVertical: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownIcon: {
    marginRight: 12,
  },
  dropdownText: {
    fontSize: 16,
    color: '#000',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 15,
  },
});
