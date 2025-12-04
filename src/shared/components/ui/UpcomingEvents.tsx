import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProfileStore, BirthdayPerson, AnniversaryPerson } from '../../../apps/hris/store/profileStores';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/StackNavigator';

const UpcomingEvents = () => {
  const { employee } = useProfileStore();
   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Get birthdays and anniversaries from store
  const birthdays = employee?.celebrations?.birthdays?.data || [];
  const anniversaries = employee?.celebrations?.anniversaries?.data || [];

  const upcomingBirthdays = birthdays
    .sort((a, b) => a.days_until_birthday - b.days_until_birthday)
    .slice(0, 3);

  const upcomingAnniversaries = anniversaries
    .sort((a, b) => a.days_until_anniversary - b.days_until_anniversary)
    .slice(0, 3);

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

  const renderBirthdayItem = (item: BirthdayPerson) => {
    const initials = getInitials(item.first_name, item.last_name);
    const bg = getColorFromName(`${item.first_name} ${item.last_name}`);

    return (
      <View key={item.id} style={styles.eventItem}>
        {item.img_url ? (
          <Image source={{ uri: item.img_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarInitials, { backgroundColor: bg }]}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>
        )}

        <View style={styles.eventInfo}>
          <Text style={styles.eventName}>{item.first_name} {item.last_name}</Text>
          <Text style={styles.eventDetail}>{item.job_title} • {item.department_name}</Text>
          <View style={styles.eventDateRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.eventDate}>
              {item.days_until_birthday === 0 ? "Today!" :
                item.days_until_birthday === 1 ? "Tomorrow" :
                  `In ${item.days_until_birthday} days`}
            </Text>
          </View>
        </View>

        <View style={styles.birthdayIcon}>
          <Ionicons name="gift" size={22} color="#FF6B6B" />
        </View>
      </View>
    );
  };

 const renderAnniversaryItem = (item: AnniversaryPerson) => {
    const initials = getInitials(item.first_name, item.last_name);
    const bg = getColorFromName(`${item.first_name} ${item.last_name}`);

    return (
      <View key={item.id} style={styles.eventItem}>
        {item.img_url ? (
          <Image source={{ uri: item.img_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarInitials, { backgroundColor: bg }]}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>
        )}

        <View style={styles.eventInfo}>
          <Text style={styles.eventName}>{item.first_name} {item.last_name}</Text>
          <Text style={styles.eventDetail}>{item.job_title} • {item.department_name}</Text>
          <View style={styles.eventDateRow}>
            <Ionicons name="trophy-outline" size={14} color="#666" />
            <Text style={styles.eventDate}>
              {item.years_of_service} year{item.years_of_service !== 1 ? 's' : ''} of service
            </Text>
          </View>
          <View style={styles.eventDateRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.eventDate}>
              {item.days_until_anniversary === 0 ? "Today!" :
                item.days_until_anniversary === 1 ? "Tomorrow" :
                  `In ${item.days_until_anniversary} days`}
            </Text>
          </View>
        </View>

        <View style={styles.anniversaryIcon}>
          <Ionicons name="trophy" size={22} color="#FFD700" />
        </View>
      </View>
    );
  };

  if (birthdays.length === 0 && anniversaries.length === 0) return null;

 return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Upcoming Events</Text>

        <TouchableOpacity 
          style={styles.iconButton}
          onPress={() => {
            navigation.navigate('UpcomingEventsListExtend', {
              birthdays: birthdays,
              anniversaries: anniversaries,
            });
          }}
        >
          <Ionicons name="chevron-forward" size={20} color="#1E3A8A" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {birthdays.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Ionicons name="gift" size={20} color="#FF6B6B" />
              <Text style={styles.sectionTitle}>Birthdays</Text>
              <View style={styles.badge}><Text style={styles.badgeText}>{birthdays.length}</Text></View>
            </View>
            {upcomingBirthdays.map(renderBirthdayItem)}
          </>
        )}

        {birthdays.length > 0 && anniversaries.length > 0 && <View style={styles.divider} />}

        {anniversaries.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Ionicons name="trophy" size={20} color="#FFD700" />
              <Text style={styles.sectionTitle}>Anniversaries</Text>
              <View style={styles.badge}><Text style={styles.badgeText}>{anniversaries.length}</Text></View>
            </View>
            {upcomingAnniversaries.map(renderAnniversaryItem)}
          </>
        )}

        {(birthdays.length > 3 || anniversaries.length > 3) && (
          <TouchableOpacity 
            style={styles.seeMoreButton}
            onPress={() => {
              navigation.navigate('UpcomingEventsListExtend', {
                birthdays: birthdays,
                anniversaries: anniversaries,
              });
            }}
          >
            <Text style={styles.seeMoreText}>See More</Text>
            <Ionicons name="chevron-forward" size={16} color="#1E3A8A" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },

  iconButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3A8A',
  },
  content: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  badge: {
    backgroundColor: '#F0F4F8',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 16,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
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
  eventName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  eventDetail: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  eventDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  eventDate: {
    fontSize: 12,
    color: '#999',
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
  seeMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  seeMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
    marginRight: 4,
  },
});

export default UpcomingEvents;