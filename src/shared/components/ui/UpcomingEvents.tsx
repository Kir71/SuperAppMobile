import React from "react";
import { View, Text, StyleSheet, FlatList, Image } from "react-native";

export interface BirthdayItem {
  id: string;
  name: string;
  date: string;
  eventType: string;
  image?: any;
}

interface UpcomingEventsProps {
  data: BirthdayItem[];
  scrollEnabled?: boolean; // optional prop
}

const UpcomingEvents: React.FC<UpcomingEventsProps> = ({ data, scrollEnabled = true }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 Upcoming Events</Text>

      {data.length === 0 ? (
        <Text style={styles.emptyText}>No upcoming events 🎈</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          scrollEnabled={scrollEnabled} 
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Image
                source={
                  item.image
                    ? item.image
                    : require("../../../shared/assets/image/upcoming_events.png")
                }
                style={styles.avatar}
              />
              <View style={{ flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.date}> {item.date}</Text>
              </View>
              <Text style={styles.eventType}>{item.eventType}</Text>
            </View>
           </View>
          )}
        />
      )}
    </View>
  );
};

export default UpcomingEvents;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  date: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  eventType: {
  fontSize: 14,
  fontWeight: "600",
  color: "#1E3A8A", 
},
});