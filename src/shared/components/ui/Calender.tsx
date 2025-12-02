import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList ,TouchableOpacity} from "react-native";
import { Calendar } from "react-native-calendars";
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/StackNavigator';

type CalendarScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'CalendarScreen'   // the name of this screen in your stack
>;

interface Event {
  date: string;   // format: "2025-12-02"
  title: string;
}

const sampleEvents: Event[] = [
  { date: "2025-12-02", title: "Meeting with HR" },
  { date: "2025-12-02", title: "Project Deadline" },
  { date: "2025-12-05", title: "Team Lunch" },
  { date: "2025-12-12", title: "Performance Review" },
];

export default function CalendarScreen() {
    const navigation = useNavigation<CalendarScreenNavigationProp>();
  const [selectedDate, setSelectedDate] = useState("");

  // Build dot-marking object for the calendar
  const markedDates = sampleEvents.reduce((acc, event) => {
    acc[event.date] = {
      marked: true,
      dotColor: "#3b82f6",
      selected: event.date === selectedDate,
      selectedColor: "#0066ff",
    };
    return acc;
  }, {} as any);

  return (

    <SafeAreaView style={styles.container}>
        <View style={styles.header}>
            <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
            >
            <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Calendar</Text>

            <View style={styles.placeholder} />
        </View>

    <View style={styles.container}>
      {/* Calendar Component */}
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          selectedDayBackgroundColor: "#0066ff",
          todayTextColor: "#ff0000",
        }}
      />

      {/* Events List */}
      <View style={styles.eventsContainer}>
        <Text style={styles.eventsTitle}>
          Events on {selectedDate || "—"}
        </Text>

        <FlatList
          data={sampleEvents.filter((e) => e.date === selectedDate)}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.eventItem}>
              <Text style={styles.eventText}>• {item.title}</Text>
            </View>
          )}
          ListEmptyComponent={
            selectedDate ? (
              <Text style={styles.noEvents}>No events today</Text>
            ) : (
              <Text style={styles.noEvents}>Select a date</Text>
            )
          }
        />
      </View>
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
    width: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  eventsContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  eventsTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  eventItem: {
    paddingVertical: 6,
  },
  eventText: {
    fontSize: 16,
  },
  noEvents: {
    fontSize: 14,
    color: "#999",
    marginTop: 10,
  },
});
