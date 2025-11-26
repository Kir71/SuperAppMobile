import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

export default function CareerCard() {

  const navigation = useNavigation();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      
      {/* FIXED: Header sits at TOP */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('ProfileMain' as never)}
        >
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>

        <Text style={styles.headerTitleTop}>Profile Career</Text>

        <View style={styles.backButton} />
      </View>

      {/* Card content below */}
      <View style={styles.cardContainer}>

        <View style={styles.headerRow}>
          <View style={styles.headerIconBox}>
            <Ionicons name="briefcase-outline" size={32} color="#4ade80" />
          </View>
          <Text style={styles.headerTitle}>Career History</Text>
        </View>

        {/* Timeline */}
        <View style={styles.timelineContainer}>
          <View style={styles.timelineDot} />
          <View style={styles.timelineLine} />
        </View>

        {/* Content */}
        <View style={styles.contentContainer}>

          <View style={styles.titleRow}>
            <Text style={styles.positionTitle}>Officer In Charge</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Current</Text>
            </View>
          </View>

          <Text style={styles.companyName}>JB Jurunilai Bersekutu Sdn Bhd</Text>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Ionicons name="document-text-outline" size={18} color="#9ca3af" />
              <Text style={styles.detailText}>Valuation - Application Development</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="location-outline" size={18} color="#9ca3af" />
              <Text style={styles.detailText}>Corporate Headquarters</Text>
            </View>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Ionicons name="briefcase-outline" size={18} color="#9ca3af" />
              <Text style={styles.detailText}>Full Time</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="calendar-outline" size={18} color="#9ca3af" />
              <Text style={styles.detailText}>03/11/2025 - Present</Text>
            </View>
          </View>

        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  cardContainer: {
    backgroundColor: "#f5f5f5ff",
    borderRadius: 16,
    padding: 20,
    margin: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    position: "relative", 
  },

  topHeader: {
    backgroundColor: "#1E3A8A",
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  backButton: { 
    width: 40, 
    height: 40, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },

  headerTitleTop: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#ffff' 
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },

  headerIconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#d1fae5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
  },

  timelineContainer: {
    position: "absolute",
    left: 26,
    top: 120,
    alignItems: "center",
  },

  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#111827",
    backgroundColor: "#fff",
  },

  timelineLine: {
    width: 2,
    height: 80,
    backgroundColor: "#111827",
    marginTop: 4,
  },

  contentContainer: {
    marginLeft: 40,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  positionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },

  statusBadge: {
    backgroundColor: "#22c55e",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 12,
  },

  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },

  companyName: {
    marginTop: 8,
    fontSize: 16,
    color: "#374151",
  },

  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: "50%",
  },

  detailText: {
    marginLeft: 6,
    fontSize: 14,
    color: "#6b7280",
  },
});
