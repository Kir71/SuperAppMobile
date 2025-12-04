import React from "react";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context'; 
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/StackNavigator';
import { BirthdayPerson, AnniversaryPerson } from '../../../apps/hris/store/profileStores';

type UpcomingEventsRouteProp = RouteProp<RootStackParamList, "UpcomingEventsListExtend">;
type UpcomingEventsNavigationProp = NativeStackNavigationProp<RootStackParamList, "UpcomingEventsListExtend">;

export default function UpcomingEventsListExtend() {
  const route = useRoute<UpcomingEventsRouteProp>();
  const navigation = useNavigation<UpcomingEventsNavigationProp>();
  
  const { birthdays, anniversaries } = route.params || { birthdays: [], anniversaries: [] };
  const [selectedTab, setSelectedTab] = React.useState<'birthday' | 'anniversary'>('birthday');

  const getInitials = (firstName: string, lastName: string): string => {
    const firstInitial = firstName?.charAt(0).toUpperCase() || '';
    const lastInitial = lastName?.charAt(0).toUpperCase() || '';
    return `${firstInitial}${lastInitial}`;
  };

  const getColorFromName = (name: string): string => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
      '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
      '#F8B739', '#52B788', '#E63946', '#A8DADC'
    ];
    
    const charCodeSum = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return colors[charCodeSum % colors.length];
  };

  const renderBirthdayItem = ({ item }: { item: BirthdayPerson }) => {
    const initials = getInitials(item.first_name, item.last_name);
    const backgroundColor = getColorFromName(`${item.first_name} ${item.last_name}`);
    const fullName = `${item.first_name} ${item.last_name}`;

    return (
      <View style={styles.card}>
        {item.img_url ? (
          <Image source={{ uri: item.img_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarInitials, { backgroundColor }]}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>
        )}
        
        <View style={styles.eventInfo}>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.detail}>
            {item.job_title} • {item.department_name}
          </Text>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.date}>
              {item.days_until_birthday === 0 
                ? 'Today!' 
                : item.days_until_birthday === 1
                ? 'Tomorrow'
                : `In ${item.days_until_birthday} days`}
            </Text>
          </View>
        </View>
        
        <View style={styles.birthdayIcon}>
          <Ionicons name="gift" size={24} color="#FF6B6B" />
        </View>
      </View>
    );
  };

  const renderAnniversaryItem = ({ item }: { item: AnniversaryPerson }) => {
    const initials = getInitials(item.first_name, item.last_name);
    const backgroundColor = getColorFromName(`${item.first_name} ${item.last_name}`);
    const fullName = `${item.first_name} ${item.last_name}`;

    return (
      <View style={styles.card}>
        {item.img_url ? (
          <Image source={{ uri: item.img_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarInitials, { backgroundColor }]}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>
        )}
        
        <View style={styles.eventInfo}>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.detail}>
            {item.job_title} • {item.department_name}
          </Text>
          <View style={styles.dateRow}>
            <Ionicons name="trophy-outline" size={14} color="#666" />
            <Text style={styles.date}>
              {item.years_of_service} year{item.years_of_service !== 1 ? 's' : ''} of service
            </Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.date}>
              {item.days_until_anniversary === 0 
                ? 'Today!' 
                : item.days_until_anniversary === 1
                ? 'Tomorrow'
                : `In ${item.days_until_anniversary} days`}
            </Text>
          </View>
        </View>
        
        <View style={styles.anniversaryIcon}>
          <Ionicons name="trophy" size={24} color="#FFD700" />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>All Events</Text>

        <View style={styles.placeholder} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'birthday' && styles.activeTab]}
          onPress={() => setSelectedTab('birthday')}
        >
          <Ionicons 
            name="gift" 
            size={20} 
            color={selectedTab === 'birthday' ? '#fff' : '#666'} 
          />
          <Text style={[styles.tabText, selectedTab === 'birthday' && styles.activeTabText]}>
            Birthdays ({birthdays.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'anniversary' && styles.activeTab]}
          onPress={() => setSelectedTab('anniversary')}
        >
          <Ionicons 
            name="trophy" 
            size={20} 
            color={selectedTab === 'anniversary' ? '#fff' : '#666'} 
          />
          <Text style={[styles.tabText, selectedTab === 'anniversary' && styles.activeTabText]}>
            Anniversaries ({anniversaries.length})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Show Birthday List */}
        {selectedTab === 'birthday' && birthdays.length > 0 && (
          <FlatList
            data={birthdays}
            keyExtractor={(item) => `birthday-${item.id}`}
            renderItem={renderBirthdayItem}
            style={styles.list}
          />
        )}

        {/* Show Anniversary List */}
        {selectedTab === 'anniversary' && anniversaries.length > 0 && (
          <FlatList
            data={anniversaries}
            keyExtractor={(item) => `anniversary-${item.id}`}
            renderItem={renderAnniversaryItem}
            style={styles.list}
          />
        )}

        {/* Empty State */}
        {((selectedTab === 'birthday' && birthdays.length === 0) || 
          (selectedTab === 'anniversary' && anniversaries.length === 0)) && (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No {selectedTab === 'birthday' ? 'birthdays' : 'anniversaries'} upcoming
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f5f5f5" 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
    width: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  list: {
    marginBottom: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarInitials: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  eventInfo: {
    flex: 1,
    marginLeft: 12,
  },
  name: { 
    fontSize: 16, 
    fontWeight: "600",
    color: '#333',
    marginBottom: 4,
  },
  detail: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  date: { 
    fontSize: 12,
    color: "#999",
    marginLeft: 4,
  },
  birthdayIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  anniversaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFEF0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#1E3A8A',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
});