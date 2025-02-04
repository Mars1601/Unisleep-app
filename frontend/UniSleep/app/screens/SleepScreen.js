import React, { act, useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import moment from "moment";
import styles from "../screencss/SleepScreen.styles";
import API from "../API.mjs";

const RoutineScreen = ({ refresh, setRefresh }) => {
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
  }, [refresh]);


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment().format("HH:mm"));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getCurrentTimePosition = () => {
    const itemHeight = 85; 
    const padding = 20;

    
    if (activities.length === 0) return 0;
  
    let lastPassedActivityIndex = -1;
    let nextActivityIndex = -1;
    let currentActivityIndex = -1;
    
    for (let i = 0; i < activities.length; i++) {
      const activityStartTime = moment(activities[i].start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm");
      const activityEndTime = moment(activities[i].end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm");
      const date=moment(activities[i].end_time, "YYYY-MM-DD").format("YYYY-MM-DD");
  
      if (currentTime >= activityStartTime && currentTime < activityEndTime && date === todayDate) {
        currentActivityIndex = i;
      }

      if (currentTime >= activityEndTime && date === todayDate) {
        lastPassedActivityIndex = i;
      } 
  
      else if (currentTime < activityStartTime && date === todayDate) {
        nextActivityIndex = i; 
      }
    }
    // put the line at the same height of the current item
    if (currentActivityIndex !== -1) {
      console.log("aaaa", currentActivityIndex);
      //attività corrente è indice 1(la seconda), quindi 1*h + 1*padding(tra 1° e 2° attività) 
      return (currentActivityIndex) * itemHeight + padding * (currentActivityIndex+1); 
    }
    //put the line before the next activity 
    if (nextActivityIndex !== -1) {
      console.log(lastPassedActivityIndex);
      return ("bbb", lastPassedActivityIndex+1) * itemHeight + padding * (lastPassedActivityIndex);
    }
  
    // put the line after the last passed activity
    if (lastPassedActivityIndex !== -1) {
      console.log(lastPassedActivityIndex);
      //attvità ultima passata è 2, indici partono da 0 quindi +1 
      return (lastPassedActivityIndex+1) * itemHeight + padding * (lastPassedActivityIndex-0.5); 
    }
  
    return 0;
  };
  

  const renderItem = ({ item }) => {
    const itemStartTime = moment(item.start_time, "YYYY-MM-DDTHH:mm:ss");
    const itemEndTime = moment(item.end_time, "YYYY-MM-DDTHH:mm:ss");
    const isCurrent = currentTime >= moment(item.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm") &&
                    currentTime < moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm");
    const isPast = currentTime >= itemEndTime.format("HH:mm");
    const suggestedCategories = ['sleeping_time', 'power_nap', 'relaxing_drink', 'energy_drink', 'coffee'];
    const isSuggested = suggestedCategories.includes(item.category);
  
    return (
      <View>
      {isCurrent && <View style={styles.currentTimeLine} />}
      <View style={[styles.item, isSuggested ? styles.suggested : null, isPast ? styles.pastActivity : null]}>
        <Text style={styles.time}>
          {moment(item.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} - {moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
        </Text>
        <Text style={styles.name}>{item.category.replace("_", " ").replace(/^./, (char) => char.toUpperCase())}{item.description && (
            <Text style={styles.description}>: {item.description}</Text>
          )}</Text>
          
      </View>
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

      <View style={[styles.currentTimeLine, { top: getCurrentTimePosition() - scrollY}]}/>
    </View>
  );
};

export default RoutineScreen;
