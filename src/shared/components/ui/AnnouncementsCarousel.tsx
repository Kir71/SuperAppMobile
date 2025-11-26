import React, { useRef, useEffect, useState } from 'react';
import {View,Text,StyleSheet,ScrollView,Dimensions,TouchableOpacity,Animated,Modal,FlatList} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 60;
const CARD_MARGIN = 10;

interface Announcement {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  date: string;
}

const announcements: Announcement[] = [
  { 
    id: '1', 
    title: 'Company Holiday', 
    description: 'Office will be closed on December 25th for Christmas celebration.', 
    icon: 'calendar', 
    color: '#F59E0B', 
    date: 'Dec 20, 2024' 
  },
  { 
    id: '2',
     title: 'New Policy Update', 
     description: 'Updated remote work policy effective January 1st, 2025.', 
     icon: 'document-text', 
     color: '#1E3A8A', 
     date: 'Dec 18, 2024'   
  },
  { 
    id: '3', 
    title: 'Team Building Event', 
    description: 'Join us for the annual team building event next month!', 
    icon: 'people', 
    color: '#10B981', 
    date: 'Dec 15, 2024' 
  },
  { 
    id: '4', 
    title: 'System Maintenance', 
    description: 'Scheduled maintenance on Saturday, 2:00 AM - 6:00 AM.', 
    icon: 'construct', 
    color: '#EF4444', 
    date: 'Dec 22, 2024' 
  },
];

export default function AnnouncementsCarousel() {
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const scrollX = useRef(new Animated.Value(0)).current;

  // Animated values for dots
  const dotWidth = announcements.map(() => useRef(new Animated.Value(8)).current);
  const dotColor = announcements.map(() => useRef(new Animated.Value(0)).current); // 0 = inactive, 1 = active

  // Animate dot when index changes
  const animateDots = (index: number) => {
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
    animateDots(currentIndex);
  }, [currentIndex]);

  // Auto-scroll
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % announcements.length;
        scrollViewRef.current?.scrollTo({ x: nextIndex * (CARD_WIDTH + CARD_MARGIN), animated: true });
        return nextIndex;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (CARD_WIDTH + CARD_MARGIN));
    setCurrentIndex(index);
  };

  const scrollToIndex = (index: number) => {
    scrollViewRef.current?.scrollTo({ x: index * (CARD_WIDTH + CARD_MARGIN), animated: true });
    setCurrentIndex(index);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Announcements</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Text style={styles.viewAllText}>View All</Text>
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
        {announcements.map((announcement) => (
          <TouchableOpacity
            key={announcement.id}
            style={[styles.card, { width: CARD_WIDTH, marginRight: CARD_MARGIN }]}
            activeOpacity={0.9}
          >
            <View style={styles.cardContent}>
              <View style={[styles.iconContainer, { backgroundColor: announcement.color + '20' }]}>
                <Ionicons name={announcement.icon} size={40} color={announcement.color} />
              </View>
              <View style={styles.textContent}>
                <Text style={styles.cardTitle} numberOfLines={1}>{announcement.title}</Text>
                <Text style={styles.cardDescription} numberOfLines={2}>{announcement.description}</Text>
                <Text style={styles.dateText}>{announcement.date}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.pagination}>
        {announcements.map((_, index) => {
          const backgroundColor = dotColor[index].interpolate({
            inputRange: [0, 1],
            outputRange: ['#CBD5E1', '#1E3A8A'],
          });
          return (
            <TouchableOpacity key={index} onPress={() => scrollToIndex(index)}>
              <Animated.View style={[styles.dot, { width: dotWidth[index], backgroundColor }]} />
            </TouchableOpacity>
          );
        })}
      </View>
      {/* Modal for All Announcements */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={{ flex: 1, backgroundColor: '#fff', paddingTop: 50 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 20 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1E3A8A' }}>All Announcements</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={30} color="#1E3A8A" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={announcements}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            renderItem={({ item }) => (
              <View style={[styles.card, { marginBottom: 12 }]}>
                <View style={styles.cardContent}>
                  <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                    <Ionicons name={item.icon} size={40} color={item.color} />
                  </View>
                  <View style={styles.textContent}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardDescription}>{item.description}</Text>
                    <Text style={styles.dateText}>{item.date}</Text>
                  </View>
                </View>
              </View>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    marginTop: 10 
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
    paddingHorizontal: 20 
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
    alignItems: 'flex-start' 
  },

  iconContainer: { 
    width: 70, 
    height: 70, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12 
  },

  textContent: { 
    flex: 1 
  },

  cardTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1E3A8A', 
    marginBottom: 4 
  },

  cardDescription: { 
    fontSize: 14, 
    color: '#64748B', 
    lineHeight: 20, 
    marginBottom: 8 
  },

  dateText: { 
    fontSize: 12, 
    color: '#94A3B8', 
    fontWeight: '500' 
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
});
