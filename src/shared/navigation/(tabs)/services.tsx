import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import AppHeader from '../../components/ui/AppHeader';
import type { RootStackParamList } from '../types';
import { SERVICE_ITEMS, navigateToService, recordServiceClick, type ServiceLabel } from '../servicesRegistry';

export default function ServicesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleServiceNavigation = async (label: ServiceLabel) => {
    await recordServiceClick(label);
    navigateToService(navigation, label);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Services" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.grid}>
          {SERVICE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.serviceCard}
              activeOpacity={0.85}
              onPress={() => handleServiceNavigation(item.label)}
            >
              <Image source={item.image} style={styles.serviceImage} />
              <Text style={styles.serviceLabel} numberOfLines={2}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  serviceCard: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  serviceImage: {
    width: 52,
    height: 52,
    resizeMode: 'contain',
    marginBottom: 7,
    borderRadius: 12,
  },
  serviceLabel: {
    color: '#0f172a',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 15,
    width: 64,
  },
});
