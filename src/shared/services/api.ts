import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetToLogin } from '../navigation/NavigationService';
//import { useAuthStore } from '../../apps/hris/store/authstores';
import { startNetworkLogging } from 'react-native-network-logger';

startNetworkLogging({ maxRequests: 500 });

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

export interface LoginResponse {
  token: string;
  username: string;
  status?: string;
  loginStatus?: string;
  expiresIn: number;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}

export interface EmployeeDirectory {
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
  current_reporting_to: number;
  company_name: string;
  company_code: string;
  manager_name: string;
  job_title_id: number;
  job_title: string;
  department_id: number;
  department_name: string;
  division_id: number;
  division_name: string;
  branch_id: number;
  branch_name: string;
  img_url: string;
}

export interface EmployeeDirectoryResponse {
  status: string;
  results: number;
  data: {
    employees: EmployeeDirectory[];
  };
}

// ============================================
// Login API
// ============================================
export const loginAPI = async (
  username: string,
  password: string,
  platform: string = 'mobile'
): Promise<LoginResponse> => {
  
  try {
    const response = await fetch(`${API_BASE_URL}/sso/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        password,
        platform
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        message: data.message || 'Login failed',
        statusCode: response.status,
      } as ApiError;
    }

    return data;
  } catch (error: any) {
    //console.error(' API Error:', error);
    if (error.message) {
      throw error;
    }
    throw {
      message: 'Network error. Please check your connection.',
      statusCode: 0,
    } as ApiError;
  }
};

//Employee Directory API
export const getEmployeeDirectoryAPI = async (): Promise<EmployeeDirectoryResponse> => {
  try {
    const response = await authenticatedAPI('/hr/employees', 'GET');
    
    if (response?.status === 'success' && response?.data?.employees) {
      return response;
    } else {
      throw {
        message: 'Employee directory data not found',
        statusCode: 404,
      } as ApiError;
    }
  } catch (error) {
    //console.error('getEmployeeDirectoryAPI error:', error);
    throw error;
  }
};

//User Profile API
export const getProfileAPI = async (userId: string, token: string | null) => {
  try {
    // Call the authenticated API helper
    const response = await authenticatedAPI(`/hr/employee/${userId}/complete-profile`, 'GET',undefined);

    if (response?.data?.employee) {
      return response.data.employee; 
    } else {
      throw {
        message: 'Profile data not found',
        statusCode: 404,
      } as ApiError;
    }
  } catch (error) {
    //console.error('getProfileAPI error:', error);
    throw error;
  }
};

export const getStaffStatusAPI = async (branchId: number, token: string | null) => {
  const response = await fetch(`${API_BASE_URL}/hr/staff-status?branch_id=${branchId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch staff status');
  }

  return response.json();
};

// Authenticated API Helper
export const authenticatedAPI = async (
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any
) => {
  try {
    const token = await AsyncStorage.getItem('auth_token');
    if (!token) throw { message: 'No authentication token found', statusCode: 401 };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      // Handle 401 globally
      if (response.status === 401 || data.message?.includes('Session invalid')) {
        throw { 
          message: 'Session expired', 
          statusCode: 401,
          isAuthError: true // Add flag to identify auth errors
        };
      }

      throw { message: data.message || 'Request failed', statusCode: response.status };
    }

    return data;
  } catch (error: any) {
    throw { message: error.message || 'Network error', statusCode: error.statusCode || 0 };
  }
};

// Leave Application API 
export interface LeaveFormPayload {
  leave_type_id: number;
  start_date: string;
  end_date: string;
  leave_duration: string;
  reason: string;
  leave_address?: string;
  backup_person_id?: number;
}

export const submitLeaveAPI = async (payload: LeaveFormPayload) => {
  
  try {
    const response = await authenticatedAPI('/hr/leave-applications', 'POST', payload);
    return response;
  } catch (error) {
    throw error;
  }
};