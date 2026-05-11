import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { Bell, Layers, UserCircle2, MessageSquare, FolderOpen, LoaderCircle, Search, CheckCircle2, FileText, Send, Clock3, XCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const statusCards = [
  { title: 'Open Cases', value: 0, icon: FolderOpen, tint: '#F4B740' },
  { title: 'In Progress', value: 1, icon: LoaderCircle, tint: '#6FA6FF' },
  { title: 'Inspected', value: 0, icon: Search, tint: '#9F67FF' },
  { title: 'Completed', value: 0, icon: CheckCircle2, tint: '#65C98B' },
  { title: 'Closed', value: 0, icon: FileText, tint: '#45B794' },
  { title: 'Referred', value: 0, icon: Send, tint: '#8A5CFF' },
  { title: 'KIV Cases', value: 0, icon: Clock3, tint: '#FF9D4E' },
  { title: 'Cancelled', value: 0, icon: XCircle, tint: '#F25B5B' },
];

export default function VinexScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Home</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.8}>
              <Bell size={19} color="#6B7280" />
            </TouchableOpacity>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>JB</Text>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={['#5C4DFF', '#4338CA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.totalCard}
          >
            <View>
              <Text style={styles.cardLabel}>Total Cases</Text>
              <Text style={styles.totalValue}>8</Text>
            </View>
            <View style={styles.totalIconWrap}>
              <Layers size={18} color="#FFFFFF" />
            </View>
          </LinearGradient>

          <View style={styles.duoRow}>
            <LinearGradient
              colors={['#7E22CE', '#C026D3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.duoCard, { marginRight: 10 }]}
            >
              <View>
                <Text style={styles.cardLabel}>Assigned</Text>
                <Text style={styles.duoValue}>1</Text>
              </View>
              <View style={styles.duoIconWrap}>
                <UserCircle2 size={18} color="#FFFFFF" />
              </View>
            </LinearGradient>

            <LinearGradient
              colors={['#2E8B83', '#3AA1A3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.duoCard}
            >
              <View>
                <Text style={styles.cardLabel}>Verbal By</Text>
                <Text style={styles.duoValue}>0</Text>
              </View>
              <View style={styles.duoIconWrap}>
                <MessageSquare size={18} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </View>

          <Text style={styles.sectionTitle}>Status Overview</Text>
          <View style={styles.grid}>
            {statusCards.map((item) => {
              const Icon = item.icon;
              return (
                <View style={styles.gridCard} key={item.title}>
                  <View style={styles.gridHeader}>
                    <Text style={styles.gridLabel}>{item.title}</Text>
                    <View style={[styles.gridIconWrap, { backgroundColor: `${item.tint}33` }]}>
                      <Icon size={15} color={item.tint} />
                    </View>
                  </View>
                  <Text style={styles.gridValue}>{item.value}</Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
  },
  headerRow: {
    marginTop: 8,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#4F46E5',
    fontSize: 11,
    fontWeight: '700',
  },
  content: {
    paddingBottom: 24,
  },
  totalCard: {
    borderRadius: 20,
    minHeight: 112,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.74)',
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  totalValue: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 44,
  },
  totalIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  duoRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  duoCard: {
    flex: 1,
    minHeight: 96,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  duoValue: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 36,
    lineHeight: 38,
    fontWeight: '800',
  },
  duoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: '#9CA3AF',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 10,
    paddingLeft: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 10,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  gridHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  gridLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  gridIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridValue: {
    color: '#111827',
    fontSize: 36,
    lineHeight: 38,
    fontWeight: '800',
  },
});
