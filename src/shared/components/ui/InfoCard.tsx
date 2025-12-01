import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface InfoCardProps {
  emoji: string;
  title: string;
  message: string;
  backgroundColor?: string;
}

const InfoCard: React.FC<InfoCardProps> = ({
  emoji,
  title,
  message,
  backgroundColor = "#ffff",
}) => {
  return (
    <View style={[styles.card, { backgroundColor }]}>
      <Text style={styles.emoji}>{emoji}</Text>

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
};

export default InfoCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 10,
    marginVertical: 10,
    alignItems: "flex-start",
    width:350,
    height:150,
    backgroundColor:"#ffff",
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    color: "#475569",
  },
});
