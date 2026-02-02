import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { ApiError } from '../../../shared/services/api';
import { useAuthStore } from './authstores';

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

export interface NotificationMetadata {
  final_approver_id?: number;
  final_approver_name?: string;
  tier_level?: number;
  approver_id?: number;
  approver_name?: string;
  [key: string]: any;
}

export interface Notification {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number | null;
  employee_id: number;
  notification_type: string;
  title: string;
  message: string;
  priority_level: 'low' | 'normal' | 'high' | 'urgent';
  related_entity_type: string;
  related_entity_id: number;
  action_url: string;
  is_read: boolean;
  read_at: string | null;
  expires_at: string | null;
  metadata: NotificationMetadata;
  status_code: string;
}

interface NotificationState {
  notifications: Notification[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  unreadCount: number;

  fetchNotifications: (employeeId: number, page?: number) => Promise<void>;
  fetchUnreadCount: (employeeId: number) => Promise<void>;
  markAsRead: (notificationId: number,employeeId: number) => Promise<ApiSuccessResponse>;
  markAllAsRead: (employeeId: number) => Promise<void>;
  clearError: () => void;
}

export interface ApiSuccessResponse<T = any> {
  status: string;
  data: T;
}


export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,
  unreadCount: 0,

  fetchNotifications: async (employeeId: number, page: number = 1) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        throw new Error('No authentication token found');
      }
      //console.log(`Fetching notifications for employee ${employeeId}...`);
      const response = await fetch(
        `${API_BASE_URL}/hr/notifications/employee/${employeeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(
          `Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch notifications',
          statusCode: response.status,
        } as ApiError;
      }

      const notifications = data.notifications || [];
      //console.log(`Fetched ${notifications.length} notifications`);
      set({
        notifications,
        total: data.total || 0,
        page: data.page || 1,
        totalPages: data.totalPages || 1,
        loading: false,
      });

      await get().fetchUnreadCount(employeeId);
    } catch (error: any) {
      console.error('Fetch notifications error:', error);
      set({
        error: error.message || 'Failed to fetch notifications',
        loading: false,
      });
    }
  },

  fetchUnreadCount: async (employeeId: number) => {
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/notifications/unread-count/employee/${employeeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Response is not JSON. Content-Type:', contentType);
        throw new Error(
          `Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch unread count',
          statusCode: response.status,
        } as ApiError;
      }

      set({ unreadCount: data.data?.unread_count || 0 });
    } catch (error: any) {
      console.error('Fetch unread count error:', error);
    }
  },

  markAsRead: async (notificationId: number, employeeId: number) => {
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/notifications/${notificationId}/employee/${employeeId}/read`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Response is not JSON. Content-Type:', contentType);
        throw new Error(
          `Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`
        );
      }

      const data = await response.json();
      //console.log("markAsRead response data",response);
      //console.log("markAsRead response data",data);

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to mark notification as read',
          statusCode: response.status,
        } as ApiError;
      }

      const notifications = get().notifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, is_read: true, read_at: new Date().toISOString() }
          : notification
      );

      const unreadCount = Math.max(0, get().unreadCount - 1);

      set({ notifications, unreadCount });

      return data
      //console.log('Notification marked as read successfully');
    } catch (error: any) {
      console.error('Mark as read error:', error);
      throw error;
    }
  },

  markAllAsRead: async (employeeId: number) => {
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/notifications/read-all/employee/${employeeId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Response is not JSON. Content-Type:', contentType);
        throw new Error(
          `Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to mark all notifications as read',
          statusCode: response.status,
        } as ApiError;
      }

      const notifications = get().notifications.map((notification) => ({
        ...notification,
        is_read: true,
        read_at: notification.read_at || new Date().toISOString(),
      }));

      set({ notifications, unreadCount: 0 });
    } catch (error: any) {
      console.error('Mark all as read error:', error);
      set({
        error: error.message || 'Failed to mark all notifications as read',
      });
    }
  },

  clearError: () => set({ error: null }),
}));