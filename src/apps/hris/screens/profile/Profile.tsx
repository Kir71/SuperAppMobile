import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, Image, StyleSheet,ScrollView } from 'react-native';
//import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';



export default function ProfileScreen() {
  const { employee, loading, error, fetchProfile } = useProfileStore();

  // Fetch profile when component mounts
  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) return <ActivityIndicator style={styles.loader} size="large" />;
  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!employee) return <Text style={styles.error}>No profile data found.</Text>;

  // Extract data from different sections
  const { basicInfo, personalInfo, employmentInfo, systemAccess } = employee;
  const fullName = `${basicInfo.first_name} ${basicInfo.last_name}`;

  return (
    <ScrollView style={styles.container}>
      {/* Header with profile icon and name */}
      <View style={styles.header}>
        {personalInfo?.img_url && (
          <Image 
            source={{ uri: personalInfo.img_url }} 
            style={styles.avatar}
          />
        )}
        <View>
          <Text style={styles.username}>{fullName}</Text>
          <Text style={styles.subtitle}>{employmentInfo?.job_title || 'N/A'}</Text>
        </View>
      </View>

      {/* Basic Info Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Basic Information</Text>
        
        <Text style={styles.label}>Full Name:</Text>
        <Text style={styles.value}>{fullName}</Text>

        <Text style={styles.label}>Email:</Text>
        <Text style={styles.value}>{basicInfo.email}</Text>

        <Text style={styles.label}>Employee No:</Text>
        <Text style={styles.value}>{basicInfo.employee_no}</Text>

        <Text style={styles.label}>Company:</Text>
        <Text style={styles.value}>{basicInfo.company_name} ({basicInfo.company_code})</Text>

        <Text style={styles.label}>Joined Date:</Text>
        <Text style={styles.value}>
          {basicInfo.joined_date
            ? new Date(basicInfo.joined_date).toLocaleDateString()
            : '-'}
        </Text>

        <Text style={styles.label}>Confirmed Date:</Text>
        <Text style={styles.value}>
          {basicInfo.confirmed_date
            ? new Date(basicInfo.confirmed_date).toLocaleDateString()
            : '-'}
        </Text>

        <Text style={styles.label}>Employee Status:</Text>
        <Text style={styles.value}>
          {basicInfo.employee_status ? '✅ Active' : '❌ Inactive'}
        </Text>

        <Text style={styles.label}>Manager:</Text>
        <Text style={styles.value}>
          {basicInfo.manager_name} ({basicInfo.manager_employee_no})
        </Text>
      </View>

      {/* Personal Info Card */}
      {personalInfo && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <Text style={styles.label}>Mobile No:</Text>
          <Text style={styles.value}>{personalInfo.mobile_no || '-'}</Text>

          <Text style={styles.label}>NRIC No:</Text>
          <Text style={styles.value}>{personalInfo.nric_no || '-'}</Text>

          <Text style={styles.label}>Date of Birth:</Text>
          <Text style={styles.value}>
            {personalInfo.dob
              ? new Date(personalInfo.dob).toLocaleDateString()
              : '-'}
          </Text>

          <Text style={styles.label}>Gender:</Text>
          <Text style={styles.value}>{personalInfo.gender || '-'}</Text>

          <Text style={styles.label}>Marital Status:</Text>
          <Text style={styles.value}>{personalInfo.marital_status || '-'}</Text>

          <Text style={styles.label}>No. of Children:</Text>
          <Text style={styles.value}>{personalInfo.no_of_children ?? '-'}</Text>

          <Text style={styles.label}>Address:</Text>
          <Text style={styles.value}>
            {personalInfo.address
              ? `${personalInfo.address}, ${personalInfo.postal}, ${personalInfo.city_name || ''}, ${personalInfo.state_name || ''}, ${personalInfo.country_name || ''}`
              : '-'}
          </Text>
        </View>
      )}

      {/* Employment Info Card */}
      {employmentInfo && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Employment Information</Text>
          
          <Text style={styles.label}>Job Title:</Text>
          <Text style={styles.value}>{employmentInfo.job_title || '-'}</Text>

          <Text style={styles.label}>Employment Type:</Text>
          <Text style={styles.value}>{employmentInfo.employment_type || '-'}</Text>

          <Text style={styles.label}>Qualification:</Text>
          <Text style={styles.value}>
            {employmentInfo.qualification || '-'} ({employmentInfo.qualification_level || '-'})
          </Text>

          <Text style={styles.label}>Department:</Text>
          <Text style={styles.value}>
            {employmentInfo.department_name || '-'} ({employmentInfo.department_code || '-'})
          </Text>

          <Text style={styles.label}>Division:</Text>
          <Text style={styles.value}>
            {employmentInfo.division_name || '-'} ({employmentInfo.division_code || '-'})
          </Text>

          <Text style={styles.label}>Branch:</Text>
          <Text style={styles.value}>
            {employmentInfo.branch_name || '-'} ({employmentInfo.branch_code || '-'})
          </Text>

          <Text style={styles.label}>Region:</Text>
          <Text style={styles.value}>
            {employmentInfo.region_name || '-'} ({employmentInfo.region_code || '-'})
          </Text>

          <Text style={styles.label}>EPF No:</Text>
          <Text style={styles.value}>{employmentInfo.epf_no || '-'}</Text>

          <Text style={styles.label}>SOCSO No:</Text>
          <Text style={styles.value}>{employmentInfo.socso_no || '-'}</Text>

          <Text style={styles.label}>Tax No:</Text>
          <Text style={styles.value}>{employmentInfo.tax_no || '-'}</Text>
        </View>
      )}

      {/* System Access Card */}
      {systemAccess && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>System Access</Text>
          
          <Text style={styles.label}>Role:</Text>
          <Text style={styles.value}>
            {systemAccess.role_name} ({systemAccess.role_code})
          </Text>

          <Text style={styles.label}>Role Description:</Text>
          <Text style={styles.value}>{systemAccess.role_description}</Text>

          <Text style={styles.label}>Account Status:</Text>
          <Text style={styles.value}>
            {systemAccess.is_active ? '✅ Active' : '❌ Inactive'}
          </Text>

          <Text style={styles.label}>Account Locked:</Text>
          <Text style={styles.value}>
            {systemAccess.is_locked ? '🔒 Yes' : '🔓 No'}
          </Text>

          <Text style={styles.label}>Notifications:</Text>
          <Text style={styles.value}>
            {systemAccess.enable_notification ? '🔔 Enabled' : '🔕 Disabled'}
          </Text>

          <Text style={styles.label}>Last Login:</Text>
          <Text style={styles.value}>
            {systemAccess.last_login_at
              ? new Date(systemAccess.last_login_at).toLocaleString()
              : 'Never'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f2f2f2',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    textAlign: 'center',
    color: 'red',
    marginTop: 20,
    fontSize: 16,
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

  username: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5, // For Android shadow
  },
  label: {
    fontWeight: 'bold',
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