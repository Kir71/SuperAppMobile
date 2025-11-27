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

export interface Document {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  employee_id: number;
  document_type: string;
  document_no: string;
  issue_date: string;
  expiry_date: string | null;
  document_url: string;
  is_active: boolean;
  version_number: number;
  notes: string | null;
  document_category: string;
  file_name: string;
  file_size: string;
  file_type: string;
  uploaded_by: number;
  uploaded_at: string;
  is_verified: boolean;
  verified_by: number | null;
  verified_at: string | null;
  tags: string | null;
  document_type_id: number | null;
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


export interface CareerHistory {
  id: number;
  employee_id: number;
  company_id: number;
  external_company_name: string | null;
  job_title_id: number;
  custom_job_title: string | null;
  employment_type_id: number;
  work_model_id: number | null;
  department_id: number;
  division_id: number;
  branch_id: number;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  is_internal: boolean;
  responsibilities: string | null;
  achievements: string | null;
  reason_for_leaving: string | null;
  company_name: string;
  company_code: string;
  job_title: string;
  grade_level: string | null;
  employment_type: string;
  work_model: string | null;
  work_model_code: string | null;
  department_name: string;
  department_code: string;
  division_name: string;
  division_code: string;
  branch_name: string;
  branch_code: string;
}

// --- Education History ---
interface EducationHistory {
  id: number;
  employee_id: number;
  institution: string;
  qualification: string;
  level: string;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
}

// --- Family Members ---
interface FamilyMember {
  id: number;
  employee_id: number;
  name: string;
  relationship: string;
  date_of_birth: string;
  contact_no: string | null;
  created_at: string;
  updated_at: string;
}

// --- Work Model Assignments ---
interface WorkModelAssignment {
  id: number;
  employee_id: number;
  work_model_id: number;
  name: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

// --- Leave Entitlements ---
interface LeaveEntitlementDetails {
  leave_type_id: number;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
}

interface LeaveEntitlementArrayItem {
  id: number;
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
}

interface LeaveEntitlementYear {
  year: number;
  entitlements: Record<string, LeaveEntitlementDetails>;
  entitlements_array: LeaveEntitlementArrayItem[];
  total_entitled_days: number;
}

// --- Leave Balances ---
interface LeaveBalanceDetails {
  leave_type_id: number;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
  used_days: number;
  balance_days: number;
}

interface LeaveBalanceArrayItem {
  id: number;
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  is_paid: boolean;
  max_consecutive_days: number;
  requires_medical_cert: boolean;
  entitled_days: number;
  used_days: number;
  balance_days: number;
  last_calculated_at: string;
  created_at: string;
  updated_at: string;
}

interface LeaveBalanceYear {
  year: number;
  balances: Record<string, LeaveBalanceDetails>;
  balances_array: LeaveBalanceArrayItem[];
  total_entitled_days: number;
  total_used_days: number;
  total_balance_days: number;
  last_calculated_at: string;
}

// --- Birthday / Anniversary Interfaces ---
export interface BirthdayPerson {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  dob: string;
  img_url: string | null;
  birth_month: string;
  birth_day: string;
  job_title: string;
  branch_name: string;
  department_name: string;
  division_name: string;
  region_name: string;
  state_name: string;
  days_until_birthday: number;
  current_age: number;
  next_birthday_date: string;
}

export interface BirthdayList {
  count: number;
  data: BirthdayPerson[];
}

export interface AnniversaryPerson {
  id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
  joined_date: string;
  img_url: string | null;
  joined_month: string;
  joined_day: string;
  job_title: string;
  branch_name: string;
  department_name: string;
  division_name: string;
  region_name: string;
  state_name: string;
  years_of_service: number;
  days_until_anniversary: number;
  next_anniversary_date: string;
}

export interface AnniversaryList {
  count: number;
  data: AnniversaryPerson[];
}

// --- Celebrations container ---
export interface Celebrations {
  birthdays: BirthdayList;
  anniversaries: AnniversaryList;
}

// --- Announcements ---
export interface AnnouncementItem {
  id: number;
  created_at: string;
  updated_at: string;
  created_by: number;
  updated_by: number;
  company_id: number;
  title: string;
  description: string;
  img_url: string | null;
  date_release: string;
  date_expiry: string | null;
  is_active: boolean;
  priority_level: string;
  target_audience: string;
  company_name: string;
  created_by_name: string;
  seconds_since_release: string | null;
}

export interface AnnouncementList {
  count: number;
  data: AnnouncementItem[];
}

interface Employee {
  basicInfo: BasicInfo;
  personalInfo: PersonalInfo;
  employmentInfo: EmploymentInfo;
  documents: Document[];
  emergencyContacts: any[]; // You can create an EmergencyContact interface if needed
  systemAccess: SystemAccess;
  careerHistory: CareerHistory[];
  educationHistory: EducationHistory[];
  familyMembers: FamilyMember[];
  workModelAssignments: WorkModelAssignment[];
  leaveEntitlements: LeaveEntitlementYear[];
  leaveBalances: LeaveBalanceYear[];
  celebrations: Celebrations; 
  announcements: AnnouncementList;
}

interface ProfileState {
  employee: Employee | null;
  loading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  clearProfile: () => void;
  getLeaveBalances: () => LeaveBalanceYear[];
  getLeaveEntitlements: () => LeaveEntitlementYear[];
  getCurrentYearBalance: () => LeaveBalanceYear | null;
}

export const useProfileStore = create<ProfileState>((set,get) => ({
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


      // Store the complete employee object
      set({ employee: response, loading: false });
    } catch (err: any) {
      console.error("❌ Error fetching profile:", err);
      set({ error: err.message || 'Failed to fetch profile', loading: false });
    }
  },

  clearProfile: () => set({ employee: null, error: null, loading: false }),

  // Helper method to get leave balances
  getLeaveBalances: () => {
    const employee = get().employee;
    return employee?.leaveBalances || [];
  },

  // Helper method to get leave entitlements
  getLeaveEntitlements: () => {
    const employee = get().employee;
    return employee?.leaveEntitlements || [];
  },

  // Helper method to get current year balance
  getCurrentYearBalance: () => {
    const employee = get().employee;
    const currentYear = new Date().getFullYear();
    
    if (!employee?.leaveBalances) return null;
    
    return employee.leaveBalances.find(balance => balance.year === currentYear) || 
           employee.leaveBalances[0] || 
           null;
  },
}));