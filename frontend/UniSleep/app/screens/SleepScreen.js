import React, { act, useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import moment from "moment";
import styles from "../screencss/SleepScreen.styles";
import API from "../API.mjs";

const RoutineScreen = () => {
  const [currentTime, setCurrentTime] = useState(moment().format("HH:mm"));
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const todayDate = moment().format("YYYY-MM-DD");
  

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const suggested_activities = await API.getSuggestedActivityByDate(todayDate);
        const activities = await API.getActivityByDate(todayDate);
        const data = [...suggested_activities, ...activities];
        const sortedActivities = data.sort((a, b) => a.start_time.localeCompare(b.start_time));
        setActivities(sortedActivities);
      } catch (error) {
        console.error("Error fetching activities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [activities]);


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format("HH:mm"));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getCurrentTimePosition = () => {
    const itemHeight = 98;
    
    for (let i = 0; i < activities.length; i++) {
      if (currentTime < moment(activities[i].start_time, "HH:mm:ss").format("HH:mm")) {
        return i * itemHeight;
      }
    }
    return activities.length * itemHeight;
  };

  const renderItem = ({ item }) => {
    const suggestedCategories = ['sleeping_time', 'power_nap', 'relaxing_drink', 'energy_drink', 'coffee'];
    const isSuggested = suggestedCategories.includes(item.category);
  
    return (
      <View style={[styles.item, isSuggested ? styles.suggested : null]}>
        <Text style={styles.time}>
          {moment(item.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} - {moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
        </Text>
        <Text style={styles.name}>{item.category.replace("_", " ").replace(/^./, (char) => char.toUpperCase())}{item.description && (
            <Text style={styles.description}>: {item.description}</Text>
          )}</Text>
          
      </View>
    );
  };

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
          onScroll =  {handleScroll}
          scrollEventThrottle={16}
          >
          <FlatList
            data={activities}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            scrollEnabled={false}
            nestedScrollEnabled={true} 
          />
        </ScrollView>

      )}

      <View style={[styles.currentTimeLine, { top: getCurrentTimePosition() - scrollY }]}/>
    </View>
  );
};

export default RoutineScreen;
