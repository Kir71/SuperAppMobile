import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity,TextInput,ScrollView} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';

interface Staff {
  id: string;
  name: string;
  department: string;
  position: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  status: 'on-leave' | 'upcoming-leave';
  avatar: string;
}

type StaffStatusNavigationProp = BottomTabNavigationProp<MainTabParamList, 'StaffStatus'>;

const StaffStatusScreen = () => {
  const navigation = useNavigation<StaffStatusNavigationProp>();
  
  // States
  const [selectedTab, setSelectedTab] = useState<'current' | 'upcoming'>('current');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');

  // Mock data
  const [staffList] = useState<Staff[]>([
    {
      id: '1',
      name: 'John Smith',
      department: 'Engineering',
      position: 'Senior Developer',
      leaveType: 'Annual Leave',
      startDate: 'Nov 24, 2024',
      endDate: 'Nov 26, 2024',
      status: 'on-leave',
      avatar: 'https://i.pravatar.cc/150?img=1',
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      department: 'Marketing',
      position: 'Marketing Manager',
      leaveType: 'Sick Leave',
      startDate: 'Nov 24, 2024',
      endDate: 'Nov 24, 2024',
      status: 'on-leave',
      avatar: 'https://i.pravatar.cc/150?img=2',
    },
    {
      id: '3',
      name: 'Mike Davis',
      department: 'Sales',
      position: 'Sales Executive',
      leaveType: 'Annual Leave',
      startDate: 'Dec 01, 2024',
      endDate: 'Dec 05, 2024',
      status: 'upcoming-leave',
      avatar: 'https://i.pravatar.cc/150?img=3',
    },
    {
      id: '4',
      name: 'Emily Brown',
      department: 'HR',
      position: 'HR Specialist',
      leaveType: 'Personal Leave',
      startDate: 'Dec 10, 2024',
      endDate: 'Dec 12, 2024',
      status: 'upcoming-leave',
      avatar: 'https://i.pravatar.cc/150?img=4',
    },
    {
      id: '5',
      name: 'David Wilson',
      department: 'Engineering',
      position: 'Junior Developer',
      leaveType: 'Annual Leave',
      startDate: 'Dec 15, 2024',
      endDate: 'Dec 20, 2024',
      status: 'upcoming-leave',
      avatar: 'https://i.pravatar.cc/150?img=5',
    },
  ]);

  const departments = ['All', 'Engineering', 'Marketing', 'Sales', 'HR'];
  
  const totalStaff = 27;
  const currentlyOnLeave = staffList.filter(s => s.status === 'on-leave').length;

  // Filter logic
  const filteredStaff = staffList.filter((staff) => {
    const matchesTab = staff.status === (selectedTab === 'current' ? 'on-leave' : 'upcoming-leave');
    const matchesSearch = 
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment = selectedDepartment === 'All' || staff.department === selectedDepartment;
    
    return matchesTab && matchesSearch && matchesDepartment;
  });

  const renderStaffCard = ({ item }: { item: Staff }) => (
    <View style={styles.staffCard}>
      <Image source={{ uri: item.avatar }} style={styles.avatar} />
      <View style={styles.staffInfo}>
        <Text style={styles.staffName}>{item.name}</Text>
        <Text style={styles.staffPosition}>{item.position}</Text>
        <Text style={styles.staffDepartment}>{item.department}</Text>
        
        <View style={styles.leaveDetails}>
          <View style={styles.leaveRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.leaveText}>
              {item.startDate} - {item.endDate}
            </Text>
          </View>
          <View style={styles.leaveTypeTag}>
            <Text style={styles.leaveTypeText}>{item.leaveType}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Staff Status</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Tab Selector */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'current' && styles.tabActive]}
            onPress={() => setSelectedTab('current')}
          >
            <Text style={[styles.tabText, selectedTab === 'current' && styles.tabTextActive]}>
              Currently on Leave
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'upcoming' && styles.tabActive]}
            onPress={() => setSelectedTab('upcoming')}
          >
            <Text style={[styles.tabText, selectedTab === 'upcoming' && styles.tabTextActive]}>
              Upcoming Leave
            </Text>
          </TouchableOpacity>
        </View>

        {/* Branch Staff Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Branch Staff Status</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{totalStaff}</Text>
              <Text style={styles.statLabel}>Total Staff</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#FF9800' }]}>{currentlyOnLeave}</Text>
              <Text style={styles.statLabel}>Currently on Leave</Text>
            </View>
          </View>
        </View>

        {/* Staff Leave Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Staff Leave Status</Text>
          
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search staff..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Department Filter */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.filterContainer}
          >
            {departments.map((dept) => (
              <TouchableOpacity
                key={dept}
                style={[
                  styles.filterChip,
                  selectedDepartment === dept && styles.filterChipActive
                ]}
                onPress={() => setSelectedDepartment(dept)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedDepartment === dept && styles.filterChipTextActive
                  ]}
                >
                  {dept}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Staff List */}
          <FlatList
            data={filteredStaff}
            renderItem={renderStaffCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No staff found</Text>
              </View>
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
    width: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffff',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  section: {
    marginHorizontal: 15,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterContainer: {
    marginBottom: 15,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#666',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  staffCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  staffInfo: {
    flex: 1,
    marginLeft: 15,
  },
  staffName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  staffPosition: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  staffDepartment: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  leaveDetails: {
    marginTop: 4,
  },
  leaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  leaveText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 6,
  },
  leaveTypeTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  leaveTypeText: {
    fontSize: 11,
    color: '#1976D2',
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

export default StaffStatusScreen;