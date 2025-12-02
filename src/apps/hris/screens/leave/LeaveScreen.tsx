import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator,Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation,RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import RequestLeaveForm from '../../../../apps/hris/screens/leave/components/RequestLeaveForm';
import { useLeaveStore } from '../../store/leaveStore';
import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator'; 

type LeaveScreenRouteProp = RouteProp<MainTabParamList, 'Leave'>;
type LeaveNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Leave'>;

const LEAVE_TYPE_COLORS: Record<string, string> = {
  'AL': '#007AFF',
  'ML': '#FF9800',
  'HL': '#F44336',
  'CL': '#9C27B0',
  'PAT': '#4CAF50',
  'MAT': '#E91E63',
  'HAJ': '#00BCD4',
  'UL': '#FFC107',
};

const LeaveScreen = () => {
  const route = useRoute<LeaveScreenRouteProp>();
  const navigation = useNavigation<LeaveNavigationProp>();
  const [selectedTab, setSelectedTab] = useState(
    route.params?.initialTab || "Leave Status"
  );
  const [showForm, setShowForm] = useState(false);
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
  const leaveEntitlements = employee?.leaveEntitlements || [];

  // Get current year balances
  const getCurrentYearBalances = () => {
    return leaveBalances.find(balance => balance.year === selectedYear) || 
           leaveBalances[0] || 
           null;
  };

  const tabsData = [
    { 
      name: "Status", 
      image: require('../../../../shared/assets/image/leave-status-overview.png'),
      imageActive: require('../../../../shared/assets/image/leave-status-overview.png')
    },
    { 
      name: "Entitlement", 
      image: require('../../../../shared/assets/image/leave-entitlement.png'),
      imageActive: require('../../../../shared/assets/image/leave-entitlement.png')
    },
    { 
      name: "History", 
      image: require('../../../../shared/assets/image/leave-history.png'),
      imageActive: require('../../../../shared/assets/image/leave-history.png')
    },
  ];


  const handleCloseForm = () => {
    setShowForm(false);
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

  // Render Leave Status Content
  const renderLeaveStatus = () => {
  const currentYearBalances = getCurrentYearBalances();

  if (profileLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading leave data...</Text>
      </View>
    );
  }

  return (
    <>
      {/* Summary Card */}
      {currentYearBalances && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Leave Summary {selectedYear}</Text>
          <View style={styles.summaryStats}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{currentYearBalances.total_entitled_days}</Text>
              <Text style={styles.summaryLabel}>Total Entitled</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: '#FF9800' }]}>
                {currentYearBalances.total_used_days}
              </Text>
              <Text style={styles.summaryLabel}>Used</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>
                {currentYearBalances.total_balance_days}
              </Text>
              <Text style={styles.summaryLabel}>Remaining</Text>
            </View>
          </View>
        </View>
      )}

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

        {leaveHistoryLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#007AFF" />
          </View>
        ) : leaves.length === 0 ? (
          <Text style={styles.emptyText}>No leave requests yet</Text>
        ) : (
          leaves.slice(0, 3).map((leave: any) => {
            const color = LEAVE_TYPE_COLORS[leave.type] || '#999';
            
            return (
              <View key={leave.id} style={styles.recentLeaveCard}>
                {/* Header with Leave Type and Status */}
                <View style={styles.recentLeaveHeader}>
                  <View style={styles.recentLeaveTypeContainer}>
                    <View style={[styles.leaveTypeIndicator, { backgroundColor: color }]} />
                    <View>
                      <Text style={styles.recentLeaveType}>
                        {leave.leave_type_name || leave.type}
                      </Text>
                      <Text style={styles.recentLeaveCode}>({leave.type})</Text>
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

                {/* Date and Days Info */}
                <View style={styles.recentLeaveInfo}>
                  <View style={styles.recentInfoRow}>
                    <Ionicons name="calendar-outline" size={16} color="#666" />
                    <Text style={styles.recentInfoText}>
                      {leave.startDate} - {leave.endDate}
                    </Text>
                  </View>
                  <View style={styles.recentInfoRow}>
                    <Ionicons name="time-outline" size={16} color="#666" />
                    <Text style={styles.recentInfoText}>{leave.days} day(s)</Text>
                  </View>
                </View>

                {/* Approval Status Section */}
                {leave.approval_details && (
                  <View style={styles.approvalSection}>
                    <View style={styles.approvalHeader}>
                      <Ionicons name="person-outline" size={16} color="#666" />
                      <Text style={styles.approvalTitle}>Approval Status</Text>
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.approvalProgressContainer}>
                      <View style={styles.approvalProgressBar}>
                        <View 
                          style={[
                            styles.approvalProgressFill,
                            { 
                              width: leave.approval_details.approval_progress,
                              backgroundColor: color 
                            }
                          ]}
                        />
                      </View>
                      <Text style={styles.approvalProgressText}>
                        {leave.approval_details.approval_progress}
                      </Text>
                    </View>

                    {/* Next Approver Info */}
                    {leave.approval_details.next_approvers && 
                     leave.approval_details.next_approvers.length > 0 && (
                      <View style={styles.nextApproverContainer}>
                        <Text style={styles.nextApproverLabel}>
                          Pending Approval From:
                        </Text>
                        {leave.approval_details.next_approvers.map((approver: any, index: number) => (
                          <View key={index} style={styles.approverCard}>
                            <View style={styles.approverInfo}>
                              <Ionicons name="person-circle-outline" size={20} color={color} />
                              <View style={styles.approverDetails}>
                                <Text style={styles.approverName}>
                                  {approver.approver_name}
                                </Text>
                                <Text style={styles.approverType}>
                                  {approver.approver_type}
                                </Text>
                              </View>
                            </View>
                            <View style={[styles.tierBadge, { backgroundColor: color + '20' }]}>
                              <Text style={[styles.tierText, { color }]}>
                                Tier {approver.tier_level}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* Fully Approved Status */}
                    {leave.approval_details.is_fully_approved && (
                      <View style={styles.fullyApprovedBanner}>
                        <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                        <Text style={styles.fullyApprovedText}>
                          Fully Approved
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {/* Attachment Indicator */}
                {leave.attachment_url && (
                  <View style={styles.attachmentIndicator}>
                    <Ionicons name="attach" size={14} color="#666" />
                    <Text style={styles.attachmentText}>Has attachment</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>
    </>
  );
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
      <View style={styles.entitlementContainer}>
        <View style={styles.yearSelectorContainer}>
          <Text style={styles.sectionTitle}>Leave Entitlements</Text>
          
        </View>
        
        {currentYearBalances.balances_array.map((balance) => {
          const color = LEAVE_TYPE_COLORS[balance.leave_type_code] || '#999';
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
                  {balance.balance_days} days left
                </Text>
              </View>

              {/* Progress Bar */}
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

              {/* Stats Row */}
              <View style={styles.entitlementStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Entitled</Text>
                  <Text style={styles.statValue}>{balance.entitled_days}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Used</Text>
                  <Text style={[styles.statValue, { color }]}>
                    {balance.used_days}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Balance</Text>
                  <Text style={[styles.statValue, { color }]}>
                    {balance.balance_days}
                  </Text>
                </View>
              </View>

              {/* Additional Info */}
              <View style={styles.entitlementFooter}>
                {balance.requires_medical_cert && (
                  <View style={styles.infoChip}>
                    <Ionicons name="medical" size={12} color="#666" />
                    <Text style={styles.infoChipText}>MC Required</Text>
                  </View>
                )}
                {balance.is_paid && (
                  <View style={styles.infoChip}>
                    <Ionicons name="cash-outline" size={12} color="#666" />
                    <Text style={styles.infoChipText}>Paid Leave</Text>
                  </View>
                )}
                <View style={styles.infoChip}>
                  <Ionicons name="calendar-outline" size={12} color="#666" />
                  <Text style={styles.infoChipText}>Max {balance.max_consecutive_days} days</Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* Last Updated */}
        <Text style={styles.lastUpdated}>
          Last updated: {new Date(currentYearBalances.last_calculated_at).toLocaleString()}
        </Text>
      </View>
    );
  };

   // Helper function to get leave type details
  const getLeaveTypeDetails = (leaveTypeCode: string) => {
    const currentYearBalances = getCurrentYearBalances();
    if (!currentYearBalances) return null;
    
    return currentYearBalances.balances_array.find(
      balance => balance.leave_type_code === leaveTypeCode
    );
  };

  // Render Leave History Content
  const renderLeaveHistory = () => {
    // Get all years for the year selector
    const availableYears = leaveBalances.map(balance => balance.year);
    
    return (
      <View style={styles.historyContainer}>
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>Leave History</Text>
          {}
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
          leaves.map((leave: any) => {
            // Get leave type details from entitlements
            const leaveTypeDetails = getLeaveTypeDetails(leave.type);
            const color = LEAVE_TYPE_COLORS[leave.type] || '#999';
            
            return (
              <View key={leave.id} style={styles.historyItemCard}>
                <View style={styles.historyItemHeader}>
                  <View style={styles.historyItemTitleContainer}>
                    <View style={[styles.leaveTypeIndicator, { backgroundColor: color }]} />
                    <View>
                      <Text style={styles.historyItemType}>
                        {leaveTypeDetails?.leave_type_name || leave.type}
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
                  
                  {/* Show entitlement details if available */}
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
                          <Text style={styles.historyInfoChipText}>MC Required</Text>
                        </View>
                      )}
                      <View style={styles.historyInfoChip}>
                        <Ionicons name="albums-outline" size={12} color="#666" />
                        <Text style={styles.historyInfoChipText}>
                          Max {leaveTypeDetails.max_consecutive_days} days
                        </Text>
                      </View>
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

 if (showForm) {
    return (
      <RequestLeaveForm 
        onClose={handleCloseForm} // ✅ FIXED: only keep onClose
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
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

      <ScrollView style={styles.content}>
        {selectedTab === "Status" && renderLeaveStatus()}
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
  circle: {
    width: 55,
    height: 55,
    borderRadius: 25, // makes it a circle
    backgroundColor: "#E2E8F0", // light gray
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  circleActive: {
    width: 55,
    height: 55,
    borderRadius: 25,
    backgroundColor: "#1E3A8A", // active blue
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  // tabImage: {
  //   width: 28,
  //   height: 28,
  // },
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
  summaryCard: {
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
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e0e0e0',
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
  yearSelectorContainer: {
    marginBottom: 20,
  },
  yearSelector: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 10,
  },
  yearButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  yearButtonActive: {
    backgroundColor: '#007AFF',
  },
  yearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  yearButtonTextActive: {
    color: '#fff',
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
   yearButtonSmall: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  yearButtonTextSmall: {
    fontSize: 13,
    fontWeight: '600',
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
  recentLeaveCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  recentLeaveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recentLeaveTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recentLeaveType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  recentLeaveCode: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  recentLeaveInfo: {
    gap: 8,
    marginBottom: 12,
  },
  recentInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recentInfoText: {
    fontSize: 14,
    color: '#666',
  },

  // Approval Section Styles
  approvalSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  approvalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  approvalTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  approvalProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  approvalProgressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  approvalProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  approvalProgressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    minWidth: 45,
  },

   nextApproverContainer: {
    marginTop: 8,
  },
  nextApproverLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  approverCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  approverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  approverDetails: {
    flex: 1,
  },
  approverName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  approverType: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  tierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tierText: {
    fontSize: 11,
    fontWeight: '600',
  },

  fullyApprovedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  fullyApprovedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4CAF50',
  },

  // Attachment Indicator
  attachmentIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  attachmentText: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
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