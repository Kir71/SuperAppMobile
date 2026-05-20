import { BirthdayPerson, AnniversaryPerson } from '../types';

// ============================================
// Navigation Stack Types
// ============================================
export type RootStackParamList = { 
  Login: undefined;
  BranchLocator: undefined;
  Home: undefined;
  ProfileMain: undefined;
  profileOverview: undefined;
  ProfilePersonal: undefined;
  ProfileEmployment: undefined;
  ProfileCareer: undefined;
  MainTabs: { screen?: string } | undefined;
  VinexMainTabs: undefined;
  DirectoryScreen: undefined;
  CalendarScreen: undefined;
  ProfileDocuments: undefined;
  Settings: undefined;
  Notifications: undefined;
  LeaveStatusScreen: undefined;
  LeaveScreen: { initialTab?: string } | undefined;
  RequestLeaveForm: undefined;
  LeaveApproval: {
    notificationId?: number;
    leaveId?: number;
  } | undefined; 
  UpcomingEventsListExtend: {
    birthdays: BirthdayPerson[];
    anniversaries: AnniversaryPerson[];
  };
};
