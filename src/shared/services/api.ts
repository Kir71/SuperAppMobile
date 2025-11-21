import { EXPO_API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE_URL = EXPO_API_BASE_URL;

// ============================================
// Types
// ============================================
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

// ============================================
// Login API
// ============================================
export const loginAPI = async (
  username: string,
  password: string
): Promise<LoginResponse> => {
  //console.log('📡 Calling login API...', { username });
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });

    //console.log('📡 API Response status:', response.status);

    const data = await response.json();
    //console.log('📡 API Response data:', data);

    if (!response.ok) {
      throw {
        message: data.message || 'Login failed',
        statusCode: response.status,
      } as ApiError;
    }

    return data;
  } catch (error: any) {
    console.error('❌ API Error:', error);
    if (error.message) {
      throw error;
    }
    throw {
      message: 'Network error. Please check your connection.',
      statusCode: 0,
    } as ApiError;
  }
};

//----------------------
//User Profile API
//____________________________
// export const getProfileAPI = async (userId: string) => {
//   try {
//     // Call the authenticated API helper
//     const data = await authenticatedAPI(`/hr/employee/${userId}/complete-profile`,'GET');

//     return data; // should return your user profile object
//   } catch (error) {
//     console.error('❌ getProfileAPI error:', error);
//     throw error;
//   }
// };

//----------------------
//User Profile API
//----------------------
export const getProfileAPI = async (userId: string) => {
  try {
    // Call the authenticated API helper
    const response = await authenticatedAPI(`/hr/employee/${userId}/complete-profile`, 'GET');

    //console.log('📦 Full API Response:', response);

    // Extract the complete employee object from response
    if (response?.data?.employee) {
      return response.data.employee; // ✅ Returns the entire employee object
    } else {
      throw {
        message: 'Profile data not found',
        statusCode: 404,
      } as ApiError;
    }
  } catch (error) {
    console.error('❌ getProfileAPI error:', error);
    throw error;
  }
};


// ============================================
// Authenticated API Helper
// ============================================
export const authenticatedAPI = async (
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any
) => {
  //console.log(`📡 Calling ${method} ${endpoint}...`);
  
  try {
    const token = await AsyncStorage.getItem('auth_token');

    if (!token) {
      throw {
        message: 'No authentication token found',
        statusCode: 401,
      } as ApiError;
    }

    const options: RequestInit = {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();
    //console.log('📡 Response:', { status: response.status, data });

    if (!response.ok) {
      throw {
        message: data.message || 'Request failed',
        statusCode: response.status,
      } as ApiError;
    }

    return data;
  } catch (error: any) {
    console.error('❌ API Error:', error);
    throw {
      message: error.message || 'Network error',
      statusCode: error.statusCode || 0,
    } as ApiError;
  }
};