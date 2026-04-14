import React, { useState, useRef, useEffect } from 'react';
import {View,Text,StyleSheet,TouchableOpacity,ActivityIndicator,Alert,Linking,Modal,ScrollView,Animated,Dimensions,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLeaveStore } from '../../../store/leaveStore'

const SCREEN_HEIGHT = Dimensions.get('window').height;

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

interface LeaveStatusProps {
  currentYearBalances: any;
  selectedYear: number;
  leaves: any[];
  leaveHistoryLoading: boolean;
  profileLoading: boolean;
  onApplyLeave: () => void;
  onWithdrawSuccess?: () => void;
}

const LeaveStatus: React.FC<LeaveStatusProps> = ({
  currentYearBalances,
  selectedYear,
  leaves,
  leaveHistoryLoading,
  profileLoading,
  onApplyLeave,
  onWithdrawSuccess,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const { withdrawLeave, submitting, fetchLeaves } = useLeaveStore();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'rejected': return '#F44336';
      case 'withdrawn': return '#a3a3a3';
      default: return '#999';
    }
  };

  const getTierLabel = (tier: number) => {
    if (tier === 1) return '1st Level Approver';
    if (tier === 2) return '2nd Level Approver';
    if (tier === 3) return '3rd Level Approver';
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
        Alert.alert('Cannot Open Link', 'Unable to open this attachment URL', [{ text: 'OK' }]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open attachment. Please try again.', [{ text: 'OK' }]);
    }
  };

  const canWithdraw = (leave: any): boolean => {
    if (leave.status !== 'pending') return false;
    const history = leave.approval_details?.approval_history || [];
    return history.length === 0;
  };

  const handleWithdraw = async () => {
  if (!selectedLeave) return;

  Alert.alert(
    'Withdraw Leave',
    'Are you sure you want to withdraw this leave request?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Withdraw',
        style: 'destructive',
        onPress: async () => {
          try {
            await withdrawLeave(selectedLeave.id);
            closeModal();

            const employeeId = selectedLeave.employee_id || leaves[0]?.employee_id;
            if (employeeId) {
              await fetchLeaves(employeeId);
            }
            Alert.alert('Success', 'Leave request withdrawn successfully.');
            onWithdrawSuccess?.();
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to withdraw leave request.');
          }
        },
      },
    ]
  );
};

  // const openLeaveDetail = (leave: any) => {
  //   setSelectedLeave(leave);
  //   setModalVisible(true);
  // };
  const openLeaveDetail = (leave: any) => {
    setSelectedLeave(leave);
    // Show modal immediately (backdrop appears instantly), then slide sheet up
    setModalVisible(true);
    slideAnim.setValue(SCREEN_HEIGHT);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 14,
    }).start();
  };

  // const closeModal = () => {
  //   setModalVisible(false);
  //   setSelectedLeave(null);
  // };
  const closeModal = () => {
    // Slide sheet down, then hide modal
    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedLeave(null);
    });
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
      {/* Apply Leave Button */}
      <TouchableOpacity style={styles.applyButton} onPress={onApplyLeave}>
        <Ionicons name="add-circle-outline" size={24} color="#fff" />
        <Text style={styles.applyButtonText}>Apply Leave</Text>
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
          leaves.slice(0, 5).map((leave: any) => {
            const color = LEAVE_TYPE_COLORS[leave.type] || '#999';
            const statusColor = getStatusColor(leave.status);
            const approverName =
              leave.approval_details?.next_approvers?.[0]?.approver_name || null;
            const isFullyApproved = leave.approval_details?.is_fully_approved;

            const subtitleParts: string[] = [`${leave.startDate} · ${leave.days} day(s)`];
            if (isFullyApproved) {
              subtitleParts.push('Fully approved');
            } else if (approverName) {
              const prefix = leave.status === 'rejected' ? 'Rejected by' : 'Waiting:';
              subtitleParts.push(`${prefix} ${approverName}`);
            }

            return (
              <TouchableOpacity
                key={leave.id}
                style={[styles.leaveRow, { borderLeftColor: color }]}
                activeOpacity={0.7}
                onPress={() => openLeaveDetail(leave)}
              >
                {/* Left: type + subtitle */}
                <View style={styles.rowMain}>
                  <View style={styles.rowTop}>
                    <Text style={styles.rowType} numberOfLines={1}>
                      {leave.leave_type_name || leave.type}
                    </Text>
                    <Text style={styles.rowCode}>({leave.type})</Text>
                  </View>
                  <Text style={styles.rowSubtitle} numberOfLines={1}>
                    {subtitleParts.join(' · ')}
                  </Text>
                </View>

                {/* Right: status badge + attachment icon */}
                <View style={styles.rowRight}>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {getStatusText(leave.status)}
                    </Text>
                  </View>
                  {leave.attachment_url && (
                    <Ionicons name="attach" size={14} color="#007AFF" />
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Leave Detail Bottom Sheet Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} onPress={closeModal} />
          {/* Sheet: slides up via Animated */}
          <Animated.View
            style={[styles.modalSheet, { transform: [{ translateY: slideAnim }] }]}
          >
            {/* Handle bar */}
            <View style={styles.handleBar} />
 
            {selectedLeave && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.modalHeader}>
                  <View
                    style={[
                      styles.modalTypeIcon,
                      { backgroundColor: (LEAVE_TYPE_COLORS[selectedLeave.type] || '#999') + '20' },
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={22}
                      color={LEAVE_TYPE_COLORS[selectedLeave.type] || '#999'}
                    />
                  </View>
                  <View style={styles.modalHeaderText}>
                    <Text style={styles.modalTitle}>
                      {selectedLeave.leave_type_name || selectedLeave.type}
                    </Text>
                    <Text style={styles.modalSubtitle}>({selectedLeave.type})</Text>
                  </View>
                  <View
                    style={[
                      styles.modalStatusBadge,
                      { backgroundColor: getStatusColor(selectedLeave.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalStatusText,
                        { color: getStatusColor(selectedLeave.status) },
                      ]}
                    >
                      {getStatusText(selectedLeave.status)}
                    </Text>
                  </View>
                </View>
 
                {/* Divider */}
                <View style={styles.divider} />
 
                {/* Leave Details */}
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>Start Date</Text>
                  <Text style={styles.fieldValue}>{selectedLeave.startDate}</Text>
                </View>
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>End Date</Text>
                  <Text style={styles.fieldValue}>{selectedLeave.endDate}</Text>
                </View>
                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>Duration</Text>
                  <Text style={styles.fieldValue}>{selectedLeave.days} day(s)</Text>
                </View>
                {selectedLeave.reason ? (
                  <View style={styles.fieldRow}>
                    <Text style={styles.fieldLabel}>Reason</Text>
                    <Text style={[styles.fieldValue, { flex: 1.5, textAlign: 'right' }]}>
                      {selectedLeave.reason}
                    </Text>
                  </View>
                ) : null}
                {selectedLeave.leave_address ? (
                  <View style={styles.fieldRow}>
                    <Text style={styles.fieldLabel}>Address</Text>
                    <Text style={[styles.fieldValue, { flex: 1.5, textAlign: 'right' }]}>
                      {selectedLeave.leave_address}
                    </Text>
                  </View>
                ) : null}
 
                {/* Approval Section */}
                {selectedLeave.approval_details && (
                  <>
                    <View style={styles.divider} />
                    <Text style={styles.sectionLabel}>Approval Status</Text>
 
                    {/* Progress bar */}
                    <View style={styles.progressRow}>
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            {
                              width: selectedLeave.approval_details.approval_progress,
                              backgroundColor: LEAVE_TYPE_COLORS[selectedLeave.type] || '#007AFF',
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.progressLabel}>
                        {selectedLeave.approval_details.approval_progress}
                      </Text>
                    </View>
 
                    {/* Fully approved */}
                    {selectedLeave.approval_details.is_fully_approved ? (
                      <View style={styles.fullyApprovedBanner}>
                        <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                        <Text style={styles.fullyApprovedText}>Fully Approved</Text>
                      </View>
                    ) : (
                      selectedLeave.approval_details.next_approvers?.length > 0 && (
                        <>
                          <Text style={styles.approverSectionLabel}>
                            {selectedLeave.status_name || 'Pending Approver'}
                          </Text>
                          {selectedLeave.approval_details.next_approvers.map(
                            (approver: any, index: number) => (
                              <View key={index} style={styles.approverRow}>
                                <View style={styles.approverAvatar}>
                                  <Text style={styles.approverAvatarText}>
                                    {approver.approver_name
                                      ?.split(' ')
                                      .slice(0, 2)
                                      .map((n: string) => n[0])
                                      .join('')}
                                  </Text>
                                </View>
                                <View>
                                  <Text style={styles.approverName}>
                                    {approver.approver_name}
                                  </Text>
                                  <Text style={styles.approverTier}>
                                    {getTierLabel(approver.tier_level)}
                                  </Text>
                                </View>
                              </View>
                            )
                          )}
                        </>
                      )
                    )}
                  </>
                )}
 
                {/* Attachment */}
                {selectedLeave.attachment_url && (
                  <>
                    <View style={styles.divider} />
                    <TouchableOpacity
                      style={styles.attachmentButton}
                      onPress={() => handleAttachmentPress(selectedLeave.attachment_url)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="attach" size={16} color="#007AFF" />
                      <Text style={styles.attachmentButtonText}>View Attachment</Text>
                      <Ionicons name="open-outline" size={14} color="#007AFF" />
                    </TouchableOpacity>
                  </>
                )}

                {/* Withdraw Button - only show if no approver has acted yet */}
                  {selectedLeave && canWithdraw(selectedLeave) && (
                    <TouchableOpacity
                      style={styles.withdrawButton}
                      onPress={handleWithdraw}
                      activeOpacity={0.7}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={styles.withdrawButtonText}>Withdraw Request</Text>
                      )}
                    </TouchableOpacity>
                  )}

 
                {/* Close Button */}
                <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </Modal>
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
    marginBottom: 15 
  },

  summaryStats: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    alignItems: 'center' 
  },

  summaryItem: { 
    alignItems: 'center', 
    flex: 1 
  },

  summaryValue: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#007AFF' 
  },

  summaryLabel: {
     fontSize: 12, 
    color: '#666', 
    marginTop: 5 
  },

  summaryDivider: { 
    width: 1, 
    height: 40, 
    backgroundColor: '#e0e0e0' 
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

  // ── History card ───────────────────────────────────────────────────────────
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
  },

  // ── Compact leave row ──────────────────────────────────────────────────────
  leaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fafafa',
    borderWidth: 0.5,
    borderColor: '#e8e8e8',
    borderRadius: 8,
    borderLeftWidth: 3,
    padding: 10,
    marginBottom: 8,
  },
  rowMain: {
    flex: 1,
    minWidth: 0,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  rowType: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    flexShrink: 1,
  },
  rowCode: {
    fontSize: 11,
    color: '#999',
  },
  rowSubtitle: {
    fontSize: 11,
    color: '#666',
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // ── Modal bottom sheet ─────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },

  // ── Modal header ───────────────────────────────────────────────────────────
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  modalTypeIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderText: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  modalStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  modalStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ── Divider ────────────────────────────────────────────────────────────────
  divider: {
    height: 0.5,
    backgroundColor: '#f0f0f0',
    marginVertical: 14,
  },

  // ── Field rows ─────────────────────────────────────────────────────────────
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 7,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f5f5f5',
  },
  fieldLabel: {
    fontSize: 13,
    color: '#888',
    flex: 1,
  },
  fieldValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
    textAlign: 'right',
  },

  // ── Approval section ───────────────────────────────────────────────────────
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    minWidth: 40,
  },
  approverSectionLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
    fontWeight: '500',
  },
  approverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  approverAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E3F0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  approverAvatarText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#007AFF',
  },
  approverName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  approverTier: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  fullyApprovedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 8,
  },
  fullyApprovedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4CAF50',
  },

  // ── Attachment ─────────────────────────────────────────────────────────────
  attachmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: '#007AFF',
    marginBottom: 4,
  },
  attachmentButtonText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
  },

  withdrawButton: {
    marginTop: 12,
    backgroundColor: '#FF3B30',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  withdrawButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  closeButton: {
    marginTop: 12,
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f5f5f5',
    marginBottom: 8,
  },
});

export default LeaveStatus;