import { useEffect, useRef } from 'react';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { RootStackParamList } from '../../shared/navigation/types';
import { useNotificationStore } from '../../apps/hris/store/notificationStore';
import { useLeaveStore } from '../../apps/hris/store/leaveStore';

type LeaveApprovalRouteProp = RouteProp<RootStackParamList, 'LeaveApproval'>;

// Define the extended notification type locally
interface ExtendedNotification {
  id: number;
  title: string;
  message: string;
  notification_type: string;
  related_entity_type: string;
  related_entity_id: number;
  is_read: boolean;
  created_at: string;
  updated_at: string;
  read_at: string | null;
  status_code: string;
  metadata: any;
  status?: 'pending' | 'approved' | 'rejected';
  actionedAt?: string;
}

interface UseLeaveApprovalNavigationParams {
  relevantNotifications: any[];
  subordinateLeaves: any[];
  handleCardPress: (notification: any) => Promise<void>;
  setSelectedNotification: (notification: any | null) => void;
  setSelectedLeave: (leave: any) => void;
  setModalVisible: (visible: boolean) => void;
}
/**
 * Custom hook to handle navigation from NotificationsScreen to LeaveApproval
 * Automatically opens the modal for the specific leave when navigating with params
 */
export const useLeaveApprovalNavigation = ({
  relevantNotifications,
  subordinateLeaves,
  handleCardPress,
  setSelectedNotification,
  setSelectedLeave,
  setModalVisible,
}: UseLeaveApprovalNavigationParams) => {
  const route = useRoute<LeaveApprovalRouteProp>();
  const navigation = useNavigation();
  const { fetchLeaveById } = useLeaveStore();

  const hasProcessedRef = useRef(false);

  useEffect(() => {
    const handleNavigationParams = async () => {
      // Check if we have navigation params
      if (!route.params?.notificationId || !route.params?.leaveId) {
        hasProcessedRef.current = false;
        return;
      }

      if (hasProcessedRef.current) {
        return;
      }

      const { notificationId, leaveId } = route.params;

      hasProcessedRef.current = true;

      await new Promise(resolve => setTimeout(resolve, 800));
      // Try to find the notification in relevantNotifications
      const notification = relevantNotifications.find(n => n.id === notificationId);
      
      if (notification) {
        await handleCardPress(notification as ExtendedNotification);
      } else {
        try {
          const leave = await fetchLeaveById(leaveId);
          if (leave) {
            // Create a temporary notification object for display
            const tempNotification: ExtendedNotification = {
              id: notificationId,
              title: 'Leave Request Details',
              message: `Leave Type: ${leave.leave_type_name || 'N/A'}\nEmployee: ${leave.employee_name || 'N/A'}\nDates: ${leave.startDate} to ${leave.endDate}\nDuration: ${leave.days} days`,
              notification_type: 'leave_approval',
              related_entity_type: 'leave_applications',
              related_entity_id: leaveId,
              is_read: false,
              created_at: leave.created_at || new Date().toISOString(),
              updated_at: leave.created_at || new Date().toISOString(), // Use created_at as fallback
              read_at: null,
              status_code: leave.status_code || 'PENDING',
              metadata: {},
              status: 'pending' as const,
            };
            
            setSelectedNotification(tempNotification);
            setSelectedLeave(leave);
            setModalVisible(true);
          } else {
            Alert.alert('Not Found', 'The leave request could not be found.');
          }
        } catch (error) {
          Alert.alert('Error', 'Could not load the leave details');
        }
      }
      navigation.setParams({ notificationId: undefined, leaveId: undefined } as any);
    };
    // Only run if we have the required params
    if (route.params?.notificationId && route.params?.leaveId) {
      handleNavigationParams();
    }
  }, [route.params, relevantNotifications, subordinateLeaves]);

  return route;
};
