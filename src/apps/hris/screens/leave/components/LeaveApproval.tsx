import React, { useState, useEffect } from 'react';
import {View,Text,ScrollView,TouchableOpacity,StyleSheet,ActivityIndicator,Alert,Modal,} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useNotificationStore, Notification } from '../../../store/notificationStore';
import { useLeaveStore, Leave } from '../../../store/leaveStore'; 
import { useAuthStore } from '../../../store/authstores';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from "../../../../../shared/navigation/StackNavigator";
import { useProfileStore } from '../../../store/profileStores';
import { useLeaveApprovalNavigation } from '../../../../../shared/hooks/useLeaveApprovalNavigation';
import prompt from 'react-native-prompt-android';
import NavigationLoader from '../../../../../shared/components/ui/NavigationLoader';


interface ExtendedNotification extends Notification {
  status?: 'pending' | 'approved' | 'rejected';
  actionedAt?: string;
}

const LeaveApproval: React.FC = () => {
  const navigation = useNavigation();
  const { notifications, loading, fetchNotifications, markAsRead } = useNotificationStore();
  const { leaves, subordinateLeaves, fetchLeaves,fetchSubordinateLeaves,fetchLeaveById,reviewLeaveApplication, loading: leaveLoading } = useLeaveStore(); 
  const { user } = useAuthStore();
  const { employee } = useProfileStore();
  
  const [approvalRequests, setApprovalRequests] = useState<ExtendedNotification[]>([]);
  const [history, setHistory] = useState<ExtendedNotification[]>([]);
  const [activeTab, setActiveTab] = useState<'requests' | 'history'>('requests');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<ExtendedNotification | null>(null);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null); 
  const [actionLoading, setActionLoading] = useState(false);
  const [showNavigationLoader, setShowNavigationLoader] = useState(false); 

  const employeeId = user?.userId ? Number(user.userId) : undefined;
  //const userRoleId = user?.roleId ? Number(user.roleId) : undefined;
  const userRoleId = employee?.systemAccess?.role_id; 
  
  const isActionableNotification = (title: string): boolean => {
    return (
      title.includes('Pending HR Review') ||
      title.includes('Pending Review') ||
      title.includes('New Leave Request (Pending Your Approval)') ||
      title.includes('Awaiting Approval')
    );
  };

  const relevantNotifications = React.useMemo(() => {
    if (!user?.userId) return [];
    
    const isHR = userRoleId === 4;
    const isSV = userRoleId === 1 || userRoleId === 3 || userRoleId === 5;
    
    const filtered = notifications.filter(notification => {
      const isLeave = notification.related_entity_type === 'leave' || 
                    notification.related_entity_type === 'leave_applications';
      
      // User's own leave (read-only)
      const isOwnLeave = isLeave && notification.related_entity_id != null &&
          leaves.some(leave => leave.id === notification.related_entity_id);
      
      const isTerminalStatus =
          notification.status_code === 'FULLY_APPROVED' ||
          notification.status_code === 'APPROVED' ||
          notification.status_code === 'REJECTED';
      
      // Own leave - show always
      if (isOwnLeave) {
        return true;
      }
      // Non-leave notifications - show always
      if (!isLeave) {
        return true;
      }
      // HR (role_id = 4)
      if (isHR) {
        // Show actionable PENDING_HR only
        if (notification.status_code === 'PENDING_HR') {
          return true;
        }
        // Hide notifications already acted on / terminal
        if (isTerminalStatus) {
          return false;
        }
        return false;
      }
      
      // Supervisor (role_id = 1, 3, 5)
    //   if (isSV) {
    //     // Hide if status is PENDING_HR or terminal
    //     if (notification.status_code === 'PENDING_HR' || isTerminalStatus) {
    //       return false;
    //     }
    //     // Show actionable notifications that supervisor can still act on
    //     return isActionableNotification(notification.title);
    //   }
    //   //Everyone else - hide
    //   return false;
    // });
    if (isSV) {
        // Hide PENDING_HR (not supervisor's turn anymore)
        if (notification.status_code === 'PENDING_HR') {
          return false;
        }
        if (isTerminalStatus) {
          return false;
        }
        // Show actionable notifications AND terminal statuses
        return true; // CHANGED: Show all non-PENDING_HR notifications
      }
      
      // Everyone else - hide
      return false;
    });
    
    return filtered;
  }, [notifications, leaves, user?.userId, userRoleId]);


  const filterNotifications = () => {
    // const requests = relevantNotifications
    //   .filter((n) => isActionableNotification(n.title) && !n.is_read)
    //   .map((n) => ({ 
    //     ...n, 
    //     status: n.is_read ? 'approved' as const : 'pending' as const 
    //   }))
    //   .sort(
    //     (a, b) =>
    //       new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    //   );
    const requests = relevantNotifications
      .filter((n) => isActionableNotification(n.title)) // REMOVED: && !n.is_read
      .map((n) => ({ 
        ...n, 
        status: 'pending' as const // Always mark as pending in requests tab
      }))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    

  const historyItems = subordinateLeaves
      .filter((leave) => {
        // Only show completed leaves
        return leave.status_code === 'FULLY_APPROVED' || 
               leave.status_code === 'APPROVED' || 
               leave.status_code === 'PENDING_HR' || 
               leave.status_code === 'REJECTED';
      })
      .map((leave) => {
        // Convert Leave object to ExtendedNotification format for display
        const isApproved = leave.status_code === 'FULLY_APPROVED' || 
                           leave.status_code === 'APPROVED';
        
        return {
          id: leave.id,
          title: isApproved ? 'Leave Request Approved' : 'Leave Request Rejected',
          message: `Employee: ${leave.employee_name || 'Unknown'}\nType: ${leave.leave_type_name}\nDates: ${leave.startDate} to ${leave.endDate}\nDuration: ${leave.days} days\nReason: ${leave.reason || 'N/A'}`,
          notification_type: 'leave_approval',
          related_entity_type: 'leave_applications',
          related_entity_id: leave.id,
          is_read: true,
          created_at: leave.created_at || new Date().toISOString(),
          updated_at: leave.approval_details?.approval_history?.[0]?.action_at || leave.created_at || new Date().toISOString(),
          read_at: leave.approval_details?.approval_history?.[0]?.action_at || null,
          status_code: leave.status_code,
          metadata: {},
          status: isApproved ? 'approved' as const : 'rejected' as const,
          actionedAt: leave.approval_details?.approval_history?.[0]?.action_at || leave.created_at || new Date().toISOString(),
        } as ExtendedNotification;
      })
      .sort(
        (a, b) =>
          new Date(b.actionedAt || b.created_at).getTime() -
          new Date(a.actionedAt || a.created_at).getTime()
      );
    
    setApprovalRequests(requests);
    setHistory(historyItems);
  };



  const loadNotifications = async () => {
    if (employeeId) {
      await fetchNotifications(employeeId);
    }
  };

  const determineStatus = (notification: Notification): 'approved' | 'rejected' => {
    if (notification.metadata?.status) {
      return notification.metadata.status;
    }
    
    if (notification.title.includes('Approved') || notification.title.includes('approved')) {
      return 'approved';
    }
    if (notification.title.includes('Rejected') || notification.title.includes('rejected')) {
      return 'rejected';
    }
    return 'approved';
  };


  const handleCardPress = async (notification: ExtendedNotification) => {
    setSelectedNotification(notification);
    setModalVisible(true);
    setSelectedLeave(null); 

    if (!notification.related_entity_id) {
      return;
    }

    const leaveId = notification.related_entity_id;

    try {
      // Check if we already have this leave in our local array (optimization)
      let foundLeave = leaves.find(leave => leave.id === leaveId);
      
      if (!foundLeave) {
        // Check in subordinateLeaves as well
        foundLeave = subordinateLeaves.find(leave => leave.id === leaveId);
      }

      if (foundLeave) {
        setSelectedLeave(foundLeave);
        return;
      }
      const fetchedLeave = await fetchLeaveById(leaveId);
      
      if (fetchedLeave) {
        setSelectedLeave(fetchedLeave);
      } else {
        console.error('Failed to fetch leave with ID:', leaveId);
        Alert.alert(
          'Error',
          'Unable to load leave details. The leave application may have been deleted or you may not have permission to view it.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error in handleCardPress:', error);
      Alert.alert(
        'Error',
        'An error occurred while loading leave details.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleApprove = async () => {
  if (!selectedNotification || !user?.userId || !selectedNotification.related_entity_id) {
    Alert.alert('Error', 'Missing required information');
    return;
  }

  // First ask "Are you sure?"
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
        onPress: () => {
          // After confirming, ask for optional comment
          prompt(
            'Add Comment',
            'Would you like to add a comment? (Optional)',
            [
              // {
              //   text: 'Skip',
              //   style: 'cancel',
              //   onPress: async () => {
              //     await submitApproval('');
              //   }
              // },
              {
                text: 'Submit',
                onPress: async (comments?: string) => {
                  await submitApproval(comments?.trim() || '');
                }
              }
            ],
            {
              type: 'plain-text',
              cancelable: true,
              defaultValue: '',
              placeholder: 'Enter your comment here...'
            }
          );
        },
      },
    ]
  );

  // Helper function to submit approval
  const submitApproval = async (comments: string) => {
    setModalVisible(false);//close modal
    setShowNavigationLoader(true);
    setActionLoading(true);

    try {
      let leave = selectedLeave;
      if (!leave) {
        leave = await fetchLeaveById(selectedNotification.related_entity_id!);
      }

      if (!leave) {
        throw new Error('Leave details not found');
      }

      if (!leave.leave_type_id) {
        throw new Error('Leave type ID not found');
      }

      await reviewLeaveApplication(selectedNotification.related_entity_id, {
        action: 'APPROVED',
        comments: comments,
        leave_type_id: leave.leave_type_id,
        hr_edit: false,
        hr_edit_remarks: ''
      });

      await markAsRead(selectedNotification.id, Number(user.userId));
      
      // setModalVisible(false);
      // setSelectedLeave(null);
      // setSelectedNotification(null);
      setSelectedLeave(null);
      setSelectedNotification(null);
      
      if (user?.userId) {
        await fetchNotifications(Number(user.userId));
        await fetchLeaves(Number(user.userId));
        await fetchSubordinateLeaves(Number(user.userId));
      }
      // HIDE LOADER
      setShowNavigationLoader(false);
      

      Alert.alert('Success', 'Leave request approved successfully!');

    } catch (error: any) {
      console.error('Error approving leave:', error);
      setShowNavigationLoader(false);
      Alert.alert(
        'Error', 
        error.message || 'Failed to approve leave request. Please try again.'
      );
    } finally {
      setActionLoading(false);
    }
  };
};

const handleReject = async () => {
  if (!selectedNotification || !user?.userId || !selectedNotification.related_entity_id) {
    Alert.alert('Error', 'Missing required information');
    return;
  }

  // First ask "Are you sure?"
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
        onPress: () => {
          // After confirming, ask for optional comment
          prompt(
            'Add Comment',
            'Would you like to add a comment? (Optional)',
            [
              // {
              //   text: 'Skip',
              //   style: 'cancel',
              //   onPress: async () => {
              //     await submitRejection('');
              //   }
              // },
              {
                text: 'Submit',
                onPress: async (comments?: string) => {
                  await submitRejection(comments?.trim() || '');
                }
              }
            ],
            {
              type: 'plain-text',
              cancelable: true,
              defaultValue: '',
              placeholder: 'Enter your comment here...'
            }
          );
        },
      },
    ]
  );

  // Helper function to submit rejection
   const submitRejection = async (comments: string) => {
    // CLOSE MODAL FIRST
    setModalVisible(false);
    // SHOW NAVIGATION LOADER
    setShowNavigationLoader(true);
    setActionLoading(true);

      try {
        let leave = selectedLeave;
        if (!leave) {
          leave = await fetchLeaveById(selectedNotification.related_entity_id!);
        }

        if (!leave) {
          throw new Error('Leave details not found');
        }

        if (!leave.leave_type_id) {
          throw new Error('Leave type ID not found');
        }

        await reviewLeaveApplication(selectedNotification.related_entity_id, {
          action: 'REJECTED',
          comments: comments,
          leave_type_id: leave.leave_type_id,
          hr_edit: false,
          hr_edit_remarks: ''
        });

        await markAsRead(selectedNotification.id, Number(user.userId));
        // Clear selected items
        setSelectedLeave(null);
        setSelectedNotification(null);
        
        if (user?.userId) {
          await fetchNotifications(Number(user.userId));
          await fetchLeaves(Number(user.userId));
          await fetchSubordinateLeaves(Number(user.userId));
        }

        setShowNavigationLoader(false);
        

        Alert.alert('Success', 'Leave request rejected.');

      } catch (error: any) {
        console.error('Error rejecting leave:', error);

        // HIDE LOADER
        setShowNavigationLoader(false);
        Alert.alert(
          'Error', 
          error.message || 'Failed to reject leave request. Please try again.'
        );
      } finally {
        setActionLoading(false);
      }
    };
  };

  useLeaveApprovalNavigation({
    relevantNotifications,
    subordinateLeaves,
    handleCardPress,
    setSelectedNotification,
    setSelectedLeave,
    setModalVisible,
  });


  useEffect(() => {
    if (employeeId) {
      loadNotifications();
      fetchLeaves(employeeId); // Fetch all leaves when component mounts
      fetchSubordinateLeaves(employeeId);
    }
  }, [employeeId]);

  useEffect(() => {
    filterNotifications();
  }, [relevantNotifications,subordinateLeaves]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const formatFullDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'long', 
      day: 'numeric' 
    });
  };

  const extractLeaveInfo = (message: string) => {
    const lines = message.split('\n');
    const info: Record<string, string> = {};

    lines.forEach((line) => {
      if (line.includes('Employee:')) info.employee = line.split('Employee:')[1]?.trim() || '';
      if (line.includes('Type:')) info.type = line.split('Type:')[1]?.trim() || '';
      if (line.includes('Dates:')) info.dates = line.split('Dates:')[1]?.trim() || '';
      if (line.includes('Duration:')) info.duration = line.split('Duration:')[1]?.trim() || '';
      if (line.includes('Reason:')) info.reason = line.split('Reason:')[1]?.trim() || '';
    });

    return info;
  };

  const getNotificationTypeIcon = (title: string): string => {
    if (isActionableNotification(title)) {
      return 'alert-circle'; // Alert icon for actionable
    }  else {
      return 'information-circle'; // Info icon for others
    }
  };

  const getNotificationTypeColor = (title: string) => {
    if (title.includes('Approved')) return '#10B981';
    if (title.includes('Rejected')) return '#EF4444';
    if (title.includes('Pending')) return '#F59E0B';
    return '#4F46E5';
  };

  const getTransformedTitle = (originalTitle: string): { title: string; subtitle: string } => {
  // Condition 1: "Leave Request Fully Approved"
    if (originalTitle.includes('Fully Approved')) {
      return {
        title: 'Leave Request Approved',
        subtitle: 'Leave Request Has Been Fully Approved'
      };
    }
    
    // Condition 2: "New Leave Request (Pending Your Approval)"
    if (originalTitle.includes('New Leave Request (Pending Your Approval)')) {
      return {
        title: 'New Leave Request',
        subtitle: 'New Leave Request - Pending Your Approval'
      };
    }
    
    if (originalTitle.includes('Supervisor Approved')) {
      return {
        title: 'Leave Request Supervisor Approved',
        subtitle: 'Your leave request has been approved by supervisor'
      };
    }
    
    return {
      title: originalTitle,
      subtitle: ''
    };
  };

  if (loading && notifications.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <NavigationLoader visible={showNavigationLoader} />
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Leave Approvals</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'requests' && styles.activeTab]}
            onPress={() => setActiveTab('requests')}
          >
            <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>
              Approval Requests
            </Text>
            {approvalRequests.filter(n => !n.is_read).length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {approvalRequests.filter(n => !n.is_read).length}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'history' && styles.activeTab]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
              History ({history.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === 'requests' ? (
          <View style={styles.content}>
            {approvalRequests.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No Approval Requests</Text>
                <Text style={styles.emptySubtitle}>No leave requests require your attention</Text>
              </View>
            ) : (
              approvalRequests.map((notification) => {
                const { title, subtitle } = getTransformedTitle(notification.title);
                const isRead = notification.is_read;
                const isPending = notification.title.toLowerCase().includes('pending');
                
                return (
                  <TouchableOpacity
                    key={notification.id}
                    // ✅ FIX: Only open modal if NOT clicking quick action buttons
                    onPress={() => !actionLoading && handleCardPress(notification)}
                    activeOpacity={0.7}
                    // ✅ FIX: Disable the card press when action is loading
                    disabled={actionLoading}
                  >
                    <View style={styles.cardWrapper}>
                      {/* Orange priority bar - ALWAYS show for requests tab */}
                      {isPending && <View style={styles.priorityBar} />}
                      
                      <View style={styles.card}>
                        <View style={styles.cardHeader}>
                          <View style={styles.titleRow}>
                            <Ionicons 
                              name={getNotificationTypeIcon(notification.title) as any} 
                              size={20} 
                              color={getNotificationTypeColor(notification.title)} 
                              style={styles.iconSpacing}
                            />
                            <View style={styles.titleTextContainer}>
                              <Text style={styles.cardTitle} numberOfLines={1}>
                                {title}
                              </Text>
                              {subtitle && (
                                <Text style={styles.cardSubtitle} numberOfLines={1}>
                                  {subtitle}
                                </Text>
                              )}
                            </View>
                          </View>

                          {!isRead && (
                            <View style={styles.orangeBadge}>
                              <Text style={styles.orangeBadgeText}>NEW</Text>
                            </View>
                          )}
                        </View>

                        <Text style={styles.notificationMessage} numberOfLines={2}>
                          {notification.message}
                        </Text>

                        <View style={styles.cardFooter}>
                          <Text style={styles.cardDate}>
                            {formatDate(notification.created_at)}
                          </Text>
                          
                          <View style={styles.typeContainer}>
                            <Ionicons name="pricetag-outline" size={12} color="#999" />
                            <Text style={styles.typeText}>{notification.notification_type}</Text>
                          </View>
                        </View>

                        {/* Quick Action Buttons for pending notifications */}
                        {isPending && (
                        <View style={styles.quickActionButtons}>
                          <TouchableOpacity
                            style={[styles.quickButton, styles.quickApproveButton]}
                            onPress={(e) => {
                              e.stopPropagation();
                              const leaveData = leaves.find(leave => leave.id === notification.related_entity_id) || 
                                              subordinateLeaves.find(leave => leave.id === notification.related_entity_id) || 
                                              null;
                              
                              // Set state first
                              setSelectedNotification(notification);
                              setSelectedLeave(leaveData);
                              
                              // Use setTimeout to ensure state is set before calling handler
                              setTimeout(() => {
                                handleApprove();
                              }, 0);
                            }}
                            disabled={actionLoading}
                          >
                            {actionLoading ? (
                              <ActivityIndicator size="small" color="#fff" />
                            ) : (
                              <>
                                <Ionicons name="checkmark" size={18} color="#fff" />
                                <Text style={styles.quickButtonText}>Approve</Text>
                              </>
                            )}
                          </TouchableOpacity>
                          
                          <TouchableOpacity
                            style={[styles.quickButton, styles.quickRejectButton]}
                            onPress={(e) => {
                              e.stopPropagation();
                              const leaveData = leaves.find(leave => leave.id === notification.related_entity_id) || 
                                              subordinateLeaves.find(leave => leave.id === notification.related_entity_id) || 
                                              null;
                              
                              // Set state first
                              setSelectedNotification(notification);
                              setSelectedLeave(leaveData);
                              
                              // Use setTimeout to ensure state is set before calling handler
                              setTimeout(() => {
                                handleReject();
                              }, 0);
                            }}
                            disabled={actionLoading}
                          >
                            {actionLoading ? (
                              <ActivityIndicator size="small" color="#fff" />
                            ) : (
                              <>
                                <Ionicons name="close" size={18} color="#fff" />
                                <Text style={styles.quickButtonText}>Reject</Text>
                              </>
                            )}
                          </TouchableOpacity>
                        </View>
                      )}
                      </View>

                      <Ionicons name="chevron-forward" size={20} color="#ccc" style={styles.chevronIcon} />
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        ) : (
          <View style={styles.content}>
            {history.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No History Yet</Text>
                <Text style={styles.emptySubtitle}>
                  Completed requests will appear here
                </Text>
              </View>
            ) : (
              history.map((notification) => {
                const { title, subtitle } = getTransformedTitle(notification.title);
                const isRead = notification.is_read;
                const isApproved = notification.status === 'approved' ||notification.title.toLowerCase().includes('approve');

                return (
                    <TouchableOpacity
                    key={notification.id}
                    onPress={()=>handleCardPress(notification)}
                    activeOpacity={0.7}
                    >
                      <View style={styles.cardWrapper}>
                        {/* Green bar for approved, Red bar for rejected */}
                        <View style={[
                          styles.priorityBar,
                          isApproved ?styles.approvedBar:styles.rejectedBar
                      ]}/>
                      
                      <View style={styles.card}>
                        <View style={styles.cardHeader}>
                          <View style={styles.titleRow}>
                            <Ionicons
                              name={getNotificationTypeIcon(notification.title) as any}
                              size={20}
                              color={isApproved ?'#22c55e':'#ef4444'}
                              style={styles.iconSpacing}
                            />
                            <View style={styles.titleTextContainer}>
                              <Text style={styles.cardTitle} numberOfLines={1}>
                                {title}
                              </Text>
                              {/* {subtitle &&(
                                <Text style={styles.cardSubtitle} numberOfLines={1}>
                                {subtitle}
                                </Text>
                              )} */}
                            </View>
                          </View>
                      </View>

                  <Text style={styles.notificationMessage}numberOfLines={2}>
                    {notification.message}
                  </Text>

                  <View style={styles.cardFooter}>
                    <Text style={styles.cardDate}>
                      {formatDate(notification.actionedAt||notification.created_at)}
                    </Text>

                    <View style={styles.typeContainer}>
                      <Ionicons name="pricetag-outline" size={12} color="#999"/>
                      <Text style={styles.typeText}>{notification.notification_type}</Text>
                    </View>
                  </View>
                </View>

                <Ionicons name="chevron-forward" size={20} color="#ccc" style={styles.chevronIcon}/>
              </View>
            </TouchableOpacity>
            );   
          }) 
        )}
      </View>
                
          //       return (
          //         <TouchableOpacity
          //           key={notification.id}
          //           onPress={() => handleCardPress(notification)}
          //           activeOpacity={0.7}
          //         >
          //           <View style={styles.card}>
          //             <View style={styles.cardHeader}>
          //               <View
          //                 style={[
          //                   styles.iconContainer,
          //                   isApproved ? styles.approvedIcon : styles.rejectedIcon,
          //                 ]}
          //               >
          //                 <Text style={styles.iconText}>{isApproved ? '✓' : '✕'}</Text>
          //               </View>
          //               <View style={styles.cardHeaderContent}>
          //                 <Text style={styles.cardTitle}>{notification.title}</Text>
          //                 <View style={styles.historyHeader}>
          //                   <Text style={styles.cardDate}>
          //                     {formatDate(notification.actionedAt || notification.created_at)}
          //                   </Text>
          //                   <View
          //                     style={[
          //                       styles.statusBadge,
          //                       isApproved ? styles.approvedBadge : styles.rejectedBadge,
          //                     ]}
          //                   >
          //                     <Text
          //                       style={[
          //                         styles.statusText,
          //                         isApproved ? styles.approvedText : styles.rejectedText,
          //                       ]}
          //                     >
          //                       {isApproved ? 'Approved' : 'Rejected'}
          //                     </Text>
          //                   </View>
          //                 </View>
          //               </View>
          //             </View>

          //             <View style={styles.detailsContainer}>
          //               {info.employee && (
          //                 <View style={styles.detailRow}>
          //                   <Text style={styles.detailLabel}>Employee:</Text>
          //                   <Text style={styles.detailValue}>{info.employee}</Text>
          //                 </View>
          //               )}
          //               {info.type && (
          //                 <Text style={styles.detailValue}>{info.type}</Text>
          //               )}
          //               {info.dates && (
          //                 <Text style={styles.detailValue}>{info.dates}</Text>
          //               )}
          //             </View>
          //           </View>
          //         </TouchableOpacity>
          //       );
          //     })
          //   )}
          // </View>
        )}
      </ScrollView>

      {/* MODAL - Shows data from leaves array */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setModalVisible(false);
          setSelectedLeave(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <ScrollView 
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalContent}>
              {selectedNotification && (
                <>
                  {/* <View style={styles.modalHeader}>
                    <View style={styles.modalTitleRow}>
                      <Ionicons 
                        name="document-text" 
                        size={24} 
                        color={getNotificationTypeColor(selectedNotification.title)} 
                      />
                      <Text style={styles.modalTitle}>{selectedNotification.title}</Text>
                    </View>
                    <TouchableOpacity 
                      onPress={() => {
                        setModalVisible(false);
                        setSelectedLeave(null);
                      }}
                      style={styles.closeIcon}
                    >
                      <Ionicons name="close" size={28} color="#666" />
                    </TouchableOpacity>
                  </View> */}

                  <View style={styles.modalHeader}>
                    <View style={styles.modalTitleRow}>
                      <Ionicons 
                        name={getNotificationTypeIcon(selectedNotification.title) as any}
                        size={24} 
                        color={getNotificationTypeColor(selectedNotification.title)} 
                      />
                      <View style={styles.modalTitleTextContainer}>
                        <Text style={styles.modalTitle}>
                          {getTransformedTitle(selectedNotification.title).title}
                        </Text>
                        {getTransformedTitle(selectedNotification.title).subtitle && (
                          <Text style={styles.modalSubtitle}>
                            {getTransformedTitle(selectedNotification.title).subtitle}
                          </Text>
                        )}
                      </View>
                    </View>
                    <TouchableOpacity 
                      onPress={() => setModalVisible(false)}
                      style={styles.closeIcon}
                    >
                      <Ionicons name="close" size={28} color="#666" />
                    </TouchableOpacity>
                  </View>

                  {/* Check if we have leave data from leaveStore */}
                  {selectedLeave ? (
                    <>
                      {/* DISPLAY DATA FROM LEAVESTORE */}
                      <View style={styles.fieldContainer}>
                        <Text style={styles.fieldLabel}>Leave Type</Text>
                        <Text style={styles.fieldValue}>
                          {selectedLeave.leave_type_name || selectedLeave.type}
                        </Text>
                      </View>

                      <View style={styles.fieldContainer}>
                        <Text style={styles.fieldLabel}>Start Date</Text>
                        <Text style={styles.fieldValue}>
                          {formatFullDate(selectedLeave.startDate)}
                        </Text>
                      </View>

                      <View style={styles.fieldContainer}>
                        <Text style={styles.fieldLabel}>End Date</Text>
                        <Text style={styles.fieldValue}>
                          {formatFullDate(selectedLeave.endDate)}
                        </Text>
                      </View>

                      <View style={styles.fieldContainer}>
                        <Text style={styles.fieldLabel}>Duration</Text>
                        <Text style={styles.fieldValue}>{selectedLeave.days} days</Text>
                      </View>

                      {selectedLeave.reason && (
                        <View style={styles.fieldContainer}>
                          <Text style={styles.fieldLabel}>Reason</Text>
                          <Text style={styles.fieldValue}>{selectedLeave.reason}</Text>
                        </View>
                      )}

                      {selectedLeave.leave_address && (
                        <View style={styles.fieldContainer}>
                          <Text style={styles.fieldLabel}>Leave Address</Text>
                          <Text style={styles.fieldValue}>{selectedLeave.leave_address}</Text>
                        </View>
                      )}

                      <View style={styles.detailsSection}>
                        <Text style={styles.sectionTitle}>Additional Information</Text>
                        
                        <View style={styles.modalDetailRow}>
                          <Ionicons name="time-outline" size={18} color="#666" />
                          <Text style={styles.modalDetailLabel}>Submitted:</Text>
                          <Text style={styles.modalDetailValue}>
                            {formatFullDate(selectedLeave.created_at || selectedNotification.created_at)}
                          </Text>
                        </View>

                        <View style={styles.modalDetailRow}>
                          <Ionicons name="pricetag-outline" size={18} color="#666" />
                          <Text style={styles.modalDetailLabel}>Status:</Text>
                          <Text style={styles.modalDetailValue}>
                            {selectedLeave.status_name || selectedLeave.status}
                          </Text>
                        </View>

                        {selectedLeave.approval_details && (
                          <View style={styles.modalDetailRow}>
                            <Ionicons name="checkmark-circle-outline" size={18} color="#666" />
                            <Text style={styles.modalDetailLabel}>Approval Progress:</Text>
                            <Text style={styles.modalDetailValue}>
                              Tier {selectedLeave.approval_details.current_tier} of {selectedLeave.approval_details.total_tiers}
                            </Text>
                          </View>
                        )}

                        {selectedNotification.metadata?.approver_name && (
                          <View style={styles.modalDetailRow}>
                            <Ionicons name="person-outline" size={18} color="#666" />
                            <Text style={styles.modalDetailLabel}>Approver:</Text>
                            <Text style={styles.modalDetailValue}>
                              {selectedNotification.metadata.approver_name}
                            </Text>
                          </View>
                        )}
                      </View>
                    </>
                  ) : (
                    //  FALLBACK to notification message if leave not found
                    <>
                      {(() => {
                        const info = extractLeaveInfo(selectedNotification.message);
                        return (
                          <>
                            {info.employee && (
                              <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>Employee</Text>
                                <Text style={styles.fieldValue}>{info.employee}</Text>
                              </View>
                            )}

                            {info.type && (
                              <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>Leave Type</Text>
                                <Text style={styles.fieldValue}>{info.type}</Text>
                              </View>
                            )}

                            {info.duration && (
                              <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>Duration</Text>
                                <Text style={styles.fieldValue}>{info.duration}</Text>
                              </View>
                            )}

                            {info.dates && (
                              <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>Dates</Text>
                                <Text style={styles.fieldValue}>{info.dates}</Text>
                              </View>
                            )}

                            {info.reason && (
                              <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>Reason</Text>
                                <Text style={styles.fieldValue}>{info.reason}</Text>
                              </View>
                            )}
                          </>
                        );
                      })()}

                      <View style={styles.detailsSection}>
                        <Text style={styles.sectionTitle}>Timeline</Text>
                        
                        <View style={styles.modalDetailRow}>
                          <Ionicons name="time-outline" size={18} color="#666" />
                          <Text style={styles.modalDetailLabel}>Request Submitted:</Text>
                          <Text style={styles.modalDetailValue}>
                            {new Date(selectedNotification.created_at).toLocaleString()}
                          </Text>
                        </View>
                      </View>
                    </>
                  )}

                  {/* Action Buttons */}
                  {isActionableNotification(selectedNotification.title) && (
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
                    onPress={() => {
                      setModalVisible(false);
                      setSelectedLeave(null);
                    }}
                  >
                    <Text style={styles.modalCloseText}>Close</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 16,
    color: '#6B7280',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#1E3A8A',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 48,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  cardWrapper: {
    flexDirection: 'row',
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  // priorityBar: {
  //   width: 5,
  //   backgroundColor: '#F97316',
  // },
  priorityBar: {
    position: 'absolute',      
    left: 0,                     
    top: 0,                      
    bottom: 0,                   
    width: 4,                    
    backgroundColor: '#ff8c42',  // Default orange
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    zIndex: 10,                  
  },
  titleTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  iconSpacing: {
    marginRight: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typeText: {
    fontSize: 12,
    color: '#999',
  },
  chevronIcon: {
    alignSelf: 'center',
    marginRight: 12,
  },
  modalTitleTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  notificationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  quickActionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  quickButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  approvedIcon: {
    backgroundColor: '#D1FAE5',
  },
  rejectedIcon: {
    backgroundColor: '#FEE2E2',
  },
  iconText: {
    fontSize: 20,
  },
  cardHeaderContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  orangeBadge: {
    backgroundColor: '#FED7AA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 8,
  },
  orangeBadgeText: {
    color: '#C2410C',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  approvedBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#22c55e', // Green for approved
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  rejectedBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#ef4444', // Red for rejected
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
    approvedBadge: {
    backgroundColor: '#dcfce7', // Light green background
  },
  rejectedBadge: {
    backgroundColor: '#fee2e2', // Light red background
  },

  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  approvedBadgeText: {
    color: '#15803d', // Dark green text
  },
  rejectedBadgeText: {
    color: '#b91c1c', // Dark red text
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  approvedText: {
    color: '#065F46',
  },
  rejectedText: {
    color: '#991B1B',
  },
  detailsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginRight: 8,
  },
  detailValue: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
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
    padding: 4,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  fieldValue: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },
  detailsSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  modalDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  modalDetailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  modalDetailValue: {
    fontSize: 14,
    color: '#1F2937',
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
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    color: '#FFFFFF',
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
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default LeaveApproval;