import React, { useState, useEffect, useMemo } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { Calendar } from "react-native-calendars";
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/StackNavigator';
import { useCalendarStore } from "../../../apps/hris/store/calendarStores"; 
import AppHeader from "./AppHeader";

type CalendarScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'CalendarScreen'   
>;

interface MarkedDateProps {
  marked?: boolean;
  dotColor?: string;
  selected?: boolean;
  selectedColor?: string;
}

export default function CalendarScreen() {
  const navigation = useNavigation<CalendarScreenNavigationProp>();
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const { holidays, loading, fetchHolidays } = useCalendarStore();

  useEffect(() => {
    fetchHolidays();
  }, []);

  const eventsForSelectedDate = useMemo(
    () => holidays.filter((h) => h.holiday_date === selectedDate),
    [holidays, selectedDate]
  );

  const markedDates: Record<string, MarkedDateProps> = useMemo(() => {
    const marks: Record<string, MarkedDateProps> = holidays.reduce((acc, h) => {
      acc[h.holiday_date] = {
        marked: true,
        dotColor: "#A0262E",
      };
      return acc;
    }, {} as Record<string, MarkedDateProps>);

    marks[selectedDate] = {
      ...(marks[selectedDate] || {}),
      selected: true,
      selectedColor: "#2F47B7",
    };
    return marks;
  }, [holidays, selectedDate]);

  const formatDisplayDate = (date: string) => {
    if (!date) return "—";
    const parsed = new Date(date);
    return parsed.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader title="Calendar" onBack={() => navigation.goBack()} />

      <View style={styles.card}>
        <View style={styles.calendarShell}>
          <Calendar
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={markedDates}
            current={selectedDate}
            monthFormat={"MMMM yyyy"}
            hideExtraDays={false}
            firstDay={0}
            enableSwipeMonths
            renderArrow={(direction) => (
              <View style={styles.arrowCircle}>
                <Ionicons
                  name={direction === "left" ? "chevron-back" : "chevron-forward"}
                  size={16}
                  color="#DDE5FF"
                />
              </View>
            )}
            theme={{
              calendarBackground: "#FFFFFF",
              monthTextColor: "#2F47B7",
              textMonthFontSize: 24,
              textMonthFontWeight: "700",
              textDayHeaderFontWeight: "600",
              dayTextColor: "#121212",
              textDisabledColor: "#A0A7B4",
              selectedDayTextColor: "#FFFFFF",
              dotColor: "#A0262E",
              todayTextColor: "#121212",
              arrowColor: "#FFFFFF",
              textSectionTitleColor: "#9FB6FF",
            }}
            style={styles.calendar}
          />
        </View>

        <View style={styles.eventsContainer}>
          <Text style={styles.eventsTitle}>Events on {formatDisplayDate(selectedDate)}</Text>
          {loading && <ActivityIndicator size="small" color="#2F47B7" style={styles.loader} />}
        <FlatList
            data={eventsForSelectedDate}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.eventItem}>
                <View style={styles.eventBar} />
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle}>{item.holiday_name}</Text>
                  <Text style={styles.eventText}>{item.description}</Text>
                </View>
              </View>
            )}
            ListEmptyComponent={
              selectedDate ? (
                <Text style={styles.noEvents}>No events on this date</Text>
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
    backgroundColor: "#F2F4F7",
  },
  card: {
    margin: 10,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8DEE8",
  },
  calendarShell: {
    backgroundColor: "#2F47B7",
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  calendar: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#4160D4",
    justifyContent: "center",
    alignItems: "center",
  },
  eventsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderColor: "#E4E7EC",
    minHeight: 160,
  },
  eventsTitle: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 12,
    color: "#5A5A5A",
  },
  loader: {
    marginBottom: 12,
  },
  eventItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  eventBar: {
    width: 3,
    borderRadius: 3,
    backgroundColor: "#2F47B7",
    marginRight: 10,
    height: "100%",
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1B1B1B",
  },
  eventText: {
    marginTop: 3,
    fontSize: 15,
    color: "#666",
  },
  noEvents: {
    fontSize: 14,
    color: "#999",
    marginTop: 10,
  },
});
