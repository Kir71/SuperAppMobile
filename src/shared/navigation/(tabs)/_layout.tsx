import React, { useRef, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Modal,
  Pressable,
  Image,
  Animated,
  Easing,
} from 'react-native';
import { Home, Zap,Blocks, Grid, Users, User, X , IdCardLanyardIcon} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Colors } from '../../constants/Colors';
import type { RootStackParamList } from '../types';
import type { MainTabParamList } from './types';
import HomeTab from './index';
import DirectoryTab from './directory';
import ServicesTab from './services';
import TeamsTab from './teams';
import ProfileTab from './profile';
import { SERVICE_ITEMS, navigateToService, recordServiceClick, type ServiceItem } from '../servicesRegistry';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabs = [
  { name: 'Home', component: HomeTab, icon: Home },
  { name: 'Directory', component: DirectoryTab, icon: IdCardLanyardIcon },
  { name: 'Services', component: ServicesTab, icon: Blocks },
  { name: 'Teams', component: TeamsTab, icon: Users },
  { name: 'Profile', component: ProfileTab, icon: User },
] as const;

export default function TabsLayout() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const [isServicesMounted, setServicesMounted] = useState(false);
  const sheetAnim = useRef(new Animated.Value(420)).current;

  const openServices = () => {
    setServicesMounted(true);
    sheetAnim.setValue(420);
    Animated.timing(sheetAnim, {
      toValue: 0,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const closeServices = () => {
    Animated.timing(sheetAnim, {
      toValue: 420,
      duration: 260,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setServicesMounted(false);
    });
  };

  const handleServiceNavigation = async (item: ServiceItem) => {
    closeServices();
    await recordServiceClick(item.label);
    navigateToService(navigation, item.label);
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            ...styles.tabBar,
            height: Platform.OS === 'ios' ? 90 : 74 + insets.bottom,
            paddingBottom: Platform.OS === 'ios' ? 26 : insets.bottom + 6,
          },
          tabBarActiveTintColor: Colors.primaryLight,
          tabBarInactiveTintColor: Colors.textTertiary,
          tabBarShowLabel: true,
        }}
      >
        {tabs.map((tab) => (
          <Tab.Screen
            key={tab.name}
            name={tab.name}
            component={tab.component}
            options={{
              tabBarIcon: ({ color }) => <tab.icon size={24} color={color} />,
              ...(tab.name === 'Services'
                ? {
                    tabBarButton: (props) => (
                      <TouchableOpacity activeOpacity={0.8} style={styles.fabWrapper} onPress={openServices}>
                        <View style={styles.fabOuterRing}>
                          <LinearGradient colors={Colors.gradientPrimary} style={styles.fab}>
                            <Blocks size={26} color="#FFF" />
                          </LinearGradient>
                        </View>
                        <Text
                          style={[
                            styles.fabLabel,
                            { color: props.accessibilityState?.selected ? Colors.primaryLight : Colors.textTertiary },
                          ]}
                        >
                          Services
                        </Text>
                      </TouchableOpacity>
                    ),
                  }
                : {}),
            }}
          />
        ))}
      </Tab.Navigator>

      <Modal animationType="fade" visible={isServicesMounted} transparent onRequestClose={closeServices}>
        <Pressable style={styles.overlay} onPress={closeServices}>
          <View />
        </Pressable>

        <Animated.View style={[styles.sheetContainer, { transform: [{ translateY: sheetAnim }] }]}>
          <View style={styles.sheetHandle} />

          <View style={styles.servicesGrid}>
            {SERVICE_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.serviceCard}
                activeOpacity={0.85}
                onPress={() => handleServiceNavigation(item)}
              >
                <Image source={item.image} style={styles.serviceImage} />
                <Text style={styles.serviceLabel} numberOfLines={2}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.closeWrap,
            {
              transform: [{ translateY: sheetAnim }],
              paddingBottom: insets.bottom > 0 ? insets.bottom : 12,
            },
          ]}
        >
          <TouchableOpacity style={styles.closeFabWrapper} onPress={closeServices} activeOpacity={0.9}>
            <View style={styles.fabOuterRing}>
              <LinearGradient colors={Colors.gradientPrimary} style={styles.fab}>
                <X size={26} color="#fff" />
              </LinearGradient>
            </View>
          </TouchableOpacity>
          <View style={styles.homeIndicator} />
        </Animated.View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    height: Platform.OS === 'ios' ? 90 : 74,
    backgroundColor: '#FFF',
    borderTopWidth: 0,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    paddingTop: Platform.OS === 'ios' ? 2 : 6,
  },
  fabWrapper: {
    top: -20,
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
  },
  fabOuterRing: {
    padding: 4,
    backgroundColor: '#FFF',
    borderRadius: 35,
    shadowColor: Colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  sheetContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 108 : 90,
    left: 0,
    right: 0,
    backgroundColor: '#f8fafc',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 55,
  },
  sheetHandle: {
    width: 84,
    height: 9,
    borderRadius: 6,
    backgroundColor: '#d5dbe5',
    alignSelf: 'center',
    marginBottom: 45,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  serviceCard: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 4,
  },
  serviceImage: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginBottom: 7,
    borderRadius: 12,
  },
  serviceLabel: {
    color: '#0f172a',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 14,
    //height: 25,          
    width: 60,
  },
  closeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingTop: 8,
  },
  closeFabWrapper: {
    top: -28,
    width: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  homeIndicator: {
    width: 126,
    height: 7,
    borderRadius: 8,
    backgroundColor: '#4b5563',
    opacity: 0.65,
  },
});
