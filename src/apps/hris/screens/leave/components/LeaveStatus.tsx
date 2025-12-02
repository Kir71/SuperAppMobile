import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator , Alert,Linking} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

interface LeaveStatusProps {
  currentYearBalances: any;
  selectedYear: number;
  leaves: any[];
  leaveHistoryLoading: boolean;
  profileLoading: boolean;
  onApplyLeave: () => void;
}

const LeaveStatus: React.FC<LeaveStatusProps> = ({
  currentYearBalances,
  selectedYear,
  leaves,
  leaveHistoryLoading,
  profileLoading,
  onApplyLeave,
}) => {
  
  const getStatusColor = (status: string) => {
        switch (status) {
        case 'approved': return '#4CAF50';
        case 'pending': return '#FF9800';
        case 'rejected': return '#F44336';
        default: return '#999';
        }
    };

  const getTierLabel = (tier: number) => {
        if (tier === 1) return "1st Level Approver";
        if (tier === 2) return "2nd Level Approver";

        return `${tier}th Level Approver`;
    };

  const getStatusText = (status: string) => {
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

  const handleAttachmentPress = async (url: string) => {
    try {
        const supported = await Linking.canOpenURL(url);
        
                if (supported) {
                await Linking.openURL(url);
                } else {
                Alert.alert(
                    'Cannot Open Link',
                    'Unable to open this attachment URL',
                    [{ text: 'OK' }]
                );
            }
        } catch (error) {
            Alert.alert(
            'Error',
            'Failed to open attachment. Please try again.',
            [{ text: 'OK' }]
            );
            console.error('Error opening URL:', error);
        }
    };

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
              <Text style={styles.summaryValue}>
                {currentYearBalances.total_entitled_days}
              </Text>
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
        onPress={onApplyLeave}
      >
        <Ionicons name="add-circle-outline" size={24} color="#fff" />
        <Text style={styles.applyButtonText}>Apply for Leave</Text>
      </TouchableOpacity>

      {/* Recent Leave Requests */}
      <View style={styles.historyCard}>
        <Text style={styles.sectionTitle}>Recent Leave Requests</Text>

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
                      <Ionicons name="document-outline" size={16} color="#666" />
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
                          {leave.status_name}
                        </Text>
                        {leave.approval_details.next_approvers.map((approver: any, index: number) => (
                          <View key={index} style={styles.approverCard}>
                            <View style={styles.approverInfo}>
                              
                              <View style={styles.approverDetails}>
                                <Text style={styles.approverName}>
                                  {approver.approver_name}
                                </Text>
                                <Text style={styles.approverType}>
                                  {getTierLabel(approver.tier_level)}
                                </Text>
                              </View>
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
                <TouchableOpacity 
                        style={styles.attachmentIndicator}
                        onPress={() => handleAttachmentPress(leave.attachment_url)}
                        activeOpacity={0.7}
                    >
                    <Ionicons name="attach" size={14} color="#007AFF" />
                    <Text style={styles.attachmentText}>Has attachment</Text>
                    <Ionicons name="open-outline" size={14} color="#007AFF" />
                </TouchableOpacity>

                )}
              </View>
            );
          })
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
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
  leaveTypeIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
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
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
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
});

export default LeaveStatus;