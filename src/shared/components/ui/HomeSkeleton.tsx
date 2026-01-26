import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const { width } = Dimensions.get('window');
const cardWidth = (width - 60) / 3; // 3 cards with gaps

const HomeSkeleton = () => {
  return (
    <SkeletonPlaceholder borderRadius={12} backgroundColor="#E1E9EE" highlightColor="#F0F4F8" >
      <View style={styles.container}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <View>
            <View style={styles.welcomeText} />
            <View style={styles.subtitle} />
          </View>
          <View style={styles.avatar} />
        </View>

        {/* First Row of Cards */}
        <View style={styles.cardRow}>
          <View style={styles.card} />
          <View style={styles.card} />
          <View style={styles.card} />
        </View>

        {/* Second Row of Cards */}
        <View style={styles.cardRow}>
          <View style={styles.card} />
          <View style={styles.card} />
          <View style={styles.card} />
        </View>

        {/* Announcements Skeleton */}
        <View style={styles.announcementSection}>
          <View style={styles.sectionTitle} />
          <View style={styles.announcementCard} />
        </View>

        {/* Upcoming Events Skeleton */}
        <View style={styles.eventsSection}>
          <View style={styles.sectionTitle} />
          <View style={styles.eventCard} />
          <View style={styles.eventCard} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );
};

const styles = StyleSheet.create({
  container: {
    //flex: 1,
    backgroundColor: '#F0F4F8',
    padding: 20,
    minHeight: '100%',
  },
  welcomeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    width: 200,
    height: 28,
    marginBottom: 8,
  },
  subtitle: {
    width: 150,
    height: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    gap: 12,
  },
  card: {
    width: cardWidth,
    height: 120,
    borderRadius: 12,
  },
  announcementSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    width: 150,
    height: 20,
    marginBottom: 15,
  },
  announcementCard: {
    width: '100%',
    height: 150,
    borderRadius: 12,
  },
  eventsSection: {
    marginBottom: 20,
  },
  eventCard: {
    width: '100%',
    height: 80,
    borderRadius: 12,
    marginBottom: 12,
  },
});

export default HomeSkeleton;