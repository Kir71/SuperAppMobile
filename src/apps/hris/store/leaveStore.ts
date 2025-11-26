import { create } from 'zustand';
import { useAuthStore } from '../store/authstores';
import { getProfileAPI } from '../../../shared/services/api';

/* -------------------------------------------------------------------------- */
/*                               TYPE DEFINITIONS                              */
/* -------------------------------------------------------------------------- */

export interface LeaveType {
  leave_type_id: number;
  leave_type_code: string;   // e.g., AL, ML
  leave_type_name: string;   // e.g., Annual Leave
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
}

export interface LeaveBalance extends LeaveType {
  id?: number;
  used_days: number;
  balance_days: number;
  last_calculated_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LeaveEntitlementYear {
  year: number;

  // map example → { AL: LeaveType, ML: LeaveType }
  entitlements: Record<string, LeaveType>;

  // raw array from API
  entitlements_array: Array<
    LeaveType & {
      id: number;
      created_at: string;
      updated_at: string;
      created_by: number;
      updated_by: number;
    }
  >;

  total_entitled_days: number;
}

export interface LeaveBalanceYear {
  year: number;

  // map example → { AL: LeaveBalance, ML: LeaveBalance }
  balances: Record<string, LeaveBalance>;

  // raw array from API
  balances_array: LeaveBalance[];

  total_entitled_days: number;
  total_used_days: number;
  total_balance_days: number;
  last_calculated_at: string;
}

export interface LeaveRequest {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'approved' | 'pending' | 'rejected';
  days: number;
}

/* -------------------------------------------------------------------------- */
/*                                  STORE TYPE                                */
/* -------------------------------------------------------------------------- */

interface LeaveState {
  leaveEntitlements: LeaveEntitlementYear[];
  leaveBalances: LeaveBalanceYear[];
  leaveHistory: LeaveRequest[];

  selectedYear: number;
  isLoading: boolean;
  error: string | null;

  fetchLeaveDataFromProfile: (userId: number) => Promise<void>;
  fetchLeaveHistory: (userId: number) => Promise<void>;
  submitLeaveRequest: (leaveData: any) => Promise<void>;

  setSelectedYear: (year: number) => void;

  getCurrentYearBalances: () => LeaveBalanceYear | undefined;
  getCurrentYearEntitlements: () => LeaveEntitlementYear | undefined;
  getLeaveBalanceByType: (leaveTypeCode: string) => LeaveBalance | undefined;

  reset: () => void;
}

/* -------------------------------------------------------------------------- */
/*                               INITIAL STATE                                */
/* -------------------------------------------------------------------------- */

const initialState: Omit<LeaveState, 
  | "fetchLeaveDataFromProfile"
  | "fetchLeaveHistory"
  | "submitLeaveRequest"
  | "setSelectedYear"
  | "getCurrentYearBalances"
  | "getCurrentYearEntitlements"
  | "getLeaveBalanceByType"
  | "reset"
> = {
  leaveEntitlements: [],
  leaveBalances: [],
  leaveHistory: [],
  selectedYear: new Date().getFullYear(),
  isLoading: false,
  error: null,
};

/* -------------------------------------------------------------------------- */
/*                                  ZUSTAND                                    */
/* -------------------------------------------------------------------------- */

export const useLeaveStore = create<LeaveState>((set, get) => ({
  ...initialState,

  /* ------------------------------------------------------------------------ */
  /*                  FETCH LEAVE ENTITLEMENTS + BALANCES FROM PROFILE        */
  /* ------------------------------------------------------------------------ */
  fetchLeaveDataFromProfile: async (userId: number) => {
  set({ isLoading: true, error: null });

  try {
    // Call profile API (returns Employee object directly)
    const employee = await getProfileAPI(userId.toString());

    if (!employee) {
      throw new Error("Invalid profile response");
    }

    // Extract leave data — adjust if your API has leave data elsewhere
    const leaveEntitlements: LeaveEntitlementYear[] = employee.employmentInfo?.leaveEntitlements ?? [];
    const leaveBalances: LeaveBalanceYear[] = employee.employmentInfo?.leaveBalances ?? [];

    set({
      leaveEntitlements,
      leaveBalances,
      isLoading: false,
    });
  } catch (err) {
    console.error("Error fetching leave data:", err);
    set({
      error: err instanceof Error ? err.message : "Failed to fetch leave data",
      isLoading: false,
    });
  }
},

  /* ------------------------------------------------------------------------ */
  /*                              FETCH LEAVE HISTORY                          */
  /* ------------------------------------------------------------------------ */
  fetchLeaveHistory: async (userId: number) => {
    set({ isLoading: true, error: null });

    try {
      // TODO: Replace with real API call
      const mockHistory: LeaveRequest[] = [
        {
          id: "1",
          type: "Annual Leave",
          startDate: "Dec 25, 2024",
          endDate: "Dec 26, 2024",
          status: "approved",
          days: 2,
        },
        {
          id: "2",
          type: "Medical Leave",
          startDate: "Nov 15, 2024",
          endDate: "Nov 15, 2024",
          status: "pending",
          days: 1,
        },
      ];

      set({
        leaveHistory: mockHistory,
        isLoading: false,
      });
    } catch (err) {
      set({
        error: "Failed to fetch leave history",
        isLoading: false,
      });
    }
  },

  /* ------------------------------------------------------------------------ */
  /*                               SUBMIT LEAVE REQUEST                        */
  /* ------------------------------------------------------------------------ */
  submitLeaveRequest: async (leaveData) => {
    set({ isLoading: true, error: null });

    try {
      // TODO: Call real API
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newRequest: LeaveRequest = {
        id: Date.now().toString(),
        type: leaveData.leaveType,
        startDate: leaveData.startDate,
        endDate: leaveData.endDate,
        status: "pending",
        days: leaveData.days,
      };

      set((state) => ({
        leaveHistory: [newRequest, ...state.leaveHistory],
        isLoading: false,
      }));
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to submit leave",
        isLoading: false,
      });
      throw err;
    }
  },

  /* ------------------------------------------------------------------------ */
  /*                                  HELPERS                                  */
  /* ------------------------------------------------------------------------ */

  setSelectedYear: (year) => set({ selectedYear: year }),

  getCurrentYearBalances: () => {
    const { leaveBalances, selectedYear } = get();
    return leaveBalances.find((x) => x.year === selectedYear);
  },

  getCurrentYearEntitlements: () => {
    const { leaveEntitlements, selectedYear } = get();
    return leaveEntitlements.find((x) => x.year === selectedYear);
  },

  getLeaveBalanceByType: (typeCode: string) => {
    const current = get().getCurrentYearBalances();
    return current?.balances?.[typeCode];
  },

  reset: () => set(initialState),
}));
