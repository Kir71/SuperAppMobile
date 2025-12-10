import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ActivityIndicator, ScrollView, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';
import { useNotificationStore, Notification } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authstores';
import { useLeaveStore, Leave } from '../../store/leaveStore';

type NotificationsNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Notifications'>;

const NotificationsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NotificationsNavigationProp>();
  const [selectedTab, setSelectedTab] = React.useState<'notifications' | 'inbox'>('notifications');
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<Notification | null>(null);
  const [leaveDetails, setLeaveDetails] = useState<Leave | null>(null);
  const [loadingLeave, setLoadingLeave] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const { leaves, fetchLeaves,fetchLeaveById, loading: leaveLoading } = useLeaveStore(); 

  const { 
    notifications, 
    loading, 
    error, 
    fetchNotifications, 
    markAsRead 
  } = useNotificationStore();
  
  //const { leaves, fetchLeaves } = useLeaveStore();
  const { user } = useAuthStore();

  const [inbox] = React.useState<Notification[]>([]);

  useEffect(() => {
    if (user?.userId) {
      fetchNotifications(Number(user.userId));
      fetchLeaves(Number(user.userId));
    }
  }, [user?.userId]);

  // Helper functions to determine notification type
  const isActionableNotification = (title: string): boolean => {
    return title.includes('Pending HR Review') || 
           title.includes('Pending Review') ||
           title.includes('New Leave Request (Pending Your Approval)') ||
           title.includes('Awaiting Approval');
  };

  const isViewOnlyNotification = (title: string): boolean => {
    return title.includes('Fully Approved') 
  };

  const isViewOnlyNotificationSV = (title: string): boolean => {
    return title.includes('Supervisor Approved') 
 
  };

  const getNotificationTypeColor = (title: string): string => {
    if (isActionableNotification(title)) {
      return '#F59E0B'; // Orange for actionable (needs attention)
    } else if (isViewOnlyNotification(title)) {
      return '#10B981'; // Green for approved/view-only
    } else if (isViewOnlyNotificationSV(title)){
      return '#007AFF'; // Blue for other notifications
    } else{
      return '#a6c3e3ff'; 
    }
  };

  const getNotificationTypeIcon = (title: string): string => {
    if (isActionableNotification(title)) {
      return 'alert-circle'; // Alert icon for actionable
    } else if (isViewOnlyNotification(title)) {
      return 'checkmark-circle'; // Checkmark for approved
    } else {
      return 'information-circle'; // Info icon for others
    }
  };
  const onRefresh = async () => {
    setRefreshing(true);
    if (user?.userId) {
      await fetchNotifications(Number(user.userId));
      await fetchLeaves(Number(user.userId));
    }
    setRefreshing(false);
  };
  

  const openDetails = async (item: Notification) => {
    setSelectedItem(item);
    setModalVisible(true);
    setLoadingLeave(true);
    
    if (!item.is_read && user?.userId) {
      await markAsRead(item.id, Number(user.userId));
    }

    if (item.related_entity_type === 'leave' && item.related_entity_id) {
      const leave = leaves.find(l => l.id === item.related_entity_id);
      setLeaveDetails(leave || null);
    } else {
      setLeaveDetails(null);
    }
    
    setLoadingLeave(false);
  };

  const handleAction = async (notification: Notification, action: 'approved' | 'rejected') => {
    if (!user?.userId) return;

    const actionText = action === 'approved' ? 'Approve' : 'Reject';
    
    Alert.alert(
      `${actionText} Leave Request`,
      `Are you sure you want to ${action === 'approved' ? 'approve' : 'reject'} this leave request?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: actionText,
          style: action === 'rejected' ? 'destructive' : 'default',
          onPress: async () => {
            setActionLoading(true);
            try {
              // TODO: Replace with your actual API endpoint
              // const response = await fetch(`${API_BASE_URL}/hr/leaves/${notification.related_entity_id}/${action}`, {
              //   method: 'PATCH',
              //   headers: {
              //     'Content-Type': 'application/json',
              //     Authorization: `Bearer ${token}`,
              //   },
              // });
              
              // Mark notification as read
              await markAsRead(notification.id, Number(user.userId));
              
              Alert.alert(
                'Success', 
                `Leave request ${action === 'approved' ? 'approved' : 'rejected'} successfully!`
              );
              
              // Close modal if open
              setModalVisible(false);
              
              // Refresh notifications and leaves
              await fetchNotifications(Number(user.userId));
              await fetchLeaves(Number(user.userId));
            } catch (error) {
              console.error('Error updating notification:', error);
              Alert.alert('Error', `Failed to ${action} leave request. Please try again.`);
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleApprove = async () => {
    if (!selectedItem || !leaveDetails || !user?.userId) return;

    Alert.alert(
      'Approve Leave Request',
      'Are you sure you want to approve this leave request?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Approve',
          onPress: async () => {
            setActionLoading(true);
            try {
              // TODO: Replace with your actual API endpoint
              // const response = await fetch(`${API_BASE_URL}/hr/leaves/${leaveDetails.id}/approve`, {
              //   method: 'PATCH',
              //   headers: {
              //     'Content-Type': 'application/json',
              //     Authorization: `Bearer ${token}`,
              //   },
              // });
              
              Alert.alert('Success', 'Leave request approved successfully!');
              setModalVisible(false);
              
              // Refresh notifications and leaves
              if (user?.userId) {
                await fetchNotifications(Number(user.userId));
                await fetchLeaves(Number(user.userId));
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to approve leave request. Please try again.');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleReject = async () => {
    if (!selectedItem || !leaveDetails || !user?.userId) return;

    Alert.alert(
      'Reject Leave Request',
      'Are you sure you want to reject this leave request?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              // TODO: Replace with your actual API endpoint
              // const response = await fetch(`${API_BASE_URL}/hr/leaves/${leaveDetails.id}/reject`, {
              //   method: 'PATCH',
              //   headers: {
              //     'Content-Type': 'application/json',
              //     Authorization: `Bearer ${token}`,
              //   },
              // });
              
              Alert.alert('Success', 'Leave request rejected.');
              setModalVisible(false);
              
              // Refresh notifications and leaves
              if (user?.userId) {
                await fetchNotifications(Number(user.userId));
                await fetchLeaves(Number(user.userId));
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to reject leave request. Please try again.');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: '2-digit', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const renderItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity 
      style={[styles.notificationCard, !item.is_read && styles.unread]}
      onPress={() => openDetails(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.priorityBar, { backgroundColor: getNotificationTypeColor(item.title) }]} />
      
      <View style={styles.cardContent}>
        <View style={styles.itemHeader}>
          <View style={styles.titleRow}>
            <Ionicons 
              name={getNotificationTypeIcon(item.title) as any} 
              size={20} 
              color={getNotificationTypeColor(item.title)} 
              style={styles.iconSpacing}
            />
            <Text style={styles.notificationTitle} numberOfLines={1}>
              {item.title}
            </Text>
          </View>

          {!item.is_read && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>NEW</Text>
            </View>
          )}
        </View>

        <Text style={styles.notificationMessage} numberOfLines={2}>
          {item.message}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.notificationTime}>
            {formatTime(item.created_at)}
          </Text>
          
          <View style={styles.typeContainer}>
            <Ionicons name="pricetag-outline" size={12} color="#999" />
            <Text style={styles.typeText}>{item.notification_type}</Text>
          </View>
        </View>

        {/* Add action buttons for unread actionable notifications */}
        {isActionableNotification(item.title) && (
          <View style={styles.quickActionButtons}>
            <TouchableOpacity
              style={[styles.quickButton, styles.quickApproveButton]}
              onPress={(e) => {
                e.stopPropagation(); // Prevent card click
                handleAction(item, 'approved');
              }}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.quickButtonText}>✓ Approve</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickButton, styles.quickRejectButton]}
              onPress={(e) => {
                e.stopPropagation(); // Prevent card click
                handleAction(item, 'rejected');
              }}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.quickButtonText}>✕ Reject</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color="#ccc" style={styles.chevron} />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="notifications-off-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>No Notifications</Text>
      <Text style={styles.emptyMessage}>You're all caught up!</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.navigate('Home')}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'notifications' && styles.activeTab]}
          onPress={() => setSelectedTab('notifications')}
        >
          <Text style={[styles.tabText, selectedTab === 'notifications' && styles.activeTabText]}>
            Notifications
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'inbox' && styles.activeTab]}
          onPress={() => setSelectedTab('inbox')}
        >
          <Text style={[styles.tabText, selectedTab === 'inbox' && styles.activeTabText]}>
            Inbox
          </Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={50} color="#DC2626" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => user?.userId && fetchNotifications(Number(user.userId))}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={selectedTab === 'notifications' ? notifications : inbox}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />
      )}

      {selectedItem && (
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView 
              contentContainerStyle={styles.scrollViewContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalTitleRow}>
                    <Ionicons 
                      name={getNotificationTypeIcon(selectedItem.title) as any}
                      size={24} 
                      color={getNotificationTypeColor(selectedItem.title)} 
                    />
                    <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                  </View>
                  <TouchableOpacity 
                    onPress={() => setModalVisible(false)}
                    style={styles.closeIcon}
                  >
                    <Ionicons name="close" size={28} color="#666" />
                  </TouchableOpacity>
                </View>

                {loadingLeave && (
                  <View style={styles.loadingLeaveContainer}>
                    <ActivityIndicator size="small" color="#1E3A8A" />
                    <Text style={styles.loadingLeaveText}>Loading details...</Text>
                  </View>
                )}

                {!loadingLeave && leaveDetails && (
                  <>
                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Leave Type</Text>
                      <Text style={styles.fieldValue}>
                        {leaveDetails.leave_type_name || leaveDetails.type}
                      </Text>
                    </View>

                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Duration</Text>
                      <Text style={styles.fieldValue}>
                        {leaveDetails.days} {leaveDetails.days === 1 ? 'day' : 'days'}
                      </Text>
                    </View>

                    <View style={styles.dateRangeRow}>
                      <View style={styles.dateColumn}>
                        <Text style={styles.fieldLabel}>Start Date</Text>
                        <Text style={styles.dateText}>
                          {formatDate(leaveDetails.startDate)}
                        </Text>
                      </View>

                      <View style={styles.dateColumn}>
                        <Text style={styles.fieldLabel}>End Date</Text>
                        <Text style={styles.dateText}>
                          {formatDate(leaveDetails.endDate)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Reason</Text>
                      <Text style={styles.fieldValue}>
                        {leaveDetails.reason || 'No reason provided'}
                      </Text>
                    </View>

                    {leaveDetails.leave_address && (
                      <View style={styles.fieldContainer}>
                        <Text style={styles.fieldLabel}>Leave Address</Text>
                        <Text style={styles.fieldValue}>{leaveDetails.leave_address}</Text>
                      </View>
                    )}
                  </>
                )}

                {!loadingLeave && !leaveDetails && (
                  <View style={styles.messageContainer}>
                    <Text style={styles.fieldLabel}>Message</Text>
                    <Text style={styles.fieldValue}>{selectedItem.message}</Text>
                  </View>
                )}

                <View style={styles.detailsSection}>
                  <Text style={styles.sectionTitle}>Timeline</Text>
                  
                  <View style={styles.detailRow}>
                    <Ionicons name="time-outline" size={18} color="#666" />
                    <Text style={styles.detailLabel}>Request Submitted:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(selectedItem.created_at).toLocaleString()}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="pricetag-outline" size={18} color="#666" />
                    <Text style={styles.detailLabel}>Type:</Text>
                    <Text style={styles.detailValue}>{selectedItem.notification_type}</Text>
                  </View>

                  {selectedItem.metadata?.approver_name && (
                    <View style={styles.detailRow}>
                      <Ionicons name="person-outline" size={18} color="#666" />
                      <Text style={styles.detailLabel}>Approver:</Text>
                      <Text style={styles.detailValue}>{selectedItem.metadata.approver_name}</Text>
                    </View>
                  )}
                </View>

                {/* Action Buttons - Only show for actionable notifications */}
                {isActionableNotification(selectedItem.title) && (
                  <View style={styles.actionButtonsContainer}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={handleReject}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <>
                          <Ionicons name="close-circle" size={20} color="#fff" />
                          <Text style={styles.actionButtonText}>Reject</Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.approveButton]}
                      onPress={handleApprove}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <>
                          <Ionicons name="checkmark-circle" size={20} color="#fff" />
                          <Text style={styles.actionButtonText}>Approve</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalCloseText}>Close</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </Modal>
      )}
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
  placeholder: {
    width: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    justifyContent: 'center',
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    marginHorizontal: 8,
    borderRadius: 20,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  activeTab: {
    backgroundColor: '#1E3A8A',
  },
  activeTabText: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#DC2626',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 15,
    flexGrow: 1,
  },
  notificationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  unread: {
    backgroundColor: '#f0f8ff',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  priorityBar: {
    width: 5,
    height: '100%',
  },
  cardContent: {
    flex: 1,
    padding: 15,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconSpacing: {
    marginRight: 8,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  quickActionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  quickButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickApproveButton: {
    backgroundColor: '#10B981',
  },
  quickRejectButton: {
    backgroundColor: '#EF4444',
  },
  quickButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  chevron: {
    marginRight: 15,
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 8,
  },
  unreadBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typeText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 500,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A8A',
    flex: 1,
  },
  closeIcon: {
    padding: 5,
  },
  loadingLeaveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  loadingLeaveText: {
    fontSize: 14,
    color: '#666',
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    marginBottom: 6,
  },
  fieldValue: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  dateRangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 16,
  },
  dateColumn: {
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    color: '#1E3A8A',
    fontWeight: '600',
  },
  messageContainer: {
    marginBottom: 20,
  },
  detailsSection: {
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    minWidth: 80,
  },
  detailValue: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
  },
  approveButton: {
    backgroundColor: '#10B981',
  },
  rejectButton: {
    backgroundColor: '#DC2626',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalCloseButton: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NotificationsScreen;