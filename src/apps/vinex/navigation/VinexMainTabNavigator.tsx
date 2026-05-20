import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { House, Folder, Search, SlidersHorizontal } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import VinexScreen from '../screens/VInexScreen';
import AppHeader from '../../../shared/components/ui/AppHeader';

const Tab = createBottomTabNavigator();

function CasesScreen() {
  const navigation = useNavigation<any>();
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate('MainTabs');
  };

  return (
    <SafeAreaView style={styles.casesWrap} edges={['top']}>
      <AppHeader title="Vinex Cases" onBack={handleBack} style={styles.casesAppHeader} />

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <Search size={14} color="#9CA3AF" />
          <TextInput
            placeholder="Search File #, Customer or Client..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />
        </View>
        <TouchableOpacity style={styles.filterBtn} activeOpacity={0.85}>
          <SlidersHorizontal size={15} color="#64748B" />
        </TouchableOpacity>
      </View>

      <View style={styles.emptyCard}>
        <View style={styles.emptyIconWrap}>
          <Search size={15} color="#C0C8D4" />
        </View>
        <Text style={styles.emptyTitle}>No cases found</Text>
        <Text style={styles.emptySubtitle}>Try searching for a different file number or customer.</Text>
        <TouchableOpacity style={styles.clearBtn} activeOpacity={0.85}>
          <Text style={styles.clearBtnText}>Clear search</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default function VinexMainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: '#98A2B3',
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={VinexScreen}
        options={{
          tabBarIcon: ({ color }) => <House size={18} color={color} />,
        }}
      />
      <Tab.Screen
        name="Cases"
        component={CasesScreen}
        options={{
          tabBarIcon: ({ color }) => <Folder size={18} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 72,
    paddingBottom: 8,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: '#EAECF0',
    backgroundColor: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  casesWrap: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  casesAppHeader: {
    marginBottom: 10,
  },
  searchRow: {
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  searchInputWrap: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 7,
    color: '#0F172A',
    fontSize: 12,
  },
  filterBtn: {
    marginLeft: 8,
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    marginHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 205,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 7,
  },
  emptySubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 14,
  },
  clearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
  },
  clearBtnText: {
    color: '#6366F1',
    fontSize: 11,
    fontWeight: '700',
  },
});
