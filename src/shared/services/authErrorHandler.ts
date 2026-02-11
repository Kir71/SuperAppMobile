import { useAuthStore } from '../../apps/hris/store/authstores';
import { resetToLogin } from '../navigation/NavigationService';

export const handleAuthError = async () => {
  const authStore = useAuthStore.getState();
  await authStore.logout();
  resetToLogin();
};