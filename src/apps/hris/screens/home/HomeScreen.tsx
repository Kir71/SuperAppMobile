import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function HomePage() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Home</Text>
        <TouchableOpacity onPress={() => router.replace("/")}>
          <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <ScrollView style={styles.content}>
        {/* Welcome Text */}
        <Text style={styles.welcomeText}>Welcome back!</Text>
        <Text style={styles.subtitle}>Here's what you can do today</Text>

        {/* 3 Cards in One Row */}
        <View style={styles.cardRow}>
          
          {/* Card 1 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="document-text" size={30} color="#1E3A8A" />
            </View>
            <Text style={styles.cardTitle}>Reports</Text>
            <Text style={styles.cardCount}>12</Text>
          </TouchableOpacity>

          {/* Card 2 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="people" size={30} color="#10B981" />
            </View>
            <Text style={styles.cardTitle}>Team</Text>
            <Text style={styles.cardCount}>48</Text>
          </TouchableOpacity>

          {/* Card 3 */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="calendar" size={30} color="#F59E0B" />
            </View>
            <Text style={styles.cardTitle}>Events</Text>
            <Text style={styles.cardCount}>5</Text>
          </TouchableOpacity>

        </View>

        {/* Additional Content Area */}
        <View style={styles.additionalContent}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          {/* Full width action button */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/branch-locator')}
          >
            <Ionicons name="location" size={24} color="#1E3A8A" />
            <Text style={styles.actionButtonText}>Find Branch</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F4F8", // Light blue-gray background
  },

  // Header styles
  header: {
    backgroundColor: "#1E3A8A",
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  // Content area
  content: {
    flex: 1,
    padding: 20,
  },

  welcomeText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 16,
    color: "#64748B",
    marginBottom: 25,
  },

  // Card Row - 3 cards horizontally
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 25,
  },

  // Individual card
  card: {
    flex: 1, // Each card takes equal space
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F0F4F8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 5,
  },

  cardCount: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E3A8A",
  },

  // Additional content
  additionalContent: {
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 15,
  },

  actionButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1E3A8A",
    marginLeft: 12,
  },
});
