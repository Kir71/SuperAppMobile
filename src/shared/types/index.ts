// ============================================
// Shared Types - Used across stores and navigation
// ============================================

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

export interface Celebrations {
  birthdays: BirthdayList;
  anniversaries: AnniversaryList;
}