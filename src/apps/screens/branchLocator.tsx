import React from 'react';
import { View,Text,StyleSheet, ScrollView,TouchableOpacity,Linking,Alert,Platform} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../shared/navigation/StackNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const branches = [
  {
    id: 1,
    name: 'Corporate Headquarters',
    address: 'Level 25-05, Tower B, Pavilion Embassy, Jalan Ampang, 50450 Kuala Lumpur',
    phone: '+60 3-3051 1732',
    email: 'corporate@jurunilai.com',
    latitude: 3.1569,
    longitude: 101.7123,
  },
  {
    id: 2,
    name: 'Desa Pandan',
    address: 'No. 76-2, 2nd Floor, Jalan 1/76D, Desa Pandan, 55100 Kuala Lumpur ',
    phone: '+60 3-9281 8088',
    email: 'kualalumpur@jurunilai.com',
    latitude: 5.4141,
    longitude: 100.3288,
  },
  {
    id: 3,
    name: 'Puchong',
    address: 'Jalan Wong Ah Fook, 80000 Puchong',
    phone: '+60 7-1234 5678',
    email: 'puchong@juruwilai.com',
    latitude: 1.4655,
    longitude: 103.7578,
  },
  {
    id: 4,
    name: 'Johor Bahru Branch',
    address: 'Jalan Wong Ah Fook, 80000 Johor Bahru',
    phone: '+60 7-1234 5678',
    email: 'jb@juruwilai.com',
    latitude: 1.4655,
    longitude: 103.7578,
  },
];

export default function BranchLocatorScreen() {
  const navigation = useNavigation<NavigationProp>();

  const handleCall = async (phone: string) => {
    const phoneNumber = `tel:${phone.replace(/\s/g, '')}`;
    try {
      const supported = await Linking.canOpenURL(phoneNumber);
      if (supported) {
        await Linking.openURL(phoneNumber);
      } else {
        Alert.alert('Error', 'Phone calls not supported');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open phone dialer');
    }
  };

  const handleEmail = async (email: string) => {
    const mailtoUrl = `mailto:${email}?subject=Branch Inquiry`;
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

  const handleLocation = async (branch: typeof branches[0]) => {
    try {
      let url = '';
      
      if (branch.latitude && branch.longitude) {
        const coords = `${branch.latitude},${branch.longitude}`;
        
        if (Platform.OS === 'ios') {
          url = `maps://app?daddr=${coords}`;
        } else if (Platform.OS === 'android') {
          url = `geo:${coords}?q=${coords}(${encodeURIComponent(branch.name)})`;
        } else {
          url = `https://www.google.com/maps/search/?api=1&query=${coords}`;
        }
      } else {
        const encodedAddress = encodeURIComponent(branch.address);
        
        if (Platform.OS === 'ios') {
          url = `maps://app?daddr=${encodedAddress}`;
        } else {
          url = `geo:0,0?q=${encodedAddress}`;
        }
      }
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open maps application');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open navigation app');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        

        <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.navigate('Login')}
            >
            <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Branch Locator</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {branches.map((branch) => (
          <View key={branch.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="location" size={24} color="#1E3A8A" />
              <Text style={styles.branchName}>{branch.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="home-outline" size={18} color="#666" />
              <Text style={styles.infoText}>{branch.address}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color="#666" />
              <Text style={styles.infoText}>{branch.phone}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="mail-outline" size={18} color="#666" />
              <Text style={styles.infoText}>{branch.email}</Text>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.callButton]}
                onPress={() => handleCall(branch.phone)}
              >
                <Ionicons name="call" size={18} color="#FFFFFF" />
                <Text style={styles.buttonText}>Call</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionButton, styles.emailButton]}
                onPress={() => handleEmail(branch.email)}
              >
                <Ionicons name="mail" size={18} color="#FFFFFF" />
                <Text style={styles.buttonText}>Email</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[styles.actionButton, styles.locationButton]}
              onPress={() => handleLocation(branch)}
            >
              <Ionicons name="navigate" size={18} color="#FFFFFF" />
              <Text style={styles.buttonText}>Navigate</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E3A8A',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 34,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  branchName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginLeft: 8,
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 10,
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  callButton: {
    backgroundColor: '#10B981',
  },
  emailButton: {
    backgroundColor: '#1E3A8A',
  },
  locationButton: {
    backgroundColor: '#F97316', // Orange
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
