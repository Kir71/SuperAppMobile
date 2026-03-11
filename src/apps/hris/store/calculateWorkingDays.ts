import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { useAuthStore } from '../store/authstores';

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

interface CalculateWorkingDaysRequest {
  startDate: string; // Format: "YYYY-MM-DD"
  endDate: string;   // Format: "YYYY-MM-DD"
  state_id: number;
  branch_id: number;
}

interface Holiday {
  id: number;
  holiday_date: string;
  holiday_name: string;
  holiday_type_id: number;
  holiday_type_code: string;
  holiday_type_description: string;
  description: string;
  scope: string;
}

interface CalculateWorkingDaysData {
  startDate: string;
  endDate: string;
  totalCalendarDays: number;
  workingDays: number;
  weekendDays: number;
  holidayDays: number;
  holidays: Holiday[];
}

interface CalculateWorkingDaysResponse {
  status: string;
  message: string;
  data: CalculateWorkingDaysData;
}

export const calculateWorkingDaysAPI = async (
  request: CalculateWorkingDaysRequest
): Promise<CalculateWorkingDaysResponse> => {
  try {
    const token = useAuthStore.getState().token;

    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(
      `${API_BASE_URL}/hr/calendar-maintenance/calculate-working-days`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      }
    );

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      //console.error('Response is not JSON. Content-Type:', contentType);
      throw new Error(
        `Server returned ${contentType || 'unknown content'} instead of JSON. Status: ${response.status}`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || `Failed to calculate working days. Status: ${response.status}`
      );
    }

    return data;
  } catch (error: any) {
    //console.error('Calculate working days error:', error);
    throw error;
  }
};