import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import moment from "moment";
import styles from "../screencss/SleepScreen.styles";
import API from "../API.mjs";

const RoutineScreen = ({ route }) => {
  const [currentTime, setCurrentTime] = useState(moment().format("HH:mm"));
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const todayDate = moment().format("YYYY-MM-DD");
  

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const data = await API.getSuggestedActivityByDate(todayDate);
        const sortedActivities = data.sort((a, b) => a.start_time.localeCompare(b.start_time));
        setActivities(sortedActivities);
      } catch (error) {
        console.error("Error fetching activities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format("HH:mm"));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getCurrentTimePosition = () => {
    const sortedActivities = activities.sort((a, b) => a.start_time.localeCompare(b.start_time));
    const itemHeight = 98;
    
    for (let i = 0; i < sortedActivities.length; i++) {
      if (currentTime < moment(sortedActivities[i].start_time, "HH:mm:ss").format("HH:mm")) {
        return i * itemHeight;
      }
    }
    return sortedActivities.length * itemHeight;
  };

  const renderItem = ({ item }) => (
    <View style={[styles.item, item.category === "suggested" && styles.suggested]}>
      <Text style={styles.time}>
        {moment(item.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} - {moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
      </Text>
      <Text style={styles.name}>{item.category.replace("_", " ")}</Text>
    </View>
  );

  const handleScroll = (event) => {
    const contentOffsetY = event.nativeEvent.contentOffset.y;
    setScrollY(contentOffsetY); 
  };

  return (
    <View style={styles.container}>
      <Text style={styles.dateText}>Today, {moment(todayDate).format("DD MMMM YYYY")}</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <FlatList
            data={activities}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
          />
        </ScrollView>
      )}

      <View style={[styles.currentTimeLine, { top: getCurrentTimePosition() - scrollY }]}/>
    </View>
  );
};

export default RoutineScreen;
