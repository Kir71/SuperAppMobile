import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../../../shared/navigation/MainTabNavigator';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

type NotificationsNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Notifications'>;

const NotificationsScreen = () => {
  const navigation = useNavigation<NotificationsNavigationProp>();
  const [selectedTab, setSelectedTab] = React.useState<'notifications' | 'inbox'>('notifications');
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<Notification | null>(null); // ← ADD THIS LINE

  const openDetails = (item: Notification) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const [notifications] = React.useState<Notification[]>([
    {
      id: '1',
      title: 'Leave Approved',
      message: 'Your leave request for Dec 25-26 has been approved',
      time: '2 hours ago',
      read: false,
    },
    {
      id: '2',
      title: 'New Announcement',
      message: 'Company meeting scheduled for next Monday',
      time: '5 hours ago',
      read: false,
    },
    {
      id: '3',
      title: 'Timesheet Reminder',
      message: 'Please submit your timesheet for this week',
      time: '1 day ago',
      read: true,
    },
  ]);

  const [inbox] = React.useState<Notification[]>([
    { 
      id: '10', 
      title: 'HR Message', 
      message: 'Please update your profile.', 
      time: '3 hours ago', 
      read: false 
    },
    { 
      id: '11', 
      title: 'Payroll', 
      message: 'Your payslip for this month is ready.', 
      time: '1 day ago', 
      read: true 
    },
  ]);

  const renderItem = ({ item }: { item: Notification }) => (
    <View style={[styles.notificationItem, !item.read && styles.unread]}>
      <View style={styles.itemHeader}>
        <Text style={styles.notificationTitle}>{item.title}</Text>

        {/* Eye Icon */}
        <TouchableOpacity onPress={() => openDetails(item)}>
          <Ionicons name="eye-outline" size={22} color="#1E3A8A" />
        </TouchableOpacity>
      </View>

      <Text style={styles.notificationMessage}>{item.message}</Text>
      <Text style={styles.notificationTime}>{item.time}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.navigate('Home')}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>

        <View style={styles.placeholder} />
      </View>

      {/* TAB ROW */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'notifications' && styles.activeTab]}
          onPress={() => setSelectedTab('notifications')}
        >
          <Text style={[styles.tabText, selectedTab === 'notifications' && styles.activeTabText]}>
            Notifications
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'inbox' && styles.activeTab]}
          onPress={() => setSelectedTab('inbox')}
        >
          <Text style={[styles.tabText, selectedTab === 'inbox' && styles.activeTabText]}>
            Inbox
          </Text>
        </TouchableOpacity>
      </View>

      {/* LIST BASED ON SELECTED TAB */}
      <FlatList
        data={selectedTab === 'notifications' ? notifications : inbox}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />

      {/* MODAL - Show only if selectedItem exists */}
      {selectedItem && (
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              
              <Text style={styles.modalTitle}>{selectedItem.title}</Text>
              <Text style={styles.modalMessage}>{selectedItem.message}</Text>
              <Text style={styles.modalTime}>{selectedItem.time}</Text>

              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCloseText}>Close</Text>
              </TouchableOpacity>

            </View>
          </View>
        </Modal>
      )}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  placeholder: {
    width: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffff',
    flex: 1,
    textAlign: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    justifyContent: 'center',
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 20,
    marginHorizontal: 10,
    borderRadius: 20,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  activeTab: {
    backgroundColor: '#1E3A8A',
  },
  activeTabText: {
    color: '#fff',
  },
  listContainer: {
    padding: 15,
  },
  notificationItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#e0e0e0',
  },
  unread: {
    borderLeftColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1E3A8A',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 10,
    color: '#333',
  },
  modalTime: {
    fontSize: 12,
    color: '#777',
    marginBottom: 20,
  },
  modalCloseButton: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalCloseText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NotificationsScreen;