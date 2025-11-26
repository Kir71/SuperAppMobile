import { create } from 'zustand';
import { getProfileAPI } from '../../../shared/services/api';

// Types based on your API response
interface LeaveType {
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
}

interface LeaveBalance extends LeaveType {
  id?: number;
  used_days: number;
  balance_days: number;
  last_calculated_at?: string;
  created_at?: string;
  updated_at?: string;
}

interface LeaveEntitlementYear {
  year: number;
  entitlements: Record<string, LeaveType>;
  entitlements_array: Array<LeaveType & { id: number; created_at: string; updated_at: string; created_by: number; updated_by: number }>;
  total_entitled_days: number;
}

interface LeaveBalanceYear {
  year: number;
  balances: Record<string, LeaveBalance>;
  balances_array: LeaveBalance[];
  total_entitled_days: number;
  total_used_days: number;
  total_balance_days: number;
  last_calculated_at: string;
}

interface LeaveRequest {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'approved' | 'pending' | 'rejected';
  days: number;
}

interface LeaveState {
  // State
  leaveEntitlements: LeaveEntitlementYear[];
  leaveBalances: LeaveBalanceYear[];
  leaveHistory: LeaveRequest[];
  selectedYear: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchLeaveDataFromProfile: (userId: number) => Promise<void>;
  fetchLeaveHistory: (userId: number) => Promise<void>;
  submitLeaveRequest: (leaveData: any) => Promise<void>;
  setSelectedYear: (year: number) => void;
  getCurrentYearBalances: () => LeaveBalanceYear | undefined;
  getCurrentYearEntitlements: () => LeaveEntitlementYear | undefined;
  getLeaveBalanceByType: (leaveTypeCode: string) => LeaveBalance | undefined;
  reset: () => void;
}

const initialState = {
  leaveEntitlements: [],
  leaveBalances: [],
  leaveHistory: [],
  selectedYear: new Date().getFullYear(),
  isLoading: false,
  error: null,
};

export const useLeaveStore = create<LeaveState>((set, get) => ({
  ...initialState,

  // Fetch leave entitlements and balances from profile API
  fetchLeaveDataFromProfile: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      // Use your existing getProfileAPI service
      const response = await getProfileAPI(userId.toString());
      
      if (response.status === 'success' && response.data?.employee) {
        const { leaveEntitlements, leaveBalances } = response.data.employee;
        
        set({ 
          leaveEntitlements: leaveEntitlements || [],
          leaveBalances: leaveBalances || [],
          isLoading: false 
        });
      } else {
        throw new Error('Failed to fetch leave data from profile');
      }
    } catch (error) {
      console.error('Error fetching leave data:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch leave data',
        isLoading: false 
      });
    }
  },

  // Fetch leave history (you'll need to create this API endpoint)
  fetchLeaveHistory: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with your actual leave history API endpoint
      // const response = await getLeaveHistoryAPI(userId);
      
      // For now, using mock data until you have the endpoint
      const mockHistory: LeaveRequest[] = [
        {
          id: '1',
          type: 'Annual Leave',
          startDate: 'Dec 25, 2024',
          endDate: 'Dec 26, 2024',
          status: 'approved',
          days: 2,
        },
        {
          id: '2',
          type: 'Medical Leave',
          startDate: 'Nov 15, 2024',
          endDate: 'Nov 15, 2024',
          status: 'pending',
          days: 1,
        },
      ];
      
      set({ 
        leaveHistory: mockHistory,
        isLoading: false 
      });
    } catch (error) {
      console.error('Error fetching leave history:', error);
      set({ 
        error: 'Failed to fetch leave history',
        isLoading: false 
      });
    }
  },

  // Submit leave request (you'll need to create this API endpoint)
  submitLeaveRequest: async (leaveData) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with your actual leave request API endpoint
      // const response = await submitLeaveRequestAPI(leaveData);
      
      // For now, simulating API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newRequest: LeaveRequest = {
        id: Date.now().toString(),
        type: leaveData.leaveType,
        startDate: leaveData.startDate,
        endDate: leaveData.endDate,
        status: 'pending',
        days: leaveData.days,
      };
      
      // Update leave history with new request
      set((state) => ({
        leaveHistory: [newRequest, ...state.leaveHistory],
        isLoading: false,
      }));

      // Note: In production, you should refresh the leave balances
      // after successful submission to get updated used_days
      
    } catch (error) {
      console.error('Error submitting leave request:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to submit leave request',
        isLoading: false 
      });
      throw error;
    }
  },

  // Set selected year for filtering
  setSelectedYear: (year: number) => {
    set({ selectedYear: year });
  },

  // Get current year's balances
  getCurrentYearBalances: () => {
    const { leaveBalances, selectedYear } = get();
    return leaveBalances.find(balance => balance.year === selectedYear);
  },

  // Get current year's entitlements
  getCurrentYearEntitlements: () => {
    const { leaveEntitlements, selectedYear } = get();
    return leaveEntitlements.find(entitlement => entitlement.year === selectedYear);
  },

  // Get specific leave balance by type code (e.g., 'AL', 'ML')
  getLeaveBalanceByType: (leaveTypeCode: string) => {
    const currentYearBalances = get().getCurrentYearBalances();
    return currentYearBalances?.balances[leaveTypeCode];
  },

  // Reset store to initial state
  reset: () => set(initialState),
}));