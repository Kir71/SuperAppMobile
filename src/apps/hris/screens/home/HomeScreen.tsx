import React, { useEffect,useState, useRef } from 'react'; 
import { View, Text, StyleSheet, TouchableOpacity, ScrollView , Alert,Image,Modal,Animated,RefreshControl,Platform} from "react-native";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { Ionicons } from "@expo/vector-icons";
import { RootStackParamList } from '../../../../shared/navigation/StackNavigator';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';
import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';
import { usePermissionStore } from '../../store/permissionStore';
import AnnouncementsCarousel from '../../../../shared/components/ui/AnnouncementsCarousel';
import UpcomingEvents from '../../../../shared/components/ui/UpcomingEvents';
import RequestLeaveForm from '../../../../apps/hris/screens/leave/components/RequestLeaveForm';
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeSkeleton from '../../../../shared/components/ui/HomeSkeleton';
import {useResponsive} from '../../../../shared/hooks/useResponsite';
import Constants from 'expo-constants';
import {registerForPushNotificationsAsync,requestLocationPermission,shouldShowPermissionPrompt,markPermissionsAsGranted,} from '../../../../shared/utils/permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 65;


type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function HomePage() {
  const { isTablet } = useResponsive();
  const navigation = useNavigation<HomeNavigationProp>();
  const { logout, user } = useAuthStore();
  const { employee, fetchProfile } = useProfileStore();
  const { checkAndResetPermissionRequest, setPermissions, hasGrantedPermissions } = usePermissionStore(); 

  const fadeAnim = useRef(new Animated.Value(0)).current;
  //const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollToTopAnim = useRef(new Animated.Value(0)).current;
  const roleId = employee?.systemAccess?.role_id;

  // Check if user can approve leaves 
  const canApproveLeaves = roleId === 1 || roleId === 4 || roleId === 2 || roleId === 5;

   useEffect(() => {
    requestPermissionsIfNeeded();
    loadData();
  }, []);

  const requestPermissionsIfNeeded = async () => {
    try {
    const hasGranted = await AsyncStorage.getItem('hasGrantedPermissions');
    const isFirstLogin = await AsyncStorage.getItem('isFirstLogin');
    // console.log('HomeScreen - isFirstLogin:', isFirstLogin);
      const shouldShow = await shouldShowPermissionPrompt();
      if (!shouldShow ) {
        return; 
      }
      // Skip actual permission requests for iOS simulator
      const isIOSSimulator = Platform.OS === 'ios' && !Constants.isDevice;
  
      if (isIOSSimulator) {
        //console.log('iOS Simulator - using mock permissions');
        await setPermissions('ios-simulator-mock-token', null);
        await markPermissionsAsGranted();
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 500));
      // Request notifications first
      const token = await registerForPushNotificationsAsync();
      const location = await requestLocationPermission();

      if (token) {
        await setPermissions(token, location);
        await markPermissionsAsGranted();
        
        // Alert.alert(
        //   'Complete',
        //   'You will now receive notifications and location-based features.',
        //   [{ text: 'OK' }]
        // );
      } else {
        // If user denied permissions, still save something so we don't keep asking
        await setPermissions('permission-denied', null);
        await markPermissionsAsGranted();
      }
    } catch (error) {
      //console.error('Error requesting permissions:', error);
      // Fallback: save something so we don't keep asking
      await setPermissions('fallback-token', null);
      await markPermissionsAsGranted();
    }
  };

  const loadData = async () => {
    const startTime = Date.now();
    
    await fetchProfile();
    const elapsed = Date.now() - startTime;
    const minDisplayTime = 1000; 
    if (elapsed < minDisplayTime) {
      await new Promise(resolve => setTimeout(resolve, minDisplayTime - elapsed));
    }
    setShowSkeleton(false);
  };
  
  useEffect(() => {
    if (!showSkeleton && employee) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [showSkeleton, employee]);

  const onRefresh = async () => {
    setRefreshing(true);
    setShowSkeleton(true);
    try {
      await fetchProfile();
    } catch (error) {
      //console.error('Error refreshing data:', error);
    } finally {
      setShowSkeleton(false);
      setRefreshing(false);
    }
  };

  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const shouldShow = offsetY > 200; 

    if (shouldShow && !showScrollToTop) {
      setShowScrollToTop(true);
      Animated.spring(scrollToTopAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();
    } else if (!shouldShow && showScrollToTop) {
      Animated.timing(scrollToTopAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setShowScrollToTop(false));
    }
  };

  // Scroll to top function
  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };


  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {
            // Clear auth state
            await logout();
            // Navigate back to Login and clear stack
            navigation.getParent()?.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
          style: 'destructive',
        },
      ],
    );
  };

  const [showMoreModal, setShowMoreModal] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = visible

  // const getInitials = (firstName?: string, lastName?: string) => {
  // const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : '';
  // const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
  //   return firstInitial + lastInitial;
  // };
  const getInitials = (employeeNo?: string) => {
    return employeeNo ? employeeNo.toUpperCase() : '';
  };

  const openMoreModal = () => {
    setShowMoreModal(true);
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeMoreModal = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowMoreModal(false));
  };

  const handleRequestLeave = () => {
   navigation.navigate('RequestLeaveForm');
  };

  const handleLeaveStatus = () => {
    navigation.navigate('Leave', { initialTab: 'Status' });
  };

  const handleLeaveBalance = () => {
    navigation.navigate('Leave', { initialTab: 'Entitlement' });
  };

  const handleStaffStatus = () => {
    navigation.navigate('StaffStatus');
  };

  const handleDirectory = () => {
    navigation.navigate('DirectoryScreen');
  };

  const handleCalendar = () => {
    navigation.navigate('CalendarScreen');
  };
  const handleApprovalLeave = () => {
    navigation.navigate('LeaveApproval');
  };

  if (showSkeleton || !employee) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>SUPERAPP</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={30} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
         <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
          <HomeSkeleton />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SUPERAPP</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={30} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
      <ScrollView 
        ref={scrollViewRef}
        style={styles.content}
        contentContainerStyle={styles.scrollContentContainer}
        onScroll={handleScroll}  
        scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#1E3A8A']} // Android
              tintColor="#1E3A8A" // iOS
            />
          }
        >
        <View style={styles.welcomeRow}>
            <Text style={styles.welcomeText}>Welcome back {employee?.basicInfo.first_name}!</Text>
            
            <TouchableOpacity
              style={styles.profileIcon}
              onPress={() => navigation.navigate('ProfileMain')}
            >
              {employee?.personalInfo?.img_url ? (
                <Image 
                  source={{ uri: employee.personalInfo.img_url }} 
                  style={styles.avatar}
                />
              ) : (
                <View style={[styles.avatar, { backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' }]}>
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18 }}>
                    {getInitials(employee?.basicInfo.employee_no)}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Here what can you do today!</Text>

        {/* 3 Cards in One Row */}
        <View style={styles.cardRow}>
          <TouchableOpacity style={styles.card} onPress={handleRequestLeave}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/request_leave.png')} 
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Request</Text>
            <Text style={styles.cardTitle}>Leave</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={handleLeaveBalance}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/leave_balance.png')} 
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Leave</Text>
            <Text style={styles.cardTitle}>Balance</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={handleLeaveStatus}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/leave_status_new.png')} 
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Leave</Text>
            <Text style={styles.cardTitle}>Status</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardRow}>
          <TouchableOpacity style={styles.card} onPress={handleStaffStatus}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/staff_status.png')} 
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Staff</Text>
            <Text style={styles.cardTitle}>Status</Text>
          </TouchableOpacity>

          {/* <TouchableOpacity style={styles.card} onPress={handleDirectory}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/directory.png')} 
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Staff</Text>
            <Text style={styles.cardTitle}>Directory</Text>
          </TouchableOpacity> */}
          {canApproveLeaves ? (
            <TouchableOpacity style={styles.card} onPress={handleApprovalLeave}>
              <View style={styles.iconCircle}>
                <Image
                  source={require('../../../../shared/assets/image/leave_approval.png')}
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
              </View>
              <Text style={styles.cardTitle}>Leave</Text>
              <Text style={styles.cardTitle}>Approval</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.card} onPress={handleDirectory}>
              <View style={styles.iconCircle}>
                <Image
                  source={require('../../../../shared/assets/image/directory.png')}
                  style={{ width: 55, height: 55, resizeMode: 'contain' }}
                />
              </View>
              <Text style={styles.cardTitle}>Staff</Text>
              <Text style={styles.cardTitle}>Directory</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.card} onPress={openMoreModal}>
            <View style={styles.iconCircle}>
              <Ionicons
                  name="ellipsis-horizontal-circle"  
                  size={35}                  
                  color="#1E3A8A"            
                />
            </View>
            <Text style={styles.cardTitle}>View</Text>
            <Text style={styles.cardTitle}>More</Text>
          </TouchableOpacity>
        </View>

        {/* Additional Content Area */}
        <View>
          <AnnouncementsCarousel/>
        </View>
        <View>
          <UpcomingEvents />
        </View>
      </ScrollView>
      {/* Scroll to Top Button */}
        {showScrollToTop && (
          <Animated.View
            style={[
              styles.scrollToTopButton,
              {
                opacity: scrollToTopAnim,
                transform: [
                  {
                    scale: scrollToTopAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.3, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.scrollToTopTouchable}
              onPress={scrollToTop}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-up" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>

    <Modal transparent visible={showMoreModal} animationType="none">
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeMoreModal} />
        <Animated.View
          style={[
            styles.bottomSheet,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [300, 0], 
                  }),
                },
              ],
            },
          ]}
        >
        <Text style={styles.sheetTitle}>More Options</Text>

          <View style={styles.cardRow}>
            <TouchableOpacity style={styles.card} onPress={() => { closeMoreModal(); handleCalendar(); 
              }} >
              <View style={styles.iconCircle}>
                <Image
                    source={require('../../../../shared/assets/image/calendar.png')} 
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
              </View>
              <Text style={styles.cardTitle}>View</Text>
              <Text style={styles.cardTitle}>Calendar</Text>
            </TouchableOpacity>

            {/* Show Staff Directory in More only if user can approve (since it's moved out of main grid) */}
            {canApproveLeaves ? (
              <TouchableOpacity style={styles.card} onPress={() => { closeMoreModal(); handleDirectory(); }}>
                <View style={styles.iconCircle}>
                  <Image
                    source={require('../../../../shared/assets/image/directory.png')}
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
                </View>
                <Text style={styles.cardTitle}>Staff</Text>
                <Text style={styles.cardTitle}>Directory</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.card} onPress={() => { closeMoreModal(); }}>
                <View style={styles.iconCircle}>
                  <Image
                    source={require('../../../../shared/assets/image/directory.png')}
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
                </View>
                <Text style={styles.cardTitle}>Coming</Text>
                <Text style={styles.cardTitle}>Soon</Text>
              </TouchableOpacity>
            )}

            {/* Card 6 - Coming Soon */}
            <TouchableOpacity style={styles.card} onPress={() => { closeMoreModal(); }}>
              <View style={styles.iconCircle}>
                <Image
                    source={require('../../../../shared/assets/image/directory.png')} 
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
              </View>
              <Text style={styles.cardTitle}>Coming</Text>
              <Text style={styles.cardTitle}>Soon</Text>
            </TouchableOpacity>
          </View>

        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    //flex: 1,
    backgroundColor: "#F0F4F8", 
    minHeight: '100%',
  },
  
  header: {
    backgroundColor: "#1E3A8A",
    paddingTop: 15,
    paddingBottom: 15,
    paddingHorizontal: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    paddingLeft: 15,
    color: "#FFFFFF",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 20,
    paddingBottom: 40,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: -3 },
    shadowRadius: 6,
    elevation: 5,
  },

  sheetTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 15,
  },

  sheetContent: {
    gap: 12,
  },

  sheetCard: {
    padding: 15,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
  },

  sheetCardText: {
    fontSize: 16,
    color: "#1E3A8A",
    fontWeight: "600",
  },


  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', 
    marginBottom: 2,
  },

  profileIcon: {
    flex: 3,  
    alignItems: 'flex-end',
  },

  content: {
    flex: 1,
    padding: 20,
  },
  scrollContentContainer: {
    paddingBottom: TAB_BAR_HEIGHT + 20, // Added padding for tab bar
  },

  welcomeText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 2,
    flex: 7,
  },

  subtitle: {
    fontSize: 16,
    color: "#64748B",
    marginBottom: 10,
  },

  // Card Row - 3 cards horizontally
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 25,
  },

  // Individual card
  card: {
    flex: 1, // Each card takes equal space
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F0F4F8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 5,
  },

  cardCount: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E3A8A",
  },

  additionalContent: {
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 15,
  },

  actionButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1E3A8A",
    marginLeft: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  scrollToTopButton: {
    position: 'absolute',
    bottom: 80, // 20px above the tab bar
    right: 20,
    zIndex: 999,
  },
  scrollToTopTouchable: {
    width: 46,
    height: 46,
    borderRadius: 28,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
 
});
