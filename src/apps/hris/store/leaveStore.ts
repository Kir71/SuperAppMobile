import { EXPO_API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { ApiError } from '../../../shared/services/api';
import { useAuthStore } from './authstores';

export const API_BASE_URL = EXPO_API_BASE_URL;

export interface LeaveFormPayload {
  leave_type_id: number;
  start_date: string; // YYYY-MM-DD
  end_date: string;
  leave_duration: string; // Full Day / Half Day A.M / Half Day P.M
  reason: string;
  leave_address?: string;
  backup_person_id?: number;
}

export interface Leave {
  id: number;
  type: string; // Leave type code (AL, ML, etc.)
  startDate: string;
  endDate: string;
  days: number;
  status: 'pending' | 'approved' | 'rejected';
  reason?: string;
  leave_address?: string;
  created_at?: string;
}

interface LeaveState {
  leaves: Leave[];
  loading: boolean;
  error: string | null;
  submitting: boolean;
  
  fetchLeaves: (employeeId: number) => Promise<void>;
  submitLeave: (payload: LeaveFormPayload) => Promise<any>;
  clearError: () => void;
}

export const useLeaveStore = create<LeaveState>((set, get) => ({
  leaves: [],
  loading: false,
  error: null,
  submitting: false,

  fetchLeaves: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
      //const token = await AsyncStorage.getItem('auth_token');
      const token = useAuthStore.getState().token;
      
      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/employee/${employeeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        }
      );

      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Response is not JSON. Content-Type:', contentType);
        console.error('❌ Response body:', text.substring(0, 500));
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch leaves',
          statusCode: response.status,
        } as ApiError;
      }

      // Transform API response to match Leave interface
      const transformedLeaves: Leave[] = (data.data || []).map((item: any) => ({
        id: item.id,
        type: item.leave_type_code || item.leave_type?.code || 'N/A',
        startDate: item.start_date,
        endDate: item.end_date,
        days: item.total_days || 0,
        status: item.status?.toLowerCase() || 'pending',
        reason: item.reason,
        leave_address: item.leave_address,
        created_at: item.created_at,
      }));

      set({ leaves: transformedLeaves, loading: false });
    } catch (error: any) {
      console.error('❌ Fetch leaves error:', error);
      set({ 
        error: error.message || 'Failed to fetch leave history', 
        loading: false 
      });
    }
  },

  submitLeave: async (payload: LeaveFormPayload) => {
    set({ submitting: true, error: null });
    try {
      //const token = await AsyncStorage.getItem('auth_token');
      const token = useAuthStore.getState().token;
      
      const response = await fetch(`${API_BASE_URL}/hr/leave-applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify(payload),
      });

  

      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Response is not JSON. Content-Type:', contentType);
        console.error('❌ Response body:', text.substring(0, 500));
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }

      const data = await response.json();
 

      if (!response.ok) {
        throw {
          message: data.message || 'Leave submission failed',
          statusCode: response.status,
        } as ApiError;
      }

      set({ submitting: false });
      
      // Refresh leave list after successful submission
      const employeeId = data.data?.employee_id;
      if (employeeId) {
  
        await get().fetchLeaves(employeeId);
      }


      return data;
    } catch (error: any) {
      console.error('❌ Submit leave error:', error);
      set({ 
        submitting: false,
        error: error.message || 'Failed to submit leave request'
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
