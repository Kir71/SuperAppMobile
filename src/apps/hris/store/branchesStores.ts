import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { create } from "zustand";
import { useAuthStore } from './authstores';
export const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL;

export interface Branch {
  id: number;
  code: string;
  name: string;
  description: string;
  company_id: number;
  region_id: number;
  state_id: number;
  address: string;
  contact_no: string;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  company_name: string;
  company_code: string;
  region_name: string;
  region_code: string;
  state_name: string;
  state_code: string;
}

interface BranchesStore {
  branches: Branch[];
  loading: boolean;
  error: string | null;
  fetchBranches: () => Promise<void>;
}

export const useBranchesStore = create<BranchesStore>((set) => ({
  branches: [],
  loading: false,
  error: null,

  fetchBranches: async () => {
    set({ loading: true, error: null });

    try {

        const token = useAuthStore.getState().token;
        const res = await fetch(`${API_BASE_URL}/hr/app/branches`, {
            method: 'GET',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            },
        });

      //console.log('Response status:', res.status);

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      //console.log('Response data:', data);

      if (data.status === 'success') {
        set({
          branches: data.data.branches,
          loading: false,
        });
      } else {
        set({
          error: data.message || 'Failed to load branches',
          loading: false,
        });
      }
    } catch (err: any) {
      //console.error('Fetch branches error:', err);
      set({
        error: err.message || 'Network error. Please check your connection.',
        loading: false,
      });
    }
  },
}));
