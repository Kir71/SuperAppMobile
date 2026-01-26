import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { create } from "zustand";
import { useAuthStore } from './authstores';

export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

interface Holiday {
  id: number;
  holiday_date: string;
  holiday_year: string;
  holiday_day_of_week: number;
  holiday_day_name: string;
  holiday_name: string;
  holiday_type_id: number;
  holiday_type_code: string;
  holiday_type_description: string;
  description: string;
  country_id: number;
  country_name: string;
  scope: string;
  state_name: string | null;
}

interface CalendarStore {
  holidays: Holiday[];
  loading: boolean;
  error: string | null;
  fetchHolidays: () => Promise<void>;
}

export const useCalendarStore = create<CalendarStore>((set) => ({
  holidays: [],
  loading: false,
  error: null,

  fetchHolidays: async () => {
    set({ loading: true, error: null });

    try {
          //const token = await AsyncStorage.getItem('auth_token');
        const token = useAuthStore.getState().token;
        
        const res = await fetch(
        `${API_BASE_URL}/hr/calendar-maintenance`,
        {
            method: 'GET',
            headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
            },
        }
    );

      const data = await res.json();

      if (data.status === "success") {
        set({
          holidays: data.data.holidays,
          loading: false,
        });
      } else {
        set({
          error: data.message || "Failed to load holidays",
          loading: false,
        });
      }
    } catch (err: any) {
      set({
        error: err.message || "API Error",
        loading: false,
      });
    }
  },
}));
