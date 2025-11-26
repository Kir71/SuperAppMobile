import React, { useEffect,useState, useRef } from 'react'; 
import { View, Text, StyleSheet, TouchableOpacity, ScrollView , Alert,Image,Modal,Animated} from "react-native";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { Ionicons } from "@expo/vector-icons";
import { RootStackParamList } from '../../../../shared/navigation/StackNavigator';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';
import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';
import AnnouncementsCarousel from '../../../../shared/components/ui/AnnouncementsCarousel';
import UpcomingEvents from '../../../../shared/components/ui/UpcomingEvents';
import { SafeAreaView } from 'react-native-safe-area-context';


type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function HomePage() {
  const navigation = useNavigation<HomeNavigationProp>();
  const { logout, user } = useAuthStore();
  const { employee, fetchProfile } = useProfileStore();

  useEffect(() => {
    fetchProfile();
  }, []);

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

  const upcomingBirthdays = [
    {
      id: "1",
      name: "Alya Rahim",
      date: "2025-03-12",
      eventType: "Birthday",
      image: require("../../../../shared/assets/image/profile_icon.png"),
    },
    {
      id: "2",
      name: "Syafiq Ahmad",
      date: "2025-03-18",
      eventType: "Birthday",
      image: require("../../../../shared/assets/image/profile_icon.png"),
    },
     {
      id: "3",
      name: "Malaysia Day",
      date: "2025-03-31",
      eventType: "Holiday",
    },
  ];

  const [showMoreModal, setShowMoreModal] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = visible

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
    // Navigate to Leave tab
    navigation.navigate('Leave');
  };

  const handleLeaveStatus = () => {
    // Navigate to Leave tab
    navigation.navigate('Leave');
  };

  const handleLeaveBalance = () => {
    // Navigate to Leave tab
    navigation.navigate('Leave');
  };

  const handleStaffStatus = () => {
    // Navigate to Staff Status tab
    navigation.navigate('StaffStatus');
  };

  const handleDirectory = () => {
    // Navigate to Directory tab
    navigation.navigate('DirectoryScreen');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>HRIS</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={30} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <ScrollView style={styles.content}>
        {/* Welcome Text */}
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
                <Ionicons name="person-circle" size={40} color="#1E3A8A" />
              )}
            </TouchableOpacity>

        </View>
        <Text style={styles.subtitle}>Here what can you do today!</Text>

        {/* 3 Cards in One Row */}
        <View style={styles.cardRow}>
          
          {/* Card 1 */}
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

          {/* Card 2 */}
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

          {/* Card 3 */}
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

        </View>

        <View style={styles.cardRow}>
          
          {/* Card 1 */}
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

          {/* Card 2 */}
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

          {/* Card 3 */}
          <TouchableOpacity style={styles.card} onPress={openMoreModal}>
            <View style={styles.iconCircle}>
              <Ionicons
                  name="ellipsis-horizontal-circle"   // or "ellipsis-horizontal"
                  size={35}                  // adjust size as needed
                  color="#1E3A8A"            // your theme color
                />
            </View>
            <Text style={styles.cardTitle}>More</Text>
            <Text style={styles.cardTitle}>View</Text>
          </TouchableOpacity>

        </View>

        {/* Additional Content Area */}
        <View style={styles.additionalContent}>
          <AnnouncementsCarousel/>
          
        </View>
        <View>
          <UpcomingEvents data={upcomingBirthdays} scrollEnabled={false} />
        </View>
       

      </ScrollView>
    <Modal transparent visible={showMoreModal} animationType="none">
  {/* Overlay */}
  <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeMoreModal} />

    {/* Sliding Box */}
    <Animated.View
      style={[
        styles.bottomSheet,
        {
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [400, 0], // Slide up from bottom
              }),
            },
          ],
        },
      ]}
    >
    <Text style={styles.sheetTitle}>More Options</Text>

          {/* Example content */}
            <View style={styles.cardRow}>
            
            {/* Card 1 */}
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

            {/* Card 2 */}
            <TouchableOpacity style={styles.card} onPress={handleLeaveStatus}>
              <View style={styles.iconCircle}>
                <Image
                    source={require('../../../../shared/assets/image/leave_status.png')} 
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
              </View>
              <Text style={styles.cardTitle}>Leave</Text>
              <Text style={styles.cardTitle}>Status</Text>
            </TouchableOpacity>

            {/* Card 3 */}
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

          </View>

          <View style={styles.cardRow}>
            
            {/* Card 4 */}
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

            {/* Card 5 */}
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

            {/* Card 6 */}
            <TouchableOpacity style={styles.card} onPress={openMoreModal}>
              <View style={styles.iconCircle}>
                <Ionicons
                    name="ellipsis-horizontal-circle"   // or "ellipsis-horizontal"
                    size={35}                  // adjust size as needed
                    color="#1E3A8A"            // your theme color
                  />
              </View>
              <Text style={styles.cardTitle}>More</Text>
              <Text style={styles.cardTitle}>View</Text>
            </TouchableOpacity>

          </View>

          <View style={styles.cardRow}>
            
            {/* Card 7 */}
            <TouchableOpacity style={styles.card} onPress={handleStaffStatus}>
              <View style={styles.iconCircle}>
                <Image
                    source={require('../../../../shared/assets/image/staff_status.png')} 
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
              </View>
              <Text style={styles.cardTitle}>More</Text>
              <Text style={styles.cardTitle}>View</Text>
            </TouchableOpacity>

            {/* Card 8 */}
            <TouchableOpacity style={styles.card} onPress={handleDirectory}>
              <View style={styles.iconCircle}>
                <Image
                    source={require('../../../../shared/assets/image/directory.png')} 
                    style={{ width: 55, height: 55, resizeMode: 'contain' }}
                  />
              </View>
              <Text style={styles.cardTitle}>More</Text>
              <Text style={styles.cardTitle}>View</Text>
            </TouchableOpacity>

            {/* Card 9 */}
            <TouchableOpacity style={styles.card} onPress={openMoreModal}>
              <View style={styles.iconCircle}>
                <Ionicons
                    name="ellipsis-horizontal-circle"   // or "ellipsis-horizontal"
                    size={35}                  // adjust size as needed
                    color="#1E3A8A"            // your theme color
                  />
              </View>
              <Text style={styles.cardTitle}>More</Text>
              <Text style={styles.cardTitle}>View</Text>
            </TouchableOpacity>

          </View>

        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F4F8", // Light blue-gray background
  },
  // Header styles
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
    justifyContent: 'space-between', // push icon to the right
    marginBottom: 2,
},

    profileIcon: {
    flex: 3,   // 30%
    alignItems: 'flex-end',
},

  // Content area
  content: {
    flex: 1,
    padding: 20,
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

  // Additional content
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
 
});
