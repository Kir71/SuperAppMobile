import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ActivityIndicator, ScrollView, Alert, RefreshControl,Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';
import { useNotificationStore, Notification } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authstores';
import { useLeaveStore, Leave } from '../../store/leaveStore';
import { useProfileStore } from '../../store/profileStores';
import prompt from 'react-native-prompt-android';

type NotificationsNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Notifications'>;

const NotificationsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NotificationsNavigationProp>();
  const [selectedTab, setSelectedTab] = React.useState<'notifications' | 'inbox'>('notifications');
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<Notification | null>(null);
  const [leaveDetails, setLeaveDetails] = useState<Leave | null>(null);
  const [approvalDetails, setApprovalDetails] = useState<any>(null);
  const [loadingLeave, setLoadingLeave] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [markingAllAsRead, setMarkingAllAsRead] = useState(false);
  const { leaves, fetchLeaves,fetchLeaveById,fetchApprovalHistory,reviewLeaveApplication, loading: leaveLoading } = useLeaveStore(); 
  const[approvalDetailsCache,setApprovalDetailsCache]=useState<Map<number,any>>(new Map());

  const { 
    notifications, 
    loading, 
    error, 
    fetchNotifications, 
    markAsRead,
    markAllAsRead,
    unreadCount 
  } = useNotificationStore();
  
  const { user } = useAuthStore();
  const { employee } = useProfileStore();
  const userRoleId = employee?.systemAccess?.role_id; 
  

  const [inbox] = React.useState<Notification[]>([]);

  useEffect(() => {
    if (user?.userId) {
      fetchNotifications(Number(user.userId));
      fetchLeaves(Number(user.userId));
    }
  }, [user?.userId]);

  const loaddata = async () => {
    if(user?.userId){
      await fetchNotifications(Number(user.userId));
      await fetchLeaves(Number(user.userId));

      await fetchAllApprovalDetails();
      //console.log('data loaded');
    }
  };

  const fetchAllApprovalDetails = async () => {
    const leaveNotifications = notifications.filter(
      n => n.related_entity_type === 'leave' && n.related_entity_id != null
    );

  const newCache = new Map<number, any>();

  for (const notification of leaveNotifications) {
    if (notification.related_entity_id === undefined) continue;
    
    try {
      const details = await fetchApprovalHistory(notification.related_entity_id);
      if (details) {
        newCache.set(notification.related_entity_id, details);
      }
    } catch (error) {
      console.error(`Error fetching approval details for leave ${notification.related_entity_id}:`, error);
    }
  }

  setApprovalDetailsCache(newCache);
  //console.log(`Cached ${newCache.size} approval details`);
};

const handleMarkAllAsRead = async () => {
    if (!user?.userId) return;

    const unreadNotifications = relevantNotifications.filter(n => n.is_read);
    
    if (unreadNotifications.length === 0) {
      Alert.alert('No Unread Notifications', 'All notifications are already marked as read.');
      return;
    }

    Alert.alert(
      'Mark All as Read',
      `Are you sure you want to mark all ${unreadNotifications.length} notification${unreadNotifications.length > 1 ? 's' : ''} as read?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Mark All',
          onPress: async () => {
            setMarkingAllAsRead(true);
            try {
              await markAllAsRead(Number(user.userId));
              Alert.alert('Success', 'All notifications marked as read!');
            } catch (error: any) {
              console.error('Error marking all as read:', error);
              Alert.alert('Error', error.message || 'Failed to mark all notifications as read.');
            } finally {
              setMarkingAllAsRead(false);
            }
          },
        },
      ]
    );
  };

  // Helper functions to determine notification type
  const isActionableNotification = (title: string): boolean => {
    return title.includes('Pending HR Review') || 
           title.includes('Pending Review') ||
           title.includes('New Leave Request (Pending Your Approval)') ||
           title.includes('Awaiting Approval') || title.toLowerCase().includes('pending');
  };

  const isViewOnlyNotification = (title: string): boolean => {
    return title.includes('Fully Approved') 
  };
  const isRejectNotification = (title: string): boolean => {
    return title.includes('Rejected') 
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
    } else if (isRejectNotification(title)){
      return '#EF4444'; // red for reject
    } else{
      return '#a6c3e3ff'; 
    }
  };

  const getNotificationTypeIcon = (title: string): string => {
    if (isActionableNotification(title)) {
      return 'alert-circle'; 
    } else if (isViewOnlyNotification(title)) {
      return 'checkmark-circle'; 
    } else {
      return 'information-circle'; 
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
  

  // const relevantNotifications = React.useMemo(() => {
  //   if (!user?.userId) return notifications;

  //   return notifications.filter(notification => {
  //     console.log(
  //   'Notification ID:',
  //   notification.id,
  //   'status_code:',
  //   JSON.stringify(notification.status_code)
  // );
  //     // Show all non-leave notifications
  //     if (notification.related_entity_type !== 'leave') {
  //       return true;
  //     }
  //     if (notification.status_code==='PENDING_HR'){
  //       console.log(`Hiding notification ${notification.id}- Status is PENDING_HR (user already acted)`);         
  //       return false;
  //     }

  //     // For leave notifications, find the related leave
  //     const relatedLeave = leaves.find(
  //       leave => leave.id === notification.related_entity_id
  //     );

  //     if (!relatedLeave?.approval_details) {
  //       return true; // Show if we can't determine
  //     }

  //     const { approval_details } = relatedLeave;

  //     // Check if current user already acted on this leave
  //     const userAlreadyActed = approval_details.approval_history?.some(
  //       (history: any) => 
  //         history.approver_id === Number(user.userId) && 
  //         (history.action === 'APPROVED' || history.action === 'REJECTED')
  //     );

  //     if (userAlreadyActed) {
  //       console.log(`Filtering out notification - User ${user.userId} already acted on leave ${relatedLeave.id}`);
  //       return false; // Hide notification if user already acted
  //     }

  //     // Check if leave is fully approved or rejected
  //     if (approval_details.is_fully_approved || approval_details.is_rejected) {
  //       console.log(`Filtering out notification - Leave ${relatedLeave.id} is fully approved/rejected`);
  //       return false; 
  //     }


  //     // Check if it's the current user's turn to approve
  //     const isUsersTurn = approval_details.next_approvers?.some(
  //       (approver: any) => approver.approver_id === Number(user.userId)
  //     );

  //     if (!isUsersTurn) {
  //       console.log(`Hiding notification - Not user ${user.userId}'s turn for leave ${relatedLeave.id}`);
  //       return false; 
  //     }

  //     return true;
  //   });
  // }, [notifications, leaves, user?.userId]);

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

        //  Own leave show always
        if (isOwnLeave) {
            return true;
        }
        // Non-leave notifications 
        if (!isLeave) {
            return true;
        }
        //  HR (role_id = 4)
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

        //RULE 4: Supervisor (role_id = 1,3,5)
    //     if (isSV) {
    //         // Hide if status is PENDING_HR or terminal
    //         if (notification.status_code === 'PENDING_HR' || isTerminalStatus) {
    //             return false;
    //         }
    //         // Show actionable notifications that supervisor can still act on
    //         const shouldShow = isActionableNotification(notification.title);
    //         return shouldShow;
    //     }
    //     //  Everyone else  hide
    //     return false;
    // });
    // For Supervisor (role_id = 1,3,5)
        if (isSV) {
            // Hide only PENDING_HR (not supervisor's responsibility anymore)
            if (notification.status_code === 'PENDING_HR' || notification.status_code === 'REJECTED' || notification.status_code === 'FULLY_APPROVED') {
                return false;
            }
            // Show everything else (including terminal statuses for history)
            return true;
        }
        // Default: hide for other roles
        return false;
    });
    return filtered;
}, [notifications, leaves, user?.userId, userRoleId,approvalDetailsCache]);


  // const openDetails = async (item: Notification) => {
  //   setSelectedItem(item);
  //   setModalVisible(true);
  //   setLoadingLeave(true);
    
  //   if (!item.is_read && user?.userId) {
  //     await markAsRead(item.id, Number(user.userId));
  //   }

  //   if (item.related_entity_type === 'leave' && item.related_entity_id) {
  //     try {
  //       // Fetch leave details
  //       const fetchedLeave = await fetchLeaveById(item.related_entity_id);
  //       setLeaveDetails(fetchedLeave || null);

  //       const approvalHistory = await fetchApprovalHistory(item.related_entity_id);
  //       setApprovalDetails(approvalHistory);
        
  //     } catch (error) {
  //       console.error('Error fetching leave details:', error);
  //       setLeaveDetails(null);
  //       setApprovalDetails(null);
  //     }
  //   } else {
  //     setLeaveDetails(null);
  //     setApprovalDetails(null);
  //   }
  //   setLoadingLeave(false);
  // };
  const openDetails = async (item: Notification) => {
  const isLeaveEntity = item.related_entity_type === 'leave' || item.related_entity_type === 'leave_applications';
  
  // Check if this notification is about user's own leave (read-only)
  const isOwnLeave = leaves.find(leave => leave.id === item.related_entity_id);
  
  // Only navigate directly if it's actionable AND NOT the user's own leave
  if (isActionableNotification(item.title) && isLeaveEntity && item.related_entity_id && !isOwnLeave) {
    // Mark as read first
    if (!item.is_read && user?.userId) {
      await markAsRead(item.id, Number(user.userId));
    }
    
    // Navigate to LeaveApproval in the root stack
    const parentNav = navigation.getParent();
    
    if (parentNav) {
      // @ts-ignore
      parentNav.navigate('LeaveApproval', {
        notificationId: item.id,
        leaveId: item.related_entity_id,
      });
      return; // Exit early, don't open modal
    } else {
      Alert.alert('Error', 'Cannot navigate to leave approval');
      return;
    }
  }
  
  // For all other notifications (including user's own leave), show modal as usual
  setSelectedItem(item);
  setModalVisible(true);
  setLoadingLeave(true);
  
  if (!item.is_read && user?.userId) {
    await markAsRead(item.id, Number(user.userId));
  }

  if (isLeaveEntity && item.related_entity_id && !isOwnLeave) {
    try {
      const fetchedLeave = await fetchLeaveById(item.related_entity_id);
      setLeaveDetails(fetchedLeave || null);

      const approvalHistory = await fetchApprovalHistory(item.related_entity_id);
      setApprovalDetails(approvalHistory);
      
    } catch (error) {
      console.error('Error fetching leave details:', error);
      setLeaveDetails(null);
      setApprovalDetails(null);
    }
  } else {
    setLeaveDetails(null);
    setApprovalDetails(null);
  }
  setLoadingLeave(false);
};

  const canUserActOnLeave = React.useMemo(() => {
    if (!selectedItem || !approvalDetails || !user?.userId) {
      return false;
    }

    // Check if user already acted
    const userAlreadyActed = approvalDetails.approval_history?.some(
      (history: any) => 
        history.approver_id === Number(user.userId) && 
        (history.action === 'APPROVED' || history.action === 'REJECTED')
    );

    if (userAlreadyActed) {
      return false;
    }

    // Check if it's user's turn
    const isUsersTurn = approvalDetails.next_approvers?.some(
      (approver: any) => approver.approver_id === Number(user.userId)
    );

    return isUsersTurn;
  }, [selectedItem, approvalDetails, user?.userId]);

  const handleAction = async (notification: Notification, action: 'approved' | 'rejected') => {
  if (!user?.userId || !notification.related_entity_id) {
    Alert.alert('Error', 'Missing required information');
    return;
  }

  const latestApprovalDetails = await fetchApprovalHistory(notification.related_entity_id);
  
  if (!latestApprovalDetails) {
    Alert.alert('Error', 'Could not fetch approval details');
    return;
  }

  const userAlreadyActed = latestApprovalDetails.approval_history?.some(
    (history: any) => 
      history.approver_id === Number(user.userId) && 
      (history.action === 'APPROVED' || history.action === 'REJECTED')
  );

  if (userAlreadyActed) {
    Alert.alert('Already Actioned', 'You have already acted on this leave request.');
    setModalVisible(false); //  Close modal
    await fetchNotifications(Number(user.userId));
    await fetchLeaves(Number(user.userId));
    return;
  }

  const isUsersTurn = latestApprovalDetails.next_approvers?.some(
    (approver: any) => approver.approver_id === Number(user.userId)
  );

  if (!isUsersTurn) {
    Alert.alert('Not Your Turn', 'It is not your turn to approve this leave request.');
    setModalVisible(false); 
    await fetchNotifications(Number(user.userId));
    await fetchLeaves(Number(user.userId));
    return;
  }

  const actionText = action === 'approved' ? 'Approve' : 'Reject';
  const actionValue = action === 'approved' ? 'APPROVED' : 'REJECTED';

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
        onPress: () => {
          prompt(
            'Add Comment',
            'Would you like to add a comment? (Optional)',
            [
              // {
              //   text: 'Skip',
              //   style: 'cancel',
              //   onPress: async () => {
              //     // Submit without comment
              //     await submitAction(notification, actionValue, '');
              //   }
              // },
              {
                text: 'Submit',
                onPress: async (comments?: string) => {
                  // Submit with comment
                  await submitAction(notification, actionValue, comments?.trim() || '');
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

  // Helper function to submit the action
  const submitAction = async (notification: Notification, actionValue: string, comments: string) => {
    setActionLoading(true);
    try {
      let leave = leaveDetails;
      if (!leave) {
        leave = await fetchLeaveById(notification.related_entity_id!);
      }

      if (!leave || !leave.leave_type_id) {
        throw new Error('Leave details not found');
      }

      await reviewLeaveApplication(notification.related_entity_id, {
        action: actionValue as 'APPROVED' | 'REJECTED',
        comments: comments,
        leave_type_id: leave.leave_type_id,
        hr_edit: false,
        hr_edit_remarks: ''
      });

      await markAsRead(notification.id, Number(user.userId));
      
      Alert.alert(
        'Success', 
        `Leave request ${action === 'approved' ? 'approved' : 'rejected'} successfully!`
      );
      
      setModalVisible(false); 
      await fetchNotifications(Number(user.userId));
      await fetchLeaves(Number(user.userId));
    } catch (error: any) {
      console.error('Error updating leave request:', error);
      Alert.alert(
        'Error', 
        error.message || `Failed to ${action} leave request. Please try again.`
      );
    } finally {
      setActionLoading(false);
    }
  };
};

const handleApprove = async () => {
  if (!selectedItem || !user?.userId || !selectedItem.related_entity_id) {
    Alert.alert('Error', 'Missing required information');
    return;
  }

  // CHANGED: First ask "Are you sure?"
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
          //  After confirming, ask for optional comment
          prompt(
            'Add Comment',
            'Would you like to add a comment? (Optional)',
            [
              // {
              //   text: 'Skip',
              //   style: 'cancel',
              //   onPress: async () => {
              //     // Submit without comment
              //     await submitApproval('');
              //   }
              // },
              {
                text: 'Submit',
                onPress: async (comments? : string) => {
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
    setActionLoading(true);
    try {
      let leave = leaveDetails;
      if (!leave) {
        leave = await fetchLeaveById(selectedItem.related_entity_id!);
      }

      if (!leave) {
        throw new Error('Leave details not found');
      }

      if (!leave.leave_type_id) {
        throw new Error('Leave type ID not found');
      }

      await reviewLeaveApplication(selectedItem.related_entity_id, {
        action: 'APPROVED',
        comments: comments,
        leave_type_id: leave.leave_type_id,
        hr_edit: false,
        hr_edit_remarks: ''
      });

      await markAsRead(selectedItem.id, Number(user.userId));
      Alert.alert('Success', 'Leave request approved successfully!');
      setModalVisible(false);
      
      if (user?.userId) {
        await fetchNotifications(Number(user.userId));
        await fetchLeaves(Number(user.userId));
      }
    } catch (error: any) {
      console.error('Error approving leave:', error);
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
  if (!selectedItem || !user?.userId || !selectedItem.related_entity_id) {
    Alert.alert('Error', 'Missing required information');
    return;
  }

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
          //  NEW: After confirming, ask for optional comment
          prompt(
            'Add Comment',
            'Would you like to add a comment? (Optional)',
            [
              // {
              //   text: 'Skip',
              //   style: 'cancel',
              //   onPress: async () => {
              //     // Submit without comment
              //     await submitRejection('');
              //   }
              // },
              {
                text: 'Submit',
                onPress: async (comments?: string) => {
                  // Submit with comment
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
    setActionLoading(true);
    try {
      let leave = leaveDetails;
      if (!leave) {
        leave = await fetchLeaveById(selectedItem.related_entity_id!);
      }

      if (!leave) {
        throw new Error('Leave details not found');
      }

      if (!leave.leave_type_id) {
        throw new Error('Leave type ID not found');
      }

      await reviewLeaveApplication(selectedItem.related_entity_id, {
        action: 'REJECTED',
        comments: comments,
        leave_type_id: leave.leave_type_id,
        hr_edit: false,
        hr_edit_remarks: ''
      });

      await markAsRead(selectedItem.id, Number(user.userId));
      Alert.alert('Success', 'Leave request rejected.');
      setModalVisible(false);
      
      if (user?.userId) {
        await fetchNotifications(Number(user.userId));
        await fetchLeaves(Number(user.userId));
      }
    } catch (error: any) {
      console.error('Error rejecting leave:', error);
      Alert.alert(
        'Error', 
        error.message || 'Failed to reject leave request. Please try again.'
      );
    } finally {
      setActionLoading(false);
    }
  };
};

const handleRefer = () => {
  if (!selectedItem || !selectedItem.related_entity_id) {
    Alert.alert('Error', 'Cannot navigate to leave approval');
    return;
  }
  // Close the modal
  setModalVisible(false);
  // Navigate to LeaveApproval in the root stack
  const parentNav = navigation.getParent();
  
  if (parentNav) {
    // @ts-ignore
    parentNav.navigate('LeaveApproval', {
      notificationId: selectedItem.id,
      leaveId: selectedItem.related_entity_id,
    });
  }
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
    
    // Condition 3: Add more conditions as needed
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


  const renderItem = ({ item }: { item: Notification }) => {

  const { title, subtitle } = getTransformedTitle(item.title);
  const isHR = userRoleId === 4;
  
  // Check if this notification is about user's own leave (read-only)
  const isOwnLeave = leaves.find(leave => leave.id === item.related_entity_id);
  
  // Check if user already acted based on status_code
  // const userAlreadyActed = item.status_code === 'PENDING_HR' || 
  //                           item.status_code === 'FULLY_APPROVED' || 
  //                           item.status_code === 'APPROVED' || 
  //                           item.status_code === 'REJECTED'||
  //                           (!isHR && item.status_code === 'PENDING_HR'); 

  const isTerminalStatus =
    item.status_code === 'FULLY_APPROVED' ||
    item.status_code === 'APPROVED' ||
    item.status_code === 'REJECTED';

  // Has this user already acted?
  const userAlreadyActed = isHR
    ? isTerminalStatus               // HR can act until terminal
    : item.status_code === 'PENDING_HR' || isTerminalStatus;
  
  // Only show buttons if: it's actionable AND NOT user's own leave AND user hasn't acted yet
  const shouldShowActionButtons = isActionableNotification(item.title) && 
                                   !isOwnLeave && 
                                   !userAlreadyActed;
  
  return (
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
            <View style={styles.titleTextContainer}>
              <Text style={styles.notificationTitle} numberOfLines={1}>
                {title}
              </Text>
              {/* {subtitle && (
                <Text style={styles.notificationSubtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              )} */}
            </View>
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

        {shouldShowActionButtons && (
          <View style={styles.quickActionButtons}>
            <TouchableOpacity
              style={[styles.quickButton, styles.quickApproveButton]}
              onPress={(e) => {
                e.stopPropagation();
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
                e.stopPropagation();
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
};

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
        <TouchableOpacity 
          style={styles.markAllButton}
          onPress={handleMarkAllAsRead}
          disabled={markingAllAsRead}
        >
          {markingAllAsRead ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="checkmark-done" size={24} color="#fff" />
          )}
        </TouchableOpacity>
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

      <FlatList
        data={selectedTab === 'notifications' ? relevantNotifications : inbox}
        renderItem={renderItem}
        keyExtractor={(item) => `${item.id}-${item.is_read}-${item.status_code}`} 
        contentContainerStyle={[
          styles.listContainer,
          { paddingBottom: Platform.OS === 'ios' ? 100 : 80 } // Add this line
        ]}

        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      />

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
                  <View style={styles.modalTitleTextContainer}>
                    <Text style={styles.modalTitle}>
                      {getTransformedTitle(selectedItem.title).title}
                    </Text>
                    {/* {getTransformedTitle(selectedItem.title).subtitle && (
                      <Text style={styles.modalSubtitle}>
                        {getTransformedTitle(selectedItem.title).subtitle}
                      </Text>
                    )} */}
                  </View>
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

                  {approvalDetails && (
                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Approval Progress</Text>
                      <Text style={styles.fieldValue}>
                        {approvalDetails.approval_progress} - Tier {approvalDetails.current_tier} of {approvalDetails.total_tiers}
                      </Text>
                    </View>
                  )}

                  {approvalDetails && approvalDetails.approval_history && approvalDetails.approval_history.length > 0 && (
                    <View style={styles.detailsSection}>
                      <Text style={styles.sectionTitle}>Approval History</Text>
                      {approvalDetails.approval_history.map((history: any, index: number) => (
                        <View key={index} style={styles.historyItem}>
                          <View style={styles.detailRow}>
                            <Ionicons 
                              name={history.action === 'APPROVED' ? 'checkmark-circle' : 'close-circle'} 
                              size={18} 
                              color={history.action === 'APPROVED' ? '#10B981' : '#DC2626'} 
                            />
                            <Text style={styles.detailLabel}>Tier {history.tier_level}:</Text>
                            <Text style={[
                              styles.detailValue,
                              { color: history.action === 'APPROVED' ? '#10B981' : '#DC2626' }
                            ]}>
                              {history.action}
                            </Text>
                          </View>
                          <View style={styles.detailRow}>
                            <Ionicons name="person-outline" size={18} color="#666" />
                            <Text style={styles.detailLabel}>By:</Text>
                            <Text style={styles.detailValue}>{history.approver_name}</Text>
                          </View>
                          <View style={styles.detailRow}>
                            <Ionicons name="time-outline" size={18} color="#666" />
                            <Text style={styles.detailLabel}>At:</Text>
                            <Text style={styles.detailValue}>
                              {new Date(history.action_at).toLocaleString()}
                            </Text>
                          </View>
                          {history.comments && (
                            <View style={styles.detailRow}>
                              <Ionicons name="chatbox-outline" size={18} color="#666" />
                              <Text style={styles.detailLabel}>Comments:</Text>
                              <Text style={styles.detailValue}>{history.comments}</Text>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  {approvalDetails && approvalDetails.next_approvers && approvalDetails.next_approvers.length > 0 && (
                    <View style={styles.detailsSection}>
                      <Text style={styles.sectionTitle}>Pending Approval From</Text>
                      {approvalDetails.next_approvers.map((approver: any, index: number) => (
                        <View key={index} style={styles.detailRow}>
                          <Ionicons name="person-outline" size={18} color="#F59E0B" />
                          <Text style={styles.detailLabel}>Tier {approver.tier_level}:</Text>
                          <Text style={styles.detailValue}>
                            {approver.approver_name} ({approver.approver_type})
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </>
              )}

              {!loadingLeave && !leaveDetails && (
                <>
                  <View style={styles.messageContainer}>
                    <Text style={styles.fieldLabel}>Status</Text>
                    <Text style={styles.fieldValue}>{selectedItem.title}</Text>
                  </View>

                  <View style={styles.messageContainer}>
                    <Text style={styles.fieldLabel}>Message</Text>
                    <Text style={styles.fieldValue}>{selectedItem.message}</Text>
                  </View>
                </>
              )}

              {/* Action Buttons - Only show if user can act */}
              {!loadingLeave && canUserActOnLeave && isActionableNotification(selectedItem.title) && (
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
              {/* NEW: REFER Button */}
              {/* {!loadingLeave && isActionableNotification(selectedItem.title) && (
                <TouchableOpacity
                  style={styles.referButton}
                  onPress={handleRefer}
                >
                  <Ionicons name="arrow-forward-circle" size={20} color="#1E3A8A" />
                  <Text style={styles.referButtonText}>View in Leave Approvals</Text>
                </TouchableOpacity>
              )} */}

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
  titleTextContainer: {
    flex: 1,
  },
  notificationSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
    fontWeight: '400',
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
  referButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#1E3A8A',
    marginBottom: 12,
    gap: 8,
  },
  referButtonText: {
    color: '#1E3A8A',
    fontSize: 16,
    fontWeight: '600',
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
  historyItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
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
  modalTitleTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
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
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E3A8A',
    flex: 1,
  },
  markAllButton: {
    padding: 5,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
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