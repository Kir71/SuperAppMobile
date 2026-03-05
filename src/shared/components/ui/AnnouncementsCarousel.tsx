import React, { useRef, useEffect, useState } from 'react';
import {View,Text,StyleSheet,ScrollView,Dimensions,TouchableOpacity,Animated,Modal,FlatList,ActivityIndicator,Linking,Alert} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProfileStore } from '../../../apps/hris/store/profileStores';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const CARD_MARGIN = 15;

export default function AnnouncementsCarousel() {
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scrollX = useRef(new Animated.Value(0)).current;

  // Get data from profile store
  const { employee, loading, error, fetchProfile } = useProfileStore();
  const announcements = employee?.announcements?.data || [];

  // Fetch profile on mount
  useEffect(() => {
    if (!employee) {
      fetchProfile();
    }
  }, []);

  // Animated values for dots
  const [dotWidth, setDotWidth] = useState<Animated.Value[]>([]);
  const [dotColor, setDotColor] = useState<Animated.Value[]>([]);

  // Initialize animated values when announcements change
  useEffect(() => {
    if (announcements.length > 0) {
      setDotWidth(announcements.map(() => new Animated.Value(8)));
      setDotColor(announcements.map(() => new Animated.Value(0)));
    }
  }, [announcements.length]);

  // Animate dot when index changes
  const animateDots = (index: number) => {
    if (dotWidth.length === 0 || dotColor.length === 0) return;
    
    announcements.forEach((_, i) => {
      Animated.parallel([
        Animated.timing(dotWidth[i], {
          toValue: i === index ? 24 : 8,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(dotColor[i], {
          toValue: i === index ? 1 : 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    });
  };

  useEffect(() => {
    if (announcements.length > 0) {
      animateDots(currentIndex);
    }
  }, [currentIndex, announcements.length]);

  // Auto-scroll
  useEffect(() => {
    if (announcements.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % announcements.length;
        scrollViewRef.current?.scrollTo({ x: nextIndex * (CARD_WIDTH + CARD_MARGIN), animated: true });
        return nextIndex;
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [announcements.length]);

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (CARD_WIDTH + CARD_MARGIN));
    if (index !== currentIndex) {
      setCurrentIndex(index);
    }
  };

  const scrollToIndex = (index: number) => {
    scrollViewRef.current?.scrollTo({ x: index * (CARD_WIDTH + CARD_MARGIN), animated: true });
    setCurrentIndex(index);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getAnnouncementIcon = (priorityLevel: string) => {
    switch (priorityLevel.toLowerCase()) {
      case 'high':
      case 'urgent':
        return 'alert-circle';
      case 'medium':
        return 'information-circle';
      case 'low':
        return 'megaphone';
      default:
        return 'notifications';
    }
  };

  const getAnnouncementColor = (priorityLevel: string) => {
    switch (priorityLevel.toLowerCase()) {
      case 'high':
      case 'urgent':
        return '#EF4444';
      case 'medium':
        return '#F59E0B';
      case 'low':
        return '#3B82F6';
      default:
        return '#1E3A8A';
    }
  };

  // Modal functions
  const openModal = () => {
    setModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 10,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
    });
  };

  // Loading state
  if (loading && announcements.length === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Loading announcements...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  // Empty state
  if (announcements.length === 0) {
    return (
      <TouchableOpacity
          style={[styles.card, { width: CARD_WIDTH, marginRight: CARD_MARGIN }]}
          activeOpacity={0.9}>
        <View style={[styles.container, styles.centerContent]}>
          <Ionicons name="megaphone-outline" size={48} color="#1E3A8A" />
          <Text style={styles.emptyText}>No announcements available yet</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>📢 Announcements</Text>
        <TouchableOpacity onPress={openModal}>
          <Text style={styles.viewAllText}>View All ({announcements.length})</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        snapToInterval={CARD_WIDTH + CARD_MARGIN}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {announcements.map((announcement) => {
          const icon = getAnnouncementIcon(announcement.priority_level);
          const color = getAnnouncementColor(announcement.priority_level);
          
          return (
            <TouchableOpacity
              key={announcement.id}
              style={[styles.card, { width: CARD_WIDTH, marginRight: CARD_MARGIN }]}
              activeOpacity={0.9}
            >
              <View style={styles.cardContent}>
                <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                  <Ionicons name={icon as any} size={40} color={color} />
                </View>
                <View style={styles.textContent}>
                  <View style={styles.titleRow}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{announcement.title}</Text>
                    {announcement.priority_level && (
                      <View style={[styles.priorityBadge, { backgroundColor: color }]}>
                        <Text style={styles.priorityText}>{announcement.priority_level}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.cardDescription} numberOfLines={2}>{announcement.description}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.dateText}>{formatDate(announcement.date_release)}</Text>
                    <Text style={styles.companyText}>{announcement.company_name}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Pagination Dots */}
      {announcements.length > 1 && (
        <View style={styles.pagination}>
          {announcements.map((_, index) => {
            if (dotColor.length === 0) return null;
            
            const backgroundColor = dotColor[index]?.interpolate({
              inputRange: [0, 1],
              outputRange: ['#CBD5E1', '#1E3A8A'],
            });
            
            return (
              <TouchableOpacity key={index} onPress={() => scrollToIndex(index)}>
                <Animated.View 
                  style={[
                    styles.dot, 
                    { 
                      width: dotWidth[index] || 8, 
                      backgroundColor: backgroundColor || '#CBD5E1' 
                    }
                  ]} 
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Modal for All Announcements */}
      <Modal visible={modalVisible} animationType="none" transparent={true}>
        {/* Overlay - appears instantly */}
        <TouchableOpacity 
          style={styles.overlay} 
          activeOpacity={1} 
          onPress={closeModal}
        />

        {/* Modal Content - slides up */}
        <Animated.View
          style={[
            styles.modalBox,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [600, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>All Announcements</Text>
            <TouchableOpacity onPress={closeModal}>
              <Ionicons name="close" size={30} color="#1E3A8A" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={announcements}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const icon = getAnnouncementIcon(item.priority_level);
              const color = getAnnouncementColor(item.priority_level);

              const handleCardPress = async () => {
                if (!item.img_url) {
                  Alert.alert('No Image', 'This announcement has no associated image.');
                  return;
                }

                try {
                  const supported = await Linking.canOpenURL(item.img_url);
                  
                  if (supported) {
                    await Linking.openURL(item.img_url);
                  } else {
                    Alert.alert(
                      'Cannot Open Link',
                      'Unable to open this announcements URL',
                      [{ text: 'OK' }]
                    );
                  }
                } catch (error) {
                  //console.error('Error opening URL:', error);
                  Alert.alert(
                    'Error',
                    'Failed to open the announcements. Please try again.',
                    [{ text: 'OK' }]
                  );
                }
              };

              return (
                <TouchableOpacity 
                  onPress={handleCardPress}
                  activeOpacity={0.7}
                  disabled={!item.img_url} 
                >
                  <View style={[styles.card, styles.modalCard, !item.img_url && styles.cardDisabled]}>
                    <View style={styles.cardContent}>
                      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                        <Ionicons name={icon as any} size={40} color={color} />
                      </View>
                      <View style={styles.textContent}>
                        <View style={styles.titleRow}>
                          <Text style={styles.cardTitle}>{item.title}</Text>
                          {item.priority_level && (
                            <View style={[styles.priorityBadge, { backgroundColor: color }]}>
                              <Text style={styles.priorityText}>{item.priority_level}</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.cardDescription}>{item.description}</Text>
                        <View style={styles.metaRow}>
                          <Text style={styles.dateText}>{formatDate(item.date_release)}</Text>
                          <Text style={styles.companyText}>{item.company_name}</Text>
                        </View>
                        {item.img_url && (
                          <View style={styles.imageIndicator}>
                            <Ionicons name="image-outline" size={16} color="#007AFF" />
                            <Text style={styles.imageIndicatorText}>View Announcements</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    marginTop: 10 
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#64748B',
  },
  errorText: {
    marginTop: 10,
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 14,
    color: '#94A3B8',
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15, 
    paddingHorizontal: 20 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#1E3A8A' 
  },
  viewAllText: { 
    fontSize: 14, 
    color: '#1E3A8A', 
    fontWeight: '600' 
  },
  scrollContent: { 
    paddingLeft: 0 
  },
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 12, 
    padding: 16, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4, 
    elevation: 3 
  },
  cardContent: { 
    flexDirection: 'row', 
    alignItems: 'flex-start',
    marginBottom: 0 
  },
  iconContainer: { 
    width: 50, 
    height: 50, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12, 
  },
  textContent: { 
    flex: 1 
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1E3A8A',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  priorityText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  cardDescription: { 
    fontSize: 14, 
    color: '#64748B', 
    lineHeight: 20, 
    marginBottom: 8 
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: { 
    fontSize: 12, 
    color: '#94A3B8', 
    fontWeight: '500' 
  },
  companyText: {
    fontSize: 11,
    color: '#1E3A8A',
    fontWeight: '600',
  },
  pagination: { 
    flexDirection: 'row', 
    justifyContent: 'center',
    alignItems: 'center', 
    marginTop: 15, 
    gap: 6 
  },
  dot: { 
    height: 8, 
    borderRadius: 4 
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 20,
  },
  // modalHeader: {
  //   flexDirection: 'row',
  //   justifyContent: 'space-between',
  //   paddingHorizontal: 20,
  //   marginBottom: 20,
  // },
  // modalTitle: {
  //   fontSize: 20,
  //   fontWeight: 'bold',
  //   color: '#1E3A8A',
  // },
  modalContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  modalCard: {
    marginBottom: 12,
  },
  cardDisabled: {
    opacity: 0.6,
  },
  imageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  imageIndicatorText: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent dark background
  },
  modalBox: {
    position: 'absolute',
    bottom: 0, // Or use top/center depending on your design
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%', // Adjust as needed
    paddingHorizontal: 20,
    paddingTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E3A8A',
  },
});