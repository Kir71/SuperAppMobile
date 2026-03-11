import { create } from 'zustand';
import { getEmployeeDirectoryAPI, EmployeeDirectory } from '../../../shared/services/api';

interface DirectoryState {
  employees: EmployeeDirectory[];
  isLoading: boolean;
  error: string | null;
  fetchEmployees: () => Promise<void>;
}

export const useDirectoryStore = create<DirectoryState>((set) => ({
  employees: [],
  isLoading: false,
  error: null,

  fetchEmployees: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await getEmployeeDirectoryAPI();

      if (!response) return;
      
      set({
        employees: response.data.employees,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      //console.error('Error fetching employees:', error);
      set({
        employees: [],
        isLoading: false,
        error: error.message || 'Failed to fetch employees',
      });
    }
  },
}));