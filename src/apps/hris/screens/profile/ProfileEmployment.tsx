import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, Image, StyleSheet,ScrollView,TouchableOpacity, } from 'react-native';
import { useProfileStore } from '../../store/profileStores';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';



export default function ProfileEmployment() {
    const navigation = useNavigation();
    const { employee, loading, error, fetchProfile } = useProfileStore();

  // Fetch profile when component mounts
  useEffect(() => {
    fetchProfile();
  }, []);

   if (loading) {
    return (
      <SafeAreaView style={styles.loaderContainer}> 
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.loaderContainer}> 
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  if (!employee) {
    return (
      <SafeAreaView style={styles.loaderContainer}> 
        <Text style={styles.error}>No profile data found.</Text>
      </SafeAreaView>
    );
  }

  // Extract data from different sections
  const { basicInfo, personalInfo, employmentInfo } = employee;
  const fullName = `${basicInfo.first_name} ${basicInfo.last_name}`;

  return (
    <SafeAreaView style={styles.container} edges={['top']}> 
        <View style={styles.topHeader}>
        
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('ProfileMain' as never)}
        >
          <Ionicons name="arrow-back" size={24} color="#1E3A8A" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Employment Details</Text>
        <View style={styles.backButton} />

      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header with profile icon and name */}
         <View style={styles.header}>
          {personalInfo?.img_url ? (
            <Image 
              source={{ uri: personalInfo.img_url }} 
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {basicInfo.first_name.charAt(0)}{basicInfo.last_name.charAt(0)}
              </Text>
            </View>
          )}
          <View style={styles.headerTextContainer}>
            <Text style={styles.username}>{fullName}</Text>
            <Text style={styles.subtitle}>
              {employmentInfo?.job_title || 'N/A'}
            </Text>
          </View>
        </View>

      {/* Position Details Card */}
       {employmentInfo && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Position Details</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Job Title:</Text>
              <Text style={styles.value}>{employmentInfo.job_title || '-'}</Text>
            </View>

            

            <View style={styles.infoRow}>
              <Text style={styles.label}>Qualification:</Text>
              <Text style={styles.value}>{employmentInfo.qualification_level || '-'}</Text>
            </View>

          </View>
        )}

        {/* Organization Structure Card */}
        {(
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Organization Structure</Text>


            <View style={styles.infoRow}>
                <Text style={styles.label}>Company:</Text>
                <Text style={styles.value}>{employmentInfo.company_name || '-'}</Text>
            </View>

             <View style={styles.infoRow}>
                <Text style={styles.label}>Branch:</Text>
                <Text style={styles.value}>{employmentInfo.branch_name || '-'}</Text>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Division:</Text>
                <Text style={styles.value}>{employmentInfo.division_name || '-'}</Text>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Department:</Text>
                <Text style={styles.value}>{employmentInfo.department_name || '-'}</Text>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Region:</Text>
                <Text style={styles.value}>{employmentInfo.region_name || '-'}</Text>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Manager:</Text>
                <Text style={styles.value}>{employmentInfo.manager_name || '-'}</Text>
            </View>

          </View>
        )}

        {/* Employment Dates Info Card */}
        {(
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Employment Dates</Text>

           <View style={styles.infoRow}>
                <Text style={styles.label}>Joined Date:</Text>
                <Text style={styles.value}>
                    {employmentInfo.joined_date ? new Date(employmentInfo.joined_date).toLocaleDateString() : '-'}
                </Text>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Retirement Date:</Text>
                <Text style={styles.value}>
                    {employmentInfo.retired_date ? new Date(employmentInfo.retired_date).toLocaleDateString() : '-'}
                </Text>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Confirmation Date:</Text>
                <Text style={styles.value}>
                    {employmentInfo.confirmed_date ? new Date(employmentInfo.confirmed_date).toLocaleDateString() : '-'}
                </Text>
            </View>
            
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  scrollContent: {
    padding: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  error: {
    textAlign: 'center',
    color: 'red',
    marginTop: 20,
    fontSize: 16,
  },

  headerTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1F2937' 
  },

  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  backButton: { 
    width: 40, 
    height: 40, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 15,
  },

  infoRow: {
  marginBottom: 12,  // Spacing between info items
},
avatarPlaceholder: {
  width: 70,
  height: 70,
  borderRadius: 35,
  marginRight: 15,
  backgroundColor: '#1E3A8A',
  justifyContent: 'center',
  alignItems: 'center',
},
avatarText: {
  fontSize: 24,
  fontWeight: 'bold',
  color: '#FFFFFF',
},
headerTextContainer: {
  flex: 1,
},

  username: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5, // For Android shadow
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 10,
  },
sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
   subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },

  value: {
    marginTop: 2,
    fontSize: 16,
    color: '#555',
  },
});