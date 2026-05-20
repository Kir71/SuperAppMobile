import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../../shared/navigation/StackNavigator';
import { useDirectoryStore } from '../../store/directoryStores';
import { EmployeeDirectory } from '../../../../shared/services/api';
import AppHeader from '../../../../shared/components/ui/AppHeader';

type DirectoryNavigationProp = NativeStackNavigationProp<RootStackParamList, 'DirectoryScreen'>;

// Helper functions
const getInitials = (firstName: string, lastName: string): string => {
  const firstInitial = firstName?.charAt(0).toUpperCase() || '';
  const lastInitial = lastName?.charAt(0).toUpperCase() || '';
  return `${firstInitial}${lastInitial}`;
};

const getColorFromName = (name: string): string => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
    '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
    '#F8B739', '#52B788', '#E63946', '#A8DADC'
  ];
  
  const charCodeSum = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return colors[charCodeSum % colors.length];
};

const DirectoryScreen = () => {
  const navigation = useNavigation<DirectoryNavigationProp>();
  const [searchQuery, setSearchQuery] = React.useState('');
  const normalizedQuery = searchQuery.toLowerCase();
  
  // Get data from store
  const { employees, isLoading, error, fetchEmployees } = useDirectoryStore();

  // Fetch employees when component mounts
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Filter employees based on search query
  const filteredEmployees = employees.filter((employee) => {
    const fullName = `${employee.first_name ?? ''} ${employee.last_name ?? ''}`.toLowerCase();
    const department = (employee.department_name ?? '').toLowerCase();
    const jobTitle = (employee.job_title ?? '').toLowerCase();
    const email = (employee.email ?? '').toLowerCase();
    const employeeNo = (employee.employee_no ?? '').toLowerCase();

    return (
      fullName.includes(normalizedQuery) ||
      department.includes(normalizedQuery) ||
      jobTitle.includes(normalizedQuery) ||
      email.includes(normalizedQuery) ||
      employeeNo.includes(normalizedQuery)
    );
  });

  const renderEmployee = ({ item }: { item: EmployeeDirectory }) => {
    const initials = getInitials(item.first_name, item.last_name);
    const backgroundColor = getColorFromName(`${item.first_name} ${item.last_name}`);
    
    return (
      <View style={styles.employeeCard}>
        {/* Avatar with fallback to initials */}
        {item.img_url ? (
          <Image 
            source={{ uri: item.img_url }} 
            style={styles.avatar} 
          />
        ) : (
          <View style={[styles.avatar, styles.avatarInitials, { backgroundColor }]}>
            <Text style={styles.initialsText}>{item.employee_no}</Text>
          </View>
        )}
        
        <View style={styles.employeeInfo}>
          <Text style={styles.employeeName}>
            {item.first_name} {item.last_name}
          </Text>
          <Text style={styles.employeePosition}>{item.job_title}</Text>
          <Text style={styles.employeeDepartment}>
            {item.department_name} 
          </Text>
          
          <View style={styles.contactInfo}>
            <View style={styles.contactRow}>
              <Ionicons name="mail-outline" size={16} color="#666" />
              <Text style={styles.contactText}>{item.email}</Text>
            </View>
            {/* <View style={styles.contactRow}>
              <Ionicons name="person-outline" size={16} color="#666" />
              <Text style={styles.contactText}>{item.manager_name}</Text>
            </View> */}
          </View>
        </View>
      </View>
    );
  };



  return (
    <SafeAreaView style={styles.container}>
      <AppHeader
        title="Directory"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search employees..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading employees...</Text>
        </View>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchEmployees}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Employee List */}
      {!isLoading && !error && (
        <>
          <Text style={styles.resultCount}>
            {filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''} found
          </Text>
          <FlatList
            data={filteredEmployees}
            renderItem={renderEmployee}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No employees found</Text>
              </View>
            }
          />
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  placeholder: {
    width: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 15,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  resultCount: {
    paddingHorizontal: 15,
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  listContainer: {
    padding: 15,
  },

  employeeCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarInitials: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  employeeInfo: {
    flex: 1,
    marginLeft: 15,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  employeePosition: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  employeeDepartment: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  contactInfo: {
    marginTop: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
});

export default DirectoryScreen;
