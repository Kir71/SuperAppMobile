import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Modal, Pressable } from "react-native";
import { useProfileStore } from "../../../apps/hris/store/profileStores";


export interface BirthdayItem {
  id: string;
  name: string;
  date: string;
  eventType: string;
  image?: any;
}

const UpcomingEvents: React.FC = () => {
  const { employee, fetchProfile } = useProfileStore();
  const [events, setEvents] = useState<BirthdayItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  // Fetch profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  // Prepare combined events whenever employee data changes
  useEffect(() => {
    if (!employee?.celebrations) return;

    const birthdays = employee.celebrations.birthdays.data.map((b, index) => ({
      id: `birthday-${b.id}-${index}`, // ✅ Make unique key
      name: `${b.first_name} ${b.last_name}`,
      date: b.next_birthday_date,
      eventType: "Birthday",
      image: b.img_url ? { uri: b.img_url } : undefined,
    }));

    const anniversaries = employee.celebrations.anniversaries.data.map((a, index) => ({
      id: `anniversary-${a.id}-${index}`, // ✅ Make unique key
      name: `${a.first_name} ${a.last_name}`,
      date: a.next_anniversary_date,
      eventType: "Anniversary",
      image: a.img_url ? { uri: a.img_url } : undefined,
    }));

    // Combine and optionally sort by date
    const combinedEvents = [...birthdays, ...anniversaries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    setEvents(combinedEvents);
  }, [employee]);

 const topEvents = events.slice(0, 3);

  const renderEventItem = ({ item }: { item: BirthdayItem }) => (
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
          <Text style={styles.date}>{item.date}</Text>
        </View>
        <Text style={styles.eventType}>{item.eventType}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 Upcoming Events</Text>

      {events.length === 0 ? (
        <Text style={styles.emptyText}>No upcoming events 🎈</Text>
      ) : (
        <>
          {topEvents.map((item) => (
            <View key={item.id}>
              {renderEventItem({ item })}
            </View>
          ))}

          {events.length > 3 && (
            <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.seeMoreBtn}>
              <Text style={styles.seeMoreText}>See More</Text>
            </TouchableOpacity>
          )}

          {/* Modal for all events */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>All Upcoming Events</Text>
                <FlatList
                  data={events}
                  keyExtractor={(item) => item.id}
                  renderItem={renderEventItem}
                />
                <Pressable onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                  <Text style={styles.closeText}>Close</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </>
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
  seeMoreBtn: {
    marginTop: 8,
    alignItems: "center",
    paddingVertical: 8,
  },
  seeMoreText: {
    color: "#1E3A8A",
    fontWeight: "600",
    fontSize: 14,
  },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    maxHeight: "80%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  closeBtn: {
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: "#1E3A8A",
    borderRadius: 8,
    alignItems: "center",
  },
  closeText: {
    color: "#fff",
    fontWeight: "600",
  },
});
