import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image, StyleSheet,Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProfileStore } from '../../store/profileStores';
import { SafeAreaView } from 'react-native-safe-area-context';

const profileSections = [
  { id: 1, 
    title: 'Overview', 
    icon: 'eye-outline', 
    color: '#3B82F6', 
    screen: 'profileOverview' 
  },
  { id: 2, 
    title: 'Personal Info', 
    icon: 'person-outline', 
    color: '#10B981', 
    screen: 'ProfilePersonal' 
  },
  { id: 3, 
    title: 'Employment Details', 
    icon: 'briefcase-outline', 
    color: '#F59E0B', 
    screen: 'ProfileEmployment' 
  },
  { id: 4, 
    title: 'Career', 
    icon: 'document-text-outline', 
    color: '#8B5CF6', 
    screen: 'ProfileCareer' 
  },
  { id: 5, 
    title: 'Documents', 
    icon: 'documents', 
    color: '#EF4444', 
    screen: 'ProfileDocuments' 
  },
  { id: 6, 
    title: 'Settings', 
    icon: 'settings-outline', 
    color: '#ef447a', 
    screen: 'Settings' 
  },
];

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 65;

export default function ProfileMain() {
  const navigation = useNavigation();
  const { employee, loading, error, fetchProfile } = useProfileStore();

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text style={styles.errorText}>{String(error)}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProfile}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!employee || !employee.basicInfo) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>No profile data found.</Text>
      </SafeAreaView>
    );
  }

  const { basicInfo, personalInfo, employmentInfo } = employee;
  const fullName = `${basicInfo.first_name || ''} ${basicInfo.last_name || ''}`.trim() || 'N/A';
  const jobTitle = employmentInfo?.job_title || 'Employee';
  const companyName = basicInfo.company_name || 'N/A';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()} 
        >
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView 
        style={styles.scrollContent} 
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.profileImageContainer}>
            {personalInfo?.img_url ? (
              <Image
                source={{ uri: String(personalInfo.img_url) }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Ionicons name="person" size={60} color="#FFFFFF" />
              </View>
            )}
          </View>
          
          <Text style={styles.userName}>{fullName}</Text>
          <Text style={styles.userRole}>{jobTitle}</Text>
          <Text style={styles.userCompany}>{companyName}</Text>
        </View>

        <View style={styles.cardsContainer}>
          {profileSections.map((section) => (
            <TouchableOpacity
              key={section.id}
              style={styles.card}
              onPress={() => navigation.navigate(section.screen as never)}
            >
              <View style={[styles.iconContainer, { backgroundColor: section.color }]}>
                <Ionicons name={section.icon as any} size={28} color="#FFFFFF" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{section.title}</Text>
                <Ionicons name="chevron-forward-outline" size={20} color="#9CA3AF" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F3F4F6' 
  },
  
  topHeader: {
    backgroundColor: "#1E3A8A",
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  backButton: { 
    width: 40, 
    height: 40, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },

  headerTitle: { 
    fontSize:22, 
    fontWeight: 'bold', 
    color: '#ffff' 
  },

  scrollContent: { 
    flex: 1 
  },

  scrollContentContainer: { 
    paddingBottom: TAB_BAR_HEIGHT + 20
  },

  loaderContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#F3F4F6' 
  },
  
  loadingText: { 
    marginTop: 10, 
    fontSize: 16, 
    color: '#6B7280' 
  },
  
  errorContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#F3F4F6', 
    padding: 20 
  },
  
  errorText: { 
    fontSize: 16, 
    color: '#EF4444', 
    textAlign: 'center', 
    marginTop: 10 
  },
  
  retryButton: { 
    marginTop: 20, 
    backgroundColor: '#1E3A8A', 
    paddingHorizontal: 30, 
    paddingVertical: 12, 
    borderRadius: 8 
  },
  
  retryButtonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
    marginBottom: 20,
  },
  
  profileImageContainer: { 
    marginBottom: 15 
  },

  profileImage: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    borderWidth: 4, 
    borderColor: '#1E3A8A' 
  },
  
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
  },

  userName: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#1F2937', 
    marginTop: 10 
  },

  userRole: { 
    fontSize: 16, 
    color: '#6B7280', 
    marginTop: 5 
  },

  userCompany: { 
    fontSize: 14, 
    color: '#9CA3AF', 
    marginTop: 3 
  },

  cardsContainer: { 
    padding: 20 
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  iconContainer: { 
    width: 50, 
    height: 50, 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 15 
  },

  cardContent: { 
    flex: 1, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#1F2937' 
  },

});