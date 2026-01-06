import React, { useEffect } from 'react';
import { View,Text,StyleSheet, ScrollView,TouchableOpacity,Linking,Alert,Platform,ActivityIndicator} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../shared/navigation/StackNavigator';
import { useBranchesStore, Branch } from '../hris/store/branchesStores';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;


export default function BranchLocatorScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { branches, loading, error, fetchBranches } = useBranchesStore();

  // Fetch branches when component mounts
  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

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

  // const handleLocation = async (branch: typeof branches[0]) => {
  //   try {
  //     let url = '';
      
  //     if (branch.latitude && branch.longitude) {
  //       const coords = `${branch.latitude},${branch.longitude}`;
        
  //       if (Platform.OS === 'ios') {
  //         url = `maps://app?daddr=${coords}`;
  //       } else if (Platform.OS === 'android') {
  //         url = `geo:${coords}?q=${coords}(${encodeURIComponent(branch.name)})`;
  //       } else {
  //         url = `https://www.google.com/maps/search/?api=1&query=${coords}`;
  //       }
  //     } else {
  //       const encodedAddress = encodeURIComponent(branch.address);
        
  //       if (Platform.OS === 'ios') {
  //         url = `maps://app?daddr=${encodedAddress}`;
  //       } else {
  //         url = `geo:0,0?q=${encodedAddress}`;
  //       }
  //     }
      
  //     const canOpen = await Linking.canOpenURL(url);
  //     if (canOpen) {
  //       await Linking.openURL(url);
  //     } else {
  //       Alert.alert('Error', 'Cannot open maps application');
  //     }
  //   } catch (error) {
  //     Alert.alert('Error', 'Failed to open navigation app');
  //   }
  // };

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

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.loadingText}>Loading branches...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => fetchBranches()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : branches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={48} color="#9CA3AF" />
          <Text style={styles.emptyText}>No branches available</Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {branches.map((branch: Branch) => (
            <View key={branch.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="location" size={24} color="#1E3A8A" />
                <Text style={styles.branchName}>{branch.name}</Text>
              </View>

              {branch.code && (
                <View style={styles.codeContainer}>
                  <Text style={styles.codeText}>Code: {branch.code}</Text>
                </View>
              )}

              {branch.description && (
                <Text style={styles.description}>{branch.description}</Text>
              )}

              <View style={styles.infoRow}>
                <Ionicons name="home-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{branch.address}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{branch.contact_no}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="mail-outline" size={18} color="#666" />
                <Text style={styles.infoText}>{branch.email}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="business-outline" size={18} color="#666" />
                <Text style={styles.infoText}>
                  {branch.company_name} ({branch.company_code})
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="map-outline" size={18} color="#666" />
                <Text style={styles.infoText}>
                  {branch.state_name}, {branch.region_name}
                </Text>
              </View>

              <View style={styles.statusContainer}>
                <View style={[
                  styles.statusBadge, 
                  branch.is_active ? styles.activeBadge : styles.inactiveBadge
                ]}>
                  <Text style={styles.statusText}>
                    {branch.is_active ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.callButton]}
                  onPress={() => handleCall(branch.contact_no)}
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
                // onPress={() => handleLocation(branch)}
              >
                <Ionicons name="navigate" size={18} color="#FFFFFF" />
                <Text style={styles.buttonText}>Navigate</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: '#9CA3AF',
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
  codeContainer: {
    marginBottom: 8,
  },
  codeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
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
  statusContainer: {
    marginTop: 8,
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: '#D1FAE5',
  },
  inactiveBadge: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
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
    backgroundColor: '#F97316',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
