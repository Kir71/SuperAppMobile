import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import NetworkLogger, { startNetworkLogging } from 'react-native-network-logger';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';

const ENDPOINT_OVERRIDE_KEY = 'debug_endpoint_override';

export const ENDPOINTS = {
  production: process.env.EXPO_PUBLIC_API_URL ?? '',
  uat:        'https://uat.com', 
};

export type EnvKey = keyof typeof ENDPOINTS;

export const getActiveEndpoint = async (): Promise<string> => {
  try {
    const override = await AsyncStorage.getItem(ENDPOINT_OVERRIDE_KEY);
    return override ?? ENDPOINTS.production;
  } catch {
    return ENDPOINTS.production;
  }
};

export const setEndpointOverride = async (env: EnvKey) => {
  if (env === 'production') {
    await AsyncStorage.removeItem(ENDPOINT_OVERRIDE_KEY);
  } else {
    await AsyncStorage.setItem(ENDPOINT_OVERRIDE_KEY, ENDPOINTS[env]);
  }
};
// ────────────────────────────────────────────────────────────────

interface Props {
  visible: boolean;
  onClose: () => void;
}

type Tab = 'network' | 'env';

export default function DebugPanel({ visible, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('network');
  const [activeEnv, setActiveEnv] = useState<EnvKey>('production');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    AsyncStorage.getItem(ENDPOINT_OVERRIDE_KEY).then((val) => {
      setActiveEnv(val ? 'uat' : 'production');
    });
  }, [visible]);

  const handleSwitch = async (env: EnvKey) => {
    if (env === activeEnv) return;
    setLoading(true);
    try {
      await setEndpointOverride(env);
      setActiveEnv(env);
      Alert.alert(
        'Environment Switched',
        `Now pointing to ${env.toUpperCase()}.\n\n${ENDPOINTS[env]}\n\nReload the app to apply.`,
        [
          { text: 'Later', style: 'cancel', onPress: () => setLoading(false) },
          {
            text: 'Reload Now',
            onPress: async () => {
              setLoading(false);
              await Updates.reloadAsync();
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to switch environment');
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>🛠️ Debug Panel</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕ Close</Text>
          </TouchableOpacity>
        </View>
        
          <View style={styles.tabBar}>
            {(['network', 'env'] as Tab[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab === 'network' ? ' Network' : 'Environment'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'network' ? (
          <NetworkLogger />
        ) : (
          <View style={styles.envPanel}>

            <Text style={styles.envHeading}>API Endpoint</Text>
            <Text style={styles.envSubtitle}>
              Switch between environments. Requires app reload to take effect.
            </Text>

            {(['production', 'uat'] as EnvKey[]).map((env) => {
              const isActive = activeEnv === env;
              return (
                <TouchableOpacity
                  key={env}
                  style={[styles.envCard, isActive && styles.envCardActive]}
                  onPress={() => handleSwitch(env)}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <View style={styles.envCardLeft}>
                    <View style={[styles.envDot, isActive ? styles.envDotActive : styles.envDotInactive]} />
                    <View>
                      <Text style={[styles.envLabel, isActive && styles.envLabelActive]}>
                        {env.toUpperCase()}
                      </Text>
                      <Text style={styles.envUrl} numberOfLines={1}>
                        {ENDPOINTS[env]}
                      </Text>
                    </View>
                  </View>
                  {isActive && (
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeBadgeText}>ACTIVE</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                ⚠️  UAT is for testing only. Never use UAT in production builds.
              </Text>
            </View>

          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1E3A8A',
  },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  closeBtn: { padding: 8 },
  closeText: { color: '#fff', fontSize: 14 },

  tabBar:           { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab:              { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive:        { borderBottomWidth: 3, borderBottomColor: '#1E3A8A' },
  tabText:          { fontSize: 14, color: '#6B7280', fontWeight: '600' },
  tabTextActive:    { color: '#1E3A8A' },

  // Env panel
  envPanel:         { flex: 1, padding: 20 },
  envHeading:       { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 4 },
  envSubtitle:      { fontSize: 13, color: '#6B7280', marginBottom: 24 },

  envCard:          { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: '#E5E7EB', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  envCardActive:    { borderColor: '#1E3A8A', backgroundColor: '#EFF6FF' },
  envCardLeft:      { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },

  envDot:           { width: 12, height: 12, borderRadius: 6 },
  envDotActive:     { backgroundColor: '#10B981' },
  envDotInactive:   { backgroundColor: '#D1D5DB' },

  envLabel:         { fontSize: 15, fontWeight: '700', color: '#374151', marginBottom: 2 },
  envLabelActive:   { color: '#1E3A8A' },
  envUrl:           { fontSize: 12, color: '#9CA3AF', maxWidth: 220 },

  activeBadge:      { backgroundColor: '#DBEAFE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  activeBadgeText:  { fontSize: 11, fontWeight: '700', color: '#1E40AF' },

  warningBox:       { marginTop: 24, backgroundColor: '#FEF3C7', borderRadius: 10, padding: 14 },
  warningText:      { fontSize: 13, color: '#92400E', lineHeight: 20 },
});