import { Alert } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';

export type ServiceLabel =
  | 'Request Leave'
  | 'Leave Status'
  | 'Leave Approval'
  | 'Leave Overview'
  | 'Leave History'
  | 'Staff Status'
  | 'Staff Directory'
  | 'View Calendar'
  | 'Vinex Overview'
  | 'Valuation'
  | 'Fee Calculator';

export type ServiceItem = {
  label: ServiceLabel;
  image: ImageSourcePropType;
};

const STORAGE_KEY = 'service_click_counts_v1';

export const SERVICE_ITEMS: ServiceItem[] = [
  { label: 'Request Leave', image: require('../assets/image/request_leave.png') },
  { label: 'Leave Status', image: require('../assets/image/leave_status_new.png') },
  { label: 'Leave Approval', image: require('../assets/image/leave_approval.png') },
  { label: 'Leave Overview', image: require('../assets/image/leave_overview.png') },
  { label: 'Leave History', image: require('../assets/image/leave_history.png') },
  { label: 'Staff Status', image: require('../assets/image/staff_status.png') },
  { label: 'Staff Directory', image: require('../assets/image/staff_directory.png') },
  { label: 'View Calendar', image: require('../assets/image/calendar.png') },
  { label: 'Vinex Overview', image: require('../assets/image/vinex_overview.png') },
  { label: 'Valuation', image: require('../assets/image/valuation.png') },
  { label: 'Fee Calculator', image: require('../assets/image/calculator.png') },
];

type ServiceCounts = Partial<Record<ServiceLabel, number>>;

const readCounts = async (): Promise<ServiceCounts> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ServiceCounts;
  } catch {
    return {};
  }
};

const writeCounts = async (counts: ServiceCounts) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // ignore persistence errors silently
  }
};

export const recordServiceClick = async (label: ServiceLabel) => {
  const counts = await readCounts();
  const current = counts[label] ?? 0;
  counts[label] = current + 1;
  await writeCounts(counts);
};

export const getTopServices = async (limit = 4): Promise<ServiceItem[]> => {
  const counts = await readCounts();

  return [...SERVICE_ITEMS]
    .map((item) => ({ item, clicks: counts[item.label] ?? 0 }))
    .filter((entry) => entry.clicks > 0)
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limit)
    .map((entry) => entry.item);
};

export const navigateToService = (
  navigation: NativeStackNavigationProp<RootStackParamList>,
  label: ServiceLabel
) => {
  switch (label) {
    case 'Request Leave':
      navigation.navigate('RequestLeaveForm');
      break;
    case 'Leave Status':
      navigation.navigate('LeaveStatusScreen');
      break;
    case 'Leave Approval':
      navigation.navigate('LeaveApproval');
      break;
    case 'Leave Overview':
      navigation.navigate('MainTabs', { screen: 'Services', params: { initialTab: 'Entitlement' } } as any);
      break;
    case 'Leave History':
      navigation.navigate('MainTabs', { screen: 'Services', params: { initialTab: 'History' } } as any);
      break;
    case 'Staff Status':
      navigation.navigate('MainTabs', { screen: 'Teams' });
      break;
    case 'Staff Directory':
      navigation.navigate('MainTabs', { screen: 'Directory' });
      break;
    case 'View Calendar':
      navigation.navigate('CalendarScreen');
      break;
    case 'Vinex Overview':
      navigation.navigate('VinexMainTabs');
      break;
    case 'Valuation':
    case 'Fee Calculator':
      Alert.alert('Coming Soon', `${label} is not available yet.`);
      break;
    default:
      Alert.alert('Unavailable', `${label} is not wired yet.`);
      break;
  }
};
