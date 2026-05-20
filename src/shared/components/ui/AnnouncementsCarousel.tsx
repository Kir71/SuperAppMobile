import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Dimensions } from 'react-native';
import { useProfileStore } from '../../../apps/hris/store/profileStores';

const { width } = Dimensions.get('window');

export default function AnnouncementsCarousel() {
  const { employee } = useProfileStore();
  const announcements = employee?.announcements?.data ?? [];

  if (announcements.length === 0) {
    return (
      <View style={styles.card}>
        <View style={styles.imageWrap}>
          <Image
            source={require('../../assets/image/announcement_placeholder.png')}
            style={styles.image}
          />
          <View style={styles.tag}>
            <Text style={styles.tagText}>ANNOUNCEMENTS</Text>
          </View>
        </View>
        <Text style={styles.bodyText}>
          No announcements available at the moment. New updates will appear here when they are published.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
    >
      {announcements.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.imageWrap}>
            <Image
              source={
                item.img_url
                  ? { uri: item.img_url }
                  : require('../../assets/image/announcement_placeholder.png')
              }
              style={styles.image}
            />
            <View style={styles.tag}>
              <Text style={styles.tagText}>ANNOUNCEMENTS</Text>
            </View>
          </View>
          <Text style={styles.bodyText} numberOfLines={8}>
            {item.description}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingRight: 16,
    paddingBottom: 8,
  },
  card: {
    width: width * 0.84,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    marginRight: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#eef2f7',
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  imageWrap: {
    position: 'relative',
    height: 130,
    backgroundColor: '#dbeafe',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  tag: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: '#2d4a8d',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  tagText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  bodyText: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 20,
    fontSize: 18,
    lineHeight: 34,
    color: '#0f172a',
    fontWeight: '500',
  },
});
