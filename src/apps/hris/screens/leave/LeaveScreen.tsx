import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import LeaveStatus from './components/LeaveStatus';
import { useLeaveStore } from '../../store/leaveStore';
import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 65;

type LeaveScreenRouteProp = RouteProp<MainTabParamList, 'Leave'>;
type LeaveNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Leave'>;

const LEAVE_TYPE_COLORS: Record<string, string> = {
  'ALL': '#007AFF',
  'ELL': '#f63b8fff',
  'MCC': '#FF9800',
  'HTL': '#F44336',
  'CLL': '#9C27B0',
  'PTL': '#4CAF50',
  'MAT': '#E91E63',
  'HAJ': '#00BCD4',
  'UL': '#FFC107',
  'SL': '#8B5CF6',
  'PL': '#10B981',
};

const LeaveScreen = () => {
  const route = useRoute<LeaveScreenRouteProp>();
  const navigation = useNavigation<any>();
  const [selectedTab, setSelectedTab] = useState(
    route.params?.initialTab || "Status"
  );
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (route.params?.initialTab) {
      setSelectedTab(route.params.initialTab);
    }
  }, [route.params?.initialTab]);

  const { user } = useAuthStore();
  const { 
    employee, 
    loading: profileLoading, 
    error: profileError,
    fetchProfile 
  } = useProfileStore();

  const { 
    leaves, 
    loading: leaveHistoryLoading, 
    error: leaveHistoryError, 
    fetchLeaves, 
  } = useLeaveStore();

  useEffect(() => {
    fetchProfile();
    if (user?.userId) {
      fetchLeaves(parseInt(user.userId, 10)); 
    }
  }, [user?.userId]);

  // Get leave data from profile
  const leaveBalances = employee?.leaveBalances || [];

  // Get current year balances
  const getCurrentYearBalances = () => {
    return leaveBalances.find(balance => balance.year === selectedYear) || 
           leaveBalances[0] || 
           null;
  };

  // Helper function to get leave type color
  const getLeaveTypeColor = (code: string): string => {
    if (!code) return '#999';
    // Normalize: trim whitespace and convert to uppercase
    const normalizedCode = code.trim().toUpperCase();
  
    return LEAVE_TYPE_COLORS[normalizedCode] || '#999';
  };

  const tabsData = [
    { 
      name: "Status", 
      image: require('../../../../shared/assets/image/leave_status_new.png'),
      imageActive: require('../../../../shared/assets/image/leave_status_new.png')
    },
    { 
      name: "Entitlement", 
      image: require('../../../../shared/assets/image/leave_balance.png'),
      imageActive: require('../../../../shared/assets/image/leave_balance.png')
    },
    { 
      name: "History", 
      image: require('../../../../shared/assets/image/leave-history.png'),
      imageActive: require('../../../../shared/assets/image/leave-history.png')
    },
  ];

  const handleApplyLeave = () => {
    try {
      // Get parent navigator (Stack Navigator)
      const parentNav = navigation.getParent();
      
      if (parentNav) {
        parentNav.navigate('RequestLeaveForm');
      } else {
        navigation.navigate('RequestLeaveForm');
      }
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'rejected': return '#F44336';
      default: return '#999';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Render Leave Entitlement Content
  const renderLeaveEntitlement = () => {
    if (profileLoading && leaveBalances.length === 0) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading entitlements...</Text>
        </View>
      );
    }

    if (profileError) {
      return (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#F44336" />
          <Text style={styles.errorText}>{profileError}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => fetchProfile()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const currentYearBalances = getCurrentYearBalances();

    if (!currentYearBalances || currentYearBalances.balances_array.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-outline" size={48} color="#999" />
          <Text style={styles.emptyText}>No leave entitlements found for {selectedYear}</Text>
        </View>
      );
    }

    return (
      <View style={styles.entitlementContainer} >
        <View style={styles.yearSelectorContainer}>
          <Text style={styles.sectionTitle}>Leave Entitlements</Text>
        </View>
        
        {currentYearBalances.balances_array.map((balance) => {
          const color = getLeaveTypeColor(balance.leave_type_code);
          const usagePercentage = balance.entitled_days > 0 
            ? (balance.used_days / balance.entitled_days) * 100 
            : 0;

          return (
            <View key={balance.id} style={styles.entitlementCard}>
              <View style={styles.entitlementHeader}>
                <View>
                  <Text style={styles.entitlementType}>{balance.leave_type_name}</Text>
                  <Text style={styles.entitlementCode}>({balance.leave_type_code})</Text>
                </View>
                <Text style={[styles.entitlementRemaining, { color }]}>
                  {balance.entitled_days} Entitled
                </Text>
              </View>

              <View style={styles.progressBarContainer}>
                <View 
                  style={[
                    styles.progressBar, 
                    { 
                      width: `${usagePercentage}%`,
                      backgroundColor: color 
                    }
                  ]} 
                />
              </View>

              {/* <View style={styles.entitlementStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Entitled</Text>
                  <Text style={styles.statValue}>{balance.entitled_days}</Text>
                </View>
                {/* <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Used</Text>
                  <Text style={[styles.statValue, { color }]}>
                    {balance.used_days}
                  </Text>
                </View> */}
                {/* <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Balance</Text>
                  <Text style={[styles.statValue, { color }]}>
                    {balance.balance_days}
                  </Text>
                </View> 
              </View> */}

              <View style={styles.entitlementFooter}>
                
                {balance.is_paid && (
                  <View style={styles.infoChip}>
                    <Ionicons name="cash-outline" size={12} color="#666" />
                    <Text style={styles.infoChipText}>Paid Leave</Text>
                  </View>
                )}
                {balance.requires_medical_cert && (
                  <View style={styles.infoChip}>
                    <Ionicons name="medical" size={12} color="#666" />
                    <Text style={styles.infoChipText}>Document Required</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}

        {/* <Text style={styles.lastUpdated}>
          Last updated: {new Date(currentYearBalances.last_calculated_at).toLocaleString()}
        </Text> */}
      </View>
    );
  };

  const getLeaveTypeDetails = (leaveTypeCode: string) => {
    const currentYearBalances = getCurrentYearBalances();
    if (!currentYearBalances) return null;
    
    return currentYearBalances.balances_array.find(
      balance => balance.leave_type_code === leaveTypeCode
    );
  };

  // Render Leave History Content
  const renderLeaveHistory = () => {
    return (
      <View style={styles.historyContainer} >
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>Leave History</Text>
        </View>
        
        {leaveHistoryLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading history...</Text>
          </View>
        ) : leaves.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={48} color="#999" />
            <Text style={styles.emptyText}>No leave history found</Text>
          </View>
        ) : (
          leaves.slice(0, 5).map((leave: any) => {
            const leaveTypeDetails = getLeaveTypeDetails(leave.type);
            const color = getLeaveTypeColor(leave.type);
            
            return (
              <View key={leave.id} style={styles.historyItemCard}>
                <View style={styles.historyItemHeader}>
                  <View style={styles.historyItemTitleContainer}>
                    <View style={[styles.leaveTypeIndicator, { backgroundColor: color }]} />
                    <View>
                      <Text style={styles.historyItemType}>
                        {leave?.leave_type_name || leave.type}
                      </Text>
                      <Text style={styles.historyItemCode}>({leave.type})</Text>
                    </View>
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
                  
                  {leaveTypeDetails && (
                    <View style={styles.historyEntitlementInfo}>
                      {leaveTypeDetails.is_paid && (
                        <View style={styles.historyInfoChip}>
                          <Ionicons name="cash-outline" size={12} color="#4CAF50" />
                          <Text style={styles.historyInfoChipText}>Paid</Text>
                        </View>
                      )}
                      {leaveTypeDetails.requires_medical_cert && (
                        <View style={styles.historyInfoChip}>
                          <Ionicons name="medical" size={12} color="#FF9800" />
                          <Text style={styles.historyInfoChipText}>Documents Required</Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leave Overview</Text>
        <View style={{ width: 22 }} />
      </View>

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
            <View style={selectedTab === tab.name ? styles.circleActive : styles.circle}>
              <Image
                source={selectedTab === tab.name ? tab.imageActive : tab.image}
                style={styles.tabImage}
                resizeMode="contain"
              />
            </View>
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

      <ScrollView style={styles.content}
      contentContainerStyle={styles.scrollContentContainer} >
        {selectedTab === "Status" && (
          <LeaveStatus
            currentYearBalances={getCurrentYearBalances()}
            selectedYear={selectedYear}
            leaves={leaves}
            leaveHistoryLoading={leaveHistoryLoading}
            profileLoading={profileLoading}
            onApplyLeave={handleApplyLeave}
          />
        )}
        {selectedTab === "Entitlement" && renderLeaveEntitlement()}
        {selectedTab === "History" && renderLeaveHistory()}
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
  scrollContentContainer: {
    paddingBottom: TAB_BAR_HEIGHT + 35, 
  },
  circle: {
    width: 55,
    height: 55,
    borderRadius: 25,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  circleActive: {
    width: 55,
    height: 55,
    borderRadius: 25,
    backgroundColor: "#1E3A8A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  backButton: { 
    width: 35, 
    height: 35, 
    justifyContent: 'center', 
    alignItems: 'center' 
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
    paddingVertical: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  tabImage: {
    width: 35,
    height: 35,
    marginBottom: 2,
    resizeMode: 'contain',
  },
  tabText: {
    color: "#666",
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
  tabButtonActive: {
    backgroundColor: "#007AFF",
  },
  tabTextActive: {
    color: "#fff",
    fontWeight: "700",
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
  yearSelectorContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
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
    marginBottom: 12,
  },
  entitlementType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  entitlementCode: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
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
    marginBottom: 15,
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
  entitlementFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  infoChipText: {
    fontSize: 11,
    color: '#666',
  },
  lastUpdated: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  historyContainer: {
    flex: 1,
  },
  historyHeader: {
    marginBottom: 15,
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
  historyItemCode: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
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
  historyItemTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leaveTypeIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
  historyEntitlementInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  historyInfoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  historyInfoChipText: {
    fontSize: 11,
    color: '#666',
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
  },
});

export default LeaveScreen;