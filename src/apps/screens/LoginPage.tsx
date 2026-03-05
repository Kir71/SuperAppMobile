import React, { useState , useEffect, useRef} from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform,ScrollView, Image,TouchableOpacity,ImageBackground,Dimensions, Animated,Linking,Alert, Keyboard} from 'react-native';
import LoginForm from '../screens/logincomponents/LoginForm';
//import BranchLocatorScreen from '../screens/branchLocator';
//import { Colors } from '@shared/components/layout/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../shared/navigation/StackNavigator';
import { checkBiometricSupport, isBiometricLoginEnabled, getBiometricType } from '../../shared/utils/biometricAuth';

const { height, width } = Dimensions.get('window');
const isTablet = width >= 768;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LoginScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [sidebarAnim] = useState(() => new Animated.Value(isTablet ? -width * 0.35 : -width * 0.6));
  const [helpCenterExpanded, setHelpCenterExpanded] = useState(false);

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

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
      
      if (!isSupported) {
        return;
      }
      // Check if user has enabled biometric login before
      // This reads from SecureStore to see if they set it up
      const isEnabled = await isBiometricLoginEnabled();
      
      if (isEnabled) {
        // Get the friendly name for display (Face ID, Touch ID, Fingerprint)
        const type = await getBiometricType();
        setBiometricType(type);
        setBiometricAvailable(true);
      }
    } catch (error) {
      //console.error('Error checking biometric availability:', error);
    }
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
    const phoneNumber = '+60123456789';
    const url = Platform.OS === 'ios' ? `telprompt:${phoneNumber}` : `tel:${phoneNumber}`;

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calls not supported');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open phone dialer');
    }
  };

  const handleEmail = async () => {
    const email = 'support@juruwilai.com';
    const mailtoUrl = `mailto:${email}?subject=Help Request`;
    try {
      const supported = await Linking.canOpenURL(mailtoUrl);
      if (supported) {
        await Linking.openURL(mailtoUrl);
      } else {
        Alert.alert('Error', 'No email app found');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open email app');
    }
  };

  const goToBranchLocator = () => {
    navigation.navigate('BranchLocator');  // Navigate to branch locator screen
    toggleSidebar();  
  };
  
  return (
    <ImageBackground
      source={require('../../shared/assets/image/sso-login-bg.jpg')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.mainContainer}>
        
        <View style={styles.topSection}>
          <TouchableOpacity style={styles.menuIcon} onPress={toggleSidebar}>
            <Ionicons name="menu" size={28} color="white" />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Image
              source={require('../../shared/assets/image/jb-small-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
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
              <Text style={[styles.title,isTablet && { fontSize: 30 }]}>Let's Get You Started -</Text>
              <Text style={[styles.title,isTablet && { fontSize: 30 }]}>Sign In Here</Text>
              
              <View style={styles.formWrapper}>
                <LoginForm />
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
    height: height * 0.45,
    width: '100%',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  menuIcon: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 8,
    borderRadius: 8,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
  },
  logo: {
    width: isTablet ? 160 : 120,
    height: isTablet ? 160 : 120,
    borderRadius: 15,
  },
  bottomSection: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    borderTopRightRadius: 40,
    borderTopLeftRadius: 40,
  },
  formContent: {
    padding: 24,
    paddingTop: 32,
    paddingBottom: 14,
  },
  formWrapper: {
    marginTop: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 32,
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