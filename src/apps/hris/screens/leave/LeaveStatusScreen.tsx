import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import AppHeader from '../../../../shared/components/ui/AppHeader';
import LeaveStatus from './components/LeaveStatus';
import { useLeaveStore } from '../../store/leaveStore';
import { useAuthStore } from '../../store/authstores';
import { useProfileStore } from '../../store/profileStores';

export default function LeaveStatusScreen() {
  const navigation = useNavigation<any>();
  const [selectedYear] = useState(new Date().getFullYear());

  const { user } = useAuthStore();
  const { employee, loading: profileLoading, fetchProfile } = useProfileStore();
  const { leaves, loading: leaveHistoryLoading, fetchLeaves } = useLeaveStore();

  useEffect(() => {
    fetchProfile();
    if (user?.userId) {
      fetchLeaves(parseInt(user.userId, 10));
    }
  }, [user?.userId, fetchProfile, fetchLeaves]);

  const leaveBalances = employee?.leaveBalances || [];

  const currentYearBalances =
    leaveBalances.find((balance) => balance.year === selectedYear) || leaveBalances[0] || null;

  const handleApplyLeave = () => {
    navigation.navigate('RequestLeaveForm');
  };

  const refreshLeaves = async () => {
    if (user?.userId) {
      await fetchLeaves(parseInt(user.userId, 10));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Leave Status" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <LeaveStatus
          currentYearBalances={currentYearBalances}
          selectedYear={selectedYear}
          leaves={leaves}
          leaveHistoryLoading={leaveHistoryLoading}
          profileLoading={profileLoading}
          onApplyLeave={handleApplyLeave}
          onWithdrawSuccess={refreshLeaves}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
});
