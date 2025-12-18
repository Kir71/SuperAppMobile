import { create } from 'zustand';
import { getStaffStatusAPI } from '../../../shared/services/api';
import { useAuthStore } from '../store/authstores';

interface StaffLeaveRecord {
  leave_application_id: number;
  employee_id: number;
  employee_name: string;
  employee_no: string;
  region_id: number;
  branch_id: number;
  division_id: number;
  department_id: number;
  branch: string;
  division: string;
  department: string;
  leave_type: string;
  leave_type_code: string;
  apply_year: number;
  start_date: string;
  end_date: string;
  backup_person_name: string | null;
  backup_person_no: string | null;
  leave_status: string;
  leave_status_description: string;
  total_leave_days: string;
  img_url: string | null;
  leave_status_type: string;
}

interface StaffStatusSummary {
  total_staff: number;
  staff_on_leave_today: number;
  staff_upcoming_leave: number;
  staff_available_today: number;
  check_date: string;
}

interface StaffStatusState {
  summary: StaffStatusSummary | null;
  onLeaveToday: StaffLeaveRecord[];
  upcomingLeave: StaffLeaveRecord[];
  loading: boolean;
  error: string | null;
  fetchStaffStatus: (branchId: number) => Promise<void>;
  clearStaffStatus: () => void;
}

export const useStaffStatusStore = create<StaffStatusState>((set) => ({
  summary: null,
  onLeaveToday: [],
  upcomingLeave: [],
  loading: false,
  error: null,

  fetchStaffStatus: async (branchId: number) => {
    const authStore = useAuthStore.getState();
    const token = authStore.token;

    set({ loading: true, error: null });

    try {
      const response = await getStaffStatusAPI(branchId, token);
      
      set({
        summary: response.data.summary,
        onLeaveToday: response.data.leave_breakdown.on_leave_today.records,
        upcomingLeave: response.data.leave_breakdown.upcoming_leave.records,
        loading: false,
      });
    } catch (err: any) {
      console.error('Error fetching staff status:', err);
      set({ error: err.message || 'Failed to fetch staff status', loading: false });
    }
  },

  clearStaffStatus: () => set({
    summary: null,
    onLeaveToday: [],
    upcomingLeave: [],
    loading: false,
    error: null,
  }),
}));