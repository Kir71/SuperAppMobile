import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform,Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
//import DateTimePicker from '@react-native-community/datetimepicker';
import RequestLeaveForm, { LeaveFormData } from '../../../../apps/hris/screens/leave/components/RequestLeaveForm';
import { useLeaveStore } from '../../store/leaveStore';

interface LeaveRequest {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'approved' | 'pending' | 'rejected';
  days: number;
}

interface LeaveEntitlement {
  type: string;
  total: number;
  used: number;
  remaining: number;
  color: string;
}



const LeaveScreen = () => {
  // Form states
  const [showForm, setShowForm] = useState(false);
  const [selectedTab, setSelectedTab] = useState("Leave Status");

  // Leave entitlements data
  const [entitlements] = useState<LeaveEntitlement[]>([
    { type: 'Annual Leave', total: 14, used: 2, remaining: 12, color: '#007AFF' },
    { type: 'Sick Leave', total: 14, used: 6, remaining: 8, color: '#FF9800' },
    { type: 'Personal Leave', total: 5, used: 2, remaining: 3, color: '#4CAF50' },
    { type: 'Emergency Leave', total: 3, used: 0, remaining: 3, color: '#F44336' },
  ]);

  // Leave history
  const [leaveHistory] = useState<LeaveRequest[]>([
    {
      id: '1',
      type: 'Annual Leave',
      startDate: 'Dec 25, 2024',
      endDate: 'Dec 26, 2024',
      status: 'approved',
      days: 2,
    },
    {
      id: '2',
      type: 'Sick Leave',
      startDate: 'Nov 15, 2024',
      endDate: 'Nov 15, 2024',
      status: 'pending',
      days: 1,
    },
    {
      id: '3',
      type: 'Personal Leave',
      startDate: 'Oct 10, 2024',
      endDate: 'Oct 11, 2024',
      status: 'approved',
      days: 2,
    },
    {
      id: '4',
      type: 'Annual Leave',
      startDate: 'Sep 5, 2024',
      endDate: 'Sep 8, 2024',
      status: 'rejected',
      days: 4,
    },
  ]);

  const tabsData = [
    { 
      name: "Leave Status", 
      image: require('../../../../shared/assets/image/leave-status-overview.png'),
      imageActive: require('../../../../shared/assets/image/leave-status-overview.png')
    },
    { 
      name: "Leave Entitlement", 
      image: require('../../../../shared/assets/image/leave-entitlement.png'),
      imageActive: require('../../../../shared/assets/image/leave-entitlement.png')
    },
    { 
      name: "Leave History", 
      image: require('../../../../shared/assets/image/leave-history.png'),
      imageActive: require('../../../../shared/assets/image/leave-history.png')
    },
  ];

  // Handle form submission from RequestLeaveForm component
  const handleLeaveSubmit = (leaveData: LeaveFormData) => {
    console.log('Leave submitted:', leaveData);
    
    Alert.alert(
      'Success',
      'Leave request submitted successfully!',
      [{ text: 'OK', onPress: () => setShowForm(false) }]
    );

    // Here you would typically send the data to your API
    // Example: await submitLeaveRequest(leaveData);
  };

  // Handle closing the form
  const handleCloseForm = () => {
    setShowForm(false);
  };
 

  const getStatusColor = (status: LeaveRequest['status']) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'rejected':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const getStatusText = (status: LeaveRequest['status']) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Render Leave Status Content
  const renderLeaveStatus = () => (
    <>

      {/* Apply Leave Button */}
      <TouchableOpacity
        style={styles.applyButton}
        onPress={() => setShowForm(true)}
      >
        <Ionicons name="add-circle-outline" size={24} color="#fff" />
        <Text style={styles.applyButtonText}>Apply for Leave</Text>
      </TouchableOpacity>

      {/* Recent Leave Requests */}
      <View style={styles.historyCard}>
        <Text style={styles.sectionTitle}>Recent Requests</Text>

        {leaveHistory.slice(0, 2).map((leave) => (
          <View key={leave.id} style={styles.leaveItem}>
            <View style={styles.leaveInfo}>
              <Text style={styles.leaveType}>{leave.type}</Text>
              <Text style={styles.leaveDates}>
                {leave.startDate} - {leave.endDate}
              </Text>
              <Text style={styles.leaveDays}>{leave.days} day(s)</Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(leave.status) + '20' },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(leave.status) },
                ]}
              >
                {getStatusText(leave.status)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </>
  );

  // Render Leave Entitlement Content
  const renderLeaveEntitlement = () => (
    <View style={styles.entitlementContainer}>
      <Text style={styles.sectionTitle}>Your Leave Entitlements</Text>
      
      {entitlements.map((item, index) => (
        <View key={index} style={styles.entitlementCard}>
          <View style={styles.entitlementHeader}>
            <Text style={styles.entitlementType}>{item.type}</Text>
            <Text style={[styles.entitlementRemaining, { color: item.color }]}>
              {item.remaining} days left
            </Text>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBar, 
                { 
                  width: `${(item.used / item.total) * 100}%`,
                  backgroundColor: item.color 
                }
              ]} 
            />
          </View>

          {/* Stats Row */}
          <View style={styles.entitlementStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total</Text>
              <Text style={styles.statValue}>{item.total}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Used</Text>
              <Text style={[styles.statValue, { color: item.color }]}>{item.used}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Remaining</Text>
              <Text style={[styles.statValue, { color: item.color }]}>{item.remaining}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  // Render Leave History Content
  const renderLeaveHistory = () => (
    <View style={styles.historyContainer}>
      <Text style={styles.sectionTitle}>Leave History</Text>
      
      {leaveHistory.map((leave) => (
        <View key={leave.id} style={styles.historyItemCard}>
          <View style={styles.historyItemHeader}>
            <Text style={styles.historyItemType}>{leave.type}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(leave.status) + '20' },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(leave.status) },
                ]}
              >
                {getStatusText(leave.status)}
              </Text>
            </View>
          </View>

          <View style={styles.historyItemDetails}>
            <View style={styles.historyDetailRow}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.historyDetailText}>
                {leave.startDate} - {leave.endDate}
              </Text>
            </View>
            <View style={styles.historyDetailRow}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.historyDetailText}>{leave.days} day(s)</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  // Request Leave Form
   if (showForm) {
    return (
      <RequestLeaveForm 
        onClose={handleCloseForm}
        onSubmit={handleLeaveSubmit}
      />
    );
  }

  // Main Screen
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setShowForm(false)}>
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leave Overview</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Top Selection Tabs with Icons */}
      <View style={styles.tabRow}>
        {tabsData.map((tab) => (
          <TouchableOpacity
            key={tab.name}
            style={[
              styles.tabButton,
              selectedTab === tab.name && styles.tabButtonActive,
            ]}
            onPress={() => setSelectedTab(tab.name)}
          >
            <Image
              source={selectedTab === tab.name ? tab.imageActive : tab.image}
              style={styles.tabImage}
            />
            
            {/* Text */}
            <Text
              style={[
                styles.tabText,
                selectedTab === tab.name && styles.tabTextActive,
              ]}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Conditional Rendering Based on Selected Tab */}
      <ScrollView style={styles.content}>
        {selectedTab === "Leave Status" && renderLeaveStatus()}
        {selectedTab === "Leave Entitlement" && renderLeaveEntitlement()}
        {selectedTab === "Leave History" && renderLeaveHistory()}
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffff',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 10,
    justifyContent: "space-between",
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",      // ← Centers icon and text horizontally
    justifyContent: "center",  // ← Centers content vertically
  },

  tabIcon: {
    marginBottom: 6,  // ← Space between icon and text
  },

  tabImage: {
    width: 40,
    height: 40,
    marginBottom: 2,
    resizeMode: 'contain',
  },

  tabText: {
    color: "#666",
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",  // ← Centers text
  },
  tabButtonActive: {
    backgroundColor: "#007AFF",
  },
  
  tabTextActive: {
    color: "#fff",
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  balanceLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  applyButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  leaveItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  leaveInfo: {
    flex: 1,
  },
  leaveType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  leaveDates: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  leaveDays: {
    fontSize: 12,
    color: '#999',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Entitlement Styles
  entitlementContainer: {
    flex: 1,
  },
  entitlementCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  entitlementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  entitlementType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  entitlementRemaining: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 15,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  entitlementStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  // History Styles
  historyContainer: {
    flex: 1,
  },
  historyItemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  historyItemType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  historyItemDetails: {
    gap: 8,
  },
  historyDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyDetailText: {
    fontSize: 14,
    color: '#666',
  },
  // Form Styles
  formContainer: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  durationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  durationChip: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
    alignItems: "center",
  },
  durationChipSelected: {
    backgroundColor: "#007AFF",
  },
  durationChipText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "500",
  },
  durationChipTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  dropdownButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    marginTop: 8,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  daysLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  daysValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LeaveScreen;