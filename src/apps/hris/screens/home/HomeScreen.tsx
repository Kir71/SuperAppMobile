import React, { useEffect } from 'react'; 
import { View, Text, StyleSheet, TouchableOpacity, ScrollView , Alert,Image} from "react-native";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from "@expo/vector-icons";
import { RootStackParamList } from '../../../../shared/navigation/MainTabNavigator';
import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';
import AnnouncementsCarousel from '../../../../shared/components/ui/AnnouncementsCarousel';


type HomeNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomePage() {
  const navigation = useNavigation<HomeNavigationProp>();
  const { logout, user } = useAuthStore();
  const { employee, fetchProfile } = useProfileStore();

// ✅ Fetch profile when component mounts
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
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
          style: 'destructive',
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Home</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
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
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/request_leave.png')} 
                  style={{ width: 50, height: 50, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Request Leave</Text>
          </TouchableOpacity>

          {/* Card 2 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/leave_status.png')} 
                  style={{ width: 50, height: 50, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Leave Status</Text>
          </TouchableOpacity>

          {/* Card 3 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/leave_balance.png')} 
                  style={{ width: 50, height: 50, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Leave Balance</Text>
          </TouchableOpacity>

        </View>

        <View style={styles.cardRow}>
          
          {/* Card 1 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/staff_status.png')} 
                  style={{ width: 50, height: 50, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Staff Status</Text>
          </TouchableOpacity>

          {/* Card 2 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/directory.png')} 
                  style={{ width: 50, height: 50, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>Directory</Text>
          </TouchableOpacity>

          {/* Card 3 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Image
                  source={require('../../../../shared/assets/image/staff_status.png')} 
                  style={{ width: 45, height: 45, resizeMode: 'contain' }}
                />
            </View>
            <Text style={styles.cardTitle}>More</Text>
          </TouchableOpacity>

        </View>

        {/* Additional Content Area */}
        <View style={styles.additionalContent}>
          <AnnouncementsCarousel />
          
        </View>
      </ScrollView>
    </View>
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
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },


  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // push icon to the right
    marginBottom: 2,
},

    profileIcon: {
    marginLeft: 10,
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
