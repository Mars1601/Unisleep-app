import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ScrollView } from "react-native";
import moment from "moment";
import styles from "../screencss/SleepScreen.styles";

const activities = [
  { id: "1", name: "lezione", start: "11.00", end: "13.00", type: "user" },
  { id: "2", name: "sveglia", start: "08.00", end: "08.00", type: "suggested" },
  { id: "3", name: "esercizi di rilassamento", start: "22:00", end: "22:15", type: "user" },
  { id: "4", name: "caffe", start: "14.30", end: "14.45", type: "suggested" },
  { id: "5", name: "lezione", start: "15.00", end: "16.00", type: "user" },
  { id: "6", name: "uscita", start: "16.30",end: "17.30", type: "user" },
  { id: "7", name: "studio", start: "22:30", end: "23:15", type: "user" },
  { id: "8", name: "pale", start: "17.30", end: "18.45", type: "user" },
];

const RoutineScreen = () => {
  const [currentTime, setCurrentTime] = useState(moment().format("HH:mm"));
  const [scrollY, setScrollY] = useState(0); // scroll position for line current time
  const todayDate = moment().format("DD MMMM YYYY");

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format("HH:mm"));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getCurrentTimePosition = () => {
    const sortedActivities = activities.sort((a, b) => a.start.localeCompare(b.start));
    const itemHeight = 98;
    
    for (let i = 0; i < sortedActivities.length; i++) {
      if (currentTime < sortedActivities[i].start) {
        return i * itemHeight;
      }
    }
    return sortedActivities.length * itemHeight;
  };

  const renderItem = ({ item }) => (
    <View style={[styles.item, item.type === "suggested" && styles.suggested]}>
      <Text style={styles.time}>{item.start} - {item.end}</Text>
      <Text style={styles.name}>{item.name}</Text>
    </View>
  );

  const handleScroll = (event) => {
    const contentOffsetY = event.nativeEvent.contentOffset.y;
    setScrollY(contentOffsetY); 
  };

  return (

    <View style={styles.container}>
      <Text style={styles.dateText}>Today, {todayDate}</Text>
      <ScrollView
    style={{ flex: 1 }}
    onScroll={handleScroll}
    scrollEventThrottle={16} 
  >
      <FlatList
        data={activities.sort((a, b) => a.start.localeCompare(b.start))}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
      </ScrollView>
      <View style={[styles.currentTimeLine, { top: getCurrentTimePosition() - scrollY}]}/>
    </View>
  );
};

export default RoutineScreen;
