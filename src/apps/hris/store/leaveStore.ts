import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { ApiError } from '../../../shared/services/api';
import { useAuthStore } from './authstores';

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

export interface LeaveFormPayload {
  leave_type_id: number;
  start_date: string; // YYYY-MM-DD
  end_date: string;
  leave_duration: string; 
  leave_reason: string;
  leave_address?: string;
  backup_person_id?: number;
  document_id?: number;
}
export interface ApprovalHistoryItem {
  action: 'APPROVED' | 'REJECTED';
  comments: string;
  action_at: string;
  tier_level: number;
  approver_id: number;
  approver_name: string;
}

export interface ApprovalDetails {
  is_rejected: boolean;
  total_tiers: number;
  current_tier: number;
  next_approvers: Array<{
    tier_level: number;
    approver_id: number;
    approver_name: string;
    approver_type: string;
    approver_email: string;
  }>;
  approval_history: ApprovalHistoryItem[];
  approval_progress: string;
  is_fully_approved: boolean;
  leave_application_id: number;
}

export interface Leave {
  id: number;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'pending' | 'approved' | 'rejected';
  reason?: string;
  leave_address?: string;
  created_at?: string;
  status_name?: string;
  status_code?: string;
  leave_type_name?: string;
  leave_type_id: number;
  approval_details?: ApprovalDetails;
  attachment_url?: string;
  employee_id?: number; // Added to identify owner
  employee_name?: string; // Added to show who requested
}
export interface LeaveType {
  id: number;
  code: string;
  description: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  is_active: boolean;
}
export interface LeaveReviewPayload {
  action: 'APPROVED' | 'REJECTED';
  comments?: string;
  leave_type_id: number;
  hr_edit?: boolean;
  hr_edit_remarks?: string;
}
//documents type
export interface DocumentType {
  id: number;
  code: string;
  name: string;
  category: string;
  description: string;
  requires_expiry: boolean;
  requires_document_no: boolean;
  is_mandatory: boolean;
  allowed_file_types: string[];
  max_file_size: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
}

interface LeaveState {
  leaves: Leave[];
  subordinateLeaves: Leave[];
  leaveTypes: LeaveType[]; 
  documentTypes: DocumentType[];
  loading: boolean;
  error: string | null;
  submitting: boolean;
  
  fetchLeaves: (employeeId: number) => Promise<void>;
  fetchSubordinateLeaves: (employeeId: number) => Promise<void>;
  fetchLeaveTypes: () => Promise<void>;
  fetchDocumentTypes: () => Promise<void>;
  submitLeave: (payload: LeaveFormPayload) => Promise<any>;
  fetchLeaveById: (leaveId: number) => Promise<Leave | null>;
  fetchApprovalHistory: (leaveId: number) => Promise<ApprovalDetails | null>;
  reviewLeaveApplication: (leaveId: number, payload: LeaveReviewPayload) => Promise<any>;
  withdrawLeave: (leaveId: number) => Promise<any>;
  clearError: () => void;
}

export const useLeaveStore = create<LeaveState>((set, get) => ({
  leaves: [],
  subordinateLeaves: [], 
  leaveTypes: [],
  documentTypes: [],
  loading: false,
  error: null,
  submitting: false,

  fetchLeaveTypes: async () => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(
        `${API_BASE_URL}/hr/leave-types`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch leave types',
          statusCode: response.status,
        } as ApiError;
      }

      set({ leaveTypes: data.data.leaveTypes || [] });
    } catch (error: any) {
      //console.error('Fetch leave types error:', error);
      set({ 
        error: error.message || 'Failed to fetch leave types'
      });
    }
  },

  fetchDocumentTypes: async () => {
    try {
      const token = useAuthStore.getState().token;
      
      const response = await fetch(
        `${API_BASE_URL}/hr/document-types`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        //console.error('Response is not JSON. Content-Type:', contentType);
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch document types',
          statusCode: response.status,
        } as ApiError;
      }

      set({ documentTypes: data.data.documentTypes || [] });
    } catch (error: any) {
      //console.error('Fetch document types error:', error);
      set({ 
        error: error.message || 'Failed to fetch document types'
      });
    }
  },

 fetchLeaves: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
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

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }
      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch leaves',
          statusCode: response.status,
        } as ApiError;
      }

      const transformedLeaves: Leave[] = (data.data.leave_applications || []).map((item: any) => ({
        id: item.id,
        type: item.leave_type_code || 'N/A',
        leave_type_name: item.leave_type_name,
        leave_type_id: item.leave_type_id,
        startDate: item.start_date,
        endDate: item.end_date,
        days: parseFloat(item.total_days) || 0,
        status: item.status_code?.toLowerCase().includes('pending') ? 'pending' 
               : item.status_code?.toLowerCase().includes('approved') ? 'approved'
               : item.status_code?.toLowerCase().includes('rejected') ? 'rejected'
               : item.status_code === 'WITHDRAWN' ? 'withdrawn' 
               : 'pending',
        status_name: item.status_name,
        status_code: item.status_code,
        reason: item.leave_reason,
        leave_address: item.leave_address,
        created_at: item.created_at,
        approval_details: item.approval_details,
        attachment_url: item.attachment_url,
      }));

      set({ leaves: transformedLeaves, loading: false });
    } catch (error: any) {
      //console.error('Fetch leaves error:', error);
      set({ 
        error: error.message || 'Failed to fetch leave history', 
        loading: false 
      });
    }
  },

  withdrawLeave: async (leaveId: number) => {
    set({ submitting: true, error: null });
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/${leaveId}/withdraw`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to withdraw leave',
          statusCode: response.status,
        } as ApiError;
      }

      set({ submitting: false });
      return data;
    } catch (error: any) {
      set({
        submitting: false,
        error: error.message || 'Failed to withdraw leave application',
      });
      throw error;
    }
  },

  fetchSubordinateLeaves: async (employeeId: number) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/subordinate/${employeeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        }
      );

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`);
      }
      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Failed to fetch subordinate leaves',
          statusCode: response.status,
        } as ApiError;
      }

      const transformedLeaves: Leave[] = (data.data.leave_applications || []).map((item: any) => ({
        id: item.id,
        type: item.leave_type_code || 'N/A',
        leave_type_name: item.leave_type_name,
        leave_type_id: item.leave_type_id,
        startDate: item.start_date,
        endDate: item.end_date,
        days: parseFloat(item.total_days) || 0,
        status: item.status_code?.toLowerCase().includes('pending') ? 'pending' 
               : item.status_code?.toLowerCase().includes('approved') ? 'approved'
               : item.status_code?.toLowerCase().includes('rejected') ? 'rejected'
               : 'pending',
        status_name: item.status_name,
        status_code: item.status_code,
        reason: item.leave_reason,
        leave_address: item.leave_address,
        created_at: item.created_at,
        approval_details: item.approval_details,
        attachment_url: item.attachment_url,
        employee_id: item.employee_id,
        employee_name: item.employee_name,
      }));

      set({ subordinateLeaves: transformedLeaves, loading: false });
    } catch (error: any) {
      //console.error('Fetch subordinate leaves error:', error);
      set({ 
        error: error.message || 'Failed to fetch subordinate leaves', 
        loading: false 
      });
    }
  },

  fetchLeaveById: async (leaveId: number): Promise<Leave | null> => {
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        //console.error('No authentication token found');
        return null;
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/${leaveId}`,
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
          message: data.message || 'Failed to fetch leave application',
          statusCode: response.status,
        } as ApiError;
      }

      const item = data.data?.leave_application || data.leave_application || data.data;

      if (!item) {
        //console.error('No leave application data in response');
        return null;
      }

      const transformedLeave: Leave = {
        id: item.id,
        type: item.leave_type_code || 'N/A',
        leave_type_name: item.leave_type_name,
        leave_type_id: item.leave_type_id,
        startDate: item.start_date,
        endDate: item.end_date,
        days: parseFloat(item.total_days) || 0,
        status: item.status_code?.toLowerCase().includes('pending') ? 'pending' 
               : item.status_code?.toLowerCase().includes('approved') ? 'approved'
               : item.status_code?.toLowerCase().includes('rejected') ? 'rejected'
               : 'pending',
        status_name: item.status_name,
        status_code: item.status_code,
        reason: item.leave_reason,
        leave_address: item.leave_address,
        created_at: item.created_at,
        approval_details: item.approval_details,
        attachment_url: item.attachment_url,
      };

      //console.log(`Fetched leave ${leaveId}`);
      return transformedLeave;

    } catch (error: any) {
      //console.error('Fetch leave by ID error:', error);
      return null;
    }
  },

  fetchApprovalHistory: async (leaveId: number): Promise<ApprovalDetails | null> => {
    try {
      const token = useAuthStore.getState().token;

      if (!token) {
        //console.error('No authentication token found');
        return null;
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/${leaveId}/approval-history`,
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

      const result = await response.json();

      if (!response.ok) {
        throw {
          message: result.message || 'Failed to fetch approval history',
          statusCode: response.status,
        } as ApiError;
      }
      return result.data || null;

    } catch (error: any) {
      console.error(' Fetch approval history error:', error);
      return null;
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
      console.error('Submit leave error:', error);
      set({ 
        submitting: false,
        error: error.message || 'Failed to submit leave request'
      });
      throw error;
    }
  },

  reviewLeaveApplication: async (leaveId: number, payload: LeaveReviewPayload) => {
    set({ submitting: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/${leaveId}/review`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Response is not JSON. Content-Type:', contentType);
        console.error('Response body:', text.substring(0, 500));
        throw new Error(
          `Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.message || 'Leave review failed',
          statusCode: response.status,
        } as ApiError;
      }

      set({ submitting: false });
      return data;
    } catch (error: any) {
      console.error('Review leave error:', error);
      set({
        submitting: false,
        error: error.message || 'Failed to review leave application',
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
