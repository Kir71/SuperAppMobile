import { create } from 'zustand';
import { useAuthStore } from '../store/authstores';
import { getProfileAPI } from '../../../shared/services/api';

// ===== Complete Employee Data Structure =====
interface BasicInfo {
  id: number;
  company_id: number;
  employee_no: string;
  employee_status: boolean;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date: string | null;
  resigned_date: string | null;
  probation_end_date: string | null;
  retired_date: string | null;
  current_reporting_to: number;
  created_at: string;
  updated_at: string;
  company_name: string;
  company_code: string;
  manager_name: string;
  manager_employee_no: string;
}

interface PersonalInfo {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
  employee_id: number;
  house_tel_no: string | null;
  mobile_no: string | null;
  personal_email: string | null;
  address: string | null;
  postal: string | null;
  city_id: number | null;
  state_id: number | null;
  country_id: number | null;
  dob: string | null;
  gender_id: number | null;
  nric_no: string | null;
  race_id: number | null;
  religion_id: number | null;
  marital_status_id: number | null;
  no_of_children: number | null;
  spouse_name: string | null;
  spouse_contact_no: string | null;
  img_url: string | null;
  city_name: string | null;
  state_name: string | null;
  country_name: string | null;
  gender: string | null;
  race: string | null;
  religion: string | null;
  marital_status: string | null;
}

interface EmploymentInfo {
  id: number;
  employee_id: number;
  employment_type_id: number | null;
  job_title_id: number | null;
  qualification_id: number | null;
  division_id: number | null;
  department_id: number | null;
  branch_id: number | null;
  state_id: number | null;
  region_id: number | null;
  epf_no: string | null;
  socso_no: string | null;
  tax_no: string | null;
  tabung_haji_no: string | null;
  asnb_no: string | null;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
  employment_type: string | null;
  job_title: string | null;
  job_title_grade_level: string | null;
  qualification: string | null;
  qualification_level: string | null;
  department_name: string | null;
  department_code: string | null;
  division_name: string | null;
  division_code: string | null;
  branch_name: string | null;
  branch_code: string | null;
  state_name: string | null;
  state_code: string | null;
  region_name: string | null;
  region_code: string | null;
  company_id: number;
  employee_no: string;
  employee_status: boolean;
  first_name: string;
  last_name: string;
  email: string;
  joined_date: string;
  confirmed_date: string | null;
  resigned_date: string | null;
  probation_end_date: string | null;
  retired_date: string | null;
  current_reporting_to: number;
  employee_created_at: string;
  employee_updated_at: string;
  company_name: string;
  company_code: string;
  manager_name: string;
  manager_employee_no: string;
}

interface SystemAccess {
  id: number;
  employee_id: number;
  device_id: string | null;
  platform: string | null;
  enable_notification: boolean;
  last_login_at: string | null;
  login_attempts: number;
  is_locked: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  role_id: number;
  role_name: string;
  role_code: string;
  role_description: string;
}

interface Employee {
  basicInfo: BasicInfo;
  personalInfo: PersonalInfo;
  employmentInfo: EmploymentInfo;
  documents: any[]; // You can create a Document interface if needed
  emergencyContacts: any[]; // You can create an EmergencyContact interface if needed
  systemAccess: SystemAccess;
}

interface ProfileState {
  employee: Employee | null;
  loading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>((set) => ({
  employee: null,
  loading: false,
  error: null,

  fetchProfile: async () => {
    const userId = useAuthStore.getState().user?.userId;
    //console.log("🔍 Extracted userId:", userId);

    if (!userId) {
      set({ error: 'User not logged in' });
      return;
    }

    set({ loading: true, error: null });

    try {
      // ===== Call API =====
      const response = await getProfileAPI(userId);
      //console.log("📦 Full API Response:", response);

      // ===== The response is already the employee object =====
      if (!response) {
        throw new Error('Employee data not found');
      }

      //console.log("✅ Employee Data:", response);

      // Store the complete employee object
      set({ employee: response, loading: false });
    } catch (err: any) {
      console.error("❌ Error fetching profile:", err);
      set({ error: err.message || 'Failed to fetch profile', loading: false });
    }
  },

  clearProfile: () => set({ employee: null, error: null, loading: false }),
}));