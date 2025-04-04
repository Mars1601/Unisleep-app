import React, { act, useEffect, useState,useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import moment from "moment";
import styles from "../screencss/SleepScreen.styles";
import API from "../API.mjs";
import ActivityDetailModal from "../component/ActivityDetailModal";
import Status from "../component/Status";
import dayjs from "dayjs";
import { scheduleNotification } from "../component/NotificationModel";

const RoutineScreen = ({ refresh, setRefresh, navigation }) => {
  const [currentTime, setCurrentTime] = useState(moment().format("HH:mm"));
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const [showMessage, setShowMessage] = useState(false);
  const [error, setError] = useState(null);
  const todayDate = moment().format("YYYY-MM-DD");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [messageType, setMessageType] = useState("");
  const [dropdownVisibility, setDropdownVisibility] = useState({});

  const suggestedCategories = ['sleeping_time', 'power_nap', 'recovery_sleep', 'relaxing_drink', 'energy_drink', 'coffee'];

  

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const suggested_activities = await API.getSuggestedActivityByDate(todayDate);
        const yesterdayActivities = await API.getSuggestedActivityByDate(moment().subtract(1, 'day').format("YYYY-MM-DD"));
        const sleepingActivities = yesterdayActivities.filter(activity => activity.category === "sleeping_time");
        const wake_up_activity = sleepingActivities.length > 0
          ? { ...sleepingActivities[0],
              category: "wake_up_time",
              isWakeup: true
            } : null;
        const activities = await API.getActivityByDate(todayDate);
        const data = [...suggested_activities, ...activities];
        const sortedActivities = data.sort((a, b) => a.start_time.localeCompare(b.start_time));
        const finalActivities = wake_up_activity ? [wake_up_activity, ...sortedActivities] : sortedActivities;
        setActivities(finalActivities);
        /* Notification Functionalities not used
        sortedActivities.forEach((activity) => {
          if(activity.category === "power_nap"){
            const startTime = moment(activity.start_time, "YYYY-MM-DDTHH:mm:ss").toDate();
            const notificationTime = new Date(startTime.getTime() - 10 * 60 * 1000);
            console.log(notificationTime)
            if (moment().isBefore(notificationTime)){
              scheduleNotification(
                "Il tuo Power Nap inizierà fra 10 minuti!",
                "Prepara un ambiente tranquillo per il tuo riposo.",
                notificationTime
              );              
            }
          }
        })
        */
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

  /*
  const handleEditActivity = (activity) => {
    const selectedDate = dayjs(activity.date).startOf('day');
    const startDateTime = dayjs(activity.start_time);
        const endDateTime = dayjs(activity.end_time);
    if (!suggestedCategories.includes(activity.category) && moment(activity.end_time, "YYYY-MM-DDTHH:mm:ss").isAfter(moment())) {
      const formattedActivity = {
        id: activity.id,
        category: activity.category,
        description: activity.description,
        date: selectedDate.format('YYYY-MM-DD'),
        start_time: `${selectedDate.format('YYYY-MM-DD')}T${startDateTime.format('HH:mm:ss')}`,
        end_time: `${selectedDate.format('YYYY-MM-DD')}T${endDateTime.format('HH:mm:ss')}`,
        repetition: activity.repetition,
      };
      console.log(formattedActivity);
      setSelectedActivity(formattedActivity);
      setIsDetailModalVisible(true);
    }
  };*/

    const handleActivityPress = useCallback((activity) => {
      const formattedActivity={
              id: activity.id,
              category: activity.category,
              description: activity.description,
              time: `${dayjs(activity.start_time).format('HH:mm')}-${dayjs(activity.end_time).format('HH:mm')}`,
              startTime: dayjs(activity.start_time),
              endTime: dayjs(activity.end_time),
              height: Math.max(50, dayjs(activity.end_time).diff(dayjs(activity.start_time), 'minute') / 60 * 60),
              repetition: 'never',
              series_id: activity.series_id ? activity.series_id : null
            }
      setSelectedActivity(formattedActivity);
      setIsDetailModalVisible(true);
    }, []);

  const handleUpdateActivity = async (updatedActivity) => {
    const isSuggested = suggestedCategories.includes(updatedActivity.category);
    try {
      if (isSuggested) {
        await API.editSuggestedActivity(updatedActivity);
      } else {
        await API.editActivity(updatedActivity);
      }
      setShowMessage(true);
      setMessageType("editated");
      setRefresh(prev => !prev);
      setIsDetailModalVisible(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };
  
  const handleDeleteActivity = async (id) => {
    const activity = activities.find((activity) => activity.id === id);
    const isSuggested = suggestedCategories.includes(activity.category);
    try {
      if (isSuggested) {
        await API.deleteSuggestedActivity(id);
      } else {
        await API.deleteActivity(id);
      }
      setShowMessage(true);
      setMessageType("delete");
      setIsDetailModalVisible(false);
      setRefresh(prev => !prev);
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleDropdown = (activityId) => {
    setDropdownVisibility(prev => ({
      ...prev,
      [activityId]: !prev[activityId]
    }));
  };

  const handleStatusUpdate = async (activityId, statusData) => {
    try {
      const mappedStatus = {
        completed: "Yes",
        not_done: "No",
        partial: "Partially"
      };
  
      const payload = {
        answer: mappedStatus[statusData.status],
        ...(statusData.actual_start_time && { effective_start_time: statusData.actual_start_time }),
        ...(statusData.actual_end_time && { effective_end_time: statusData.actual_end_time })
      };
  
      await API.checkSuggestedActivity(activityId, payload);
      setRefresh(prev => !prev);
    } catch (error) {
      console.error("Errore nel salvataggio:", error);
      throw error;
    }
  };
  
  // Gestisci la scomparsa del messaggio dopo 3 secondi
  useEffect(() => {
    if (showMessage) {
      const timer = setTimeout(() => {
        setShowMessage(false);
      }, 1000); // Nasconde il messaggio dopo 3 secondi

      // Pulisci il timer se il componente viene smontato
      return () => clearTimeout(timer);
    }
  }, [showMessage]);

  const getCurrentTimePosition = () => {
    const itemHeight = 85; 
    const padding = 16;

    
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
      //attività corrente è indice 1(la seconda), quindi 1*h + 1*padding(tra 1° e 2° attività) 
      return (currentActivityIndex + 0.5) * itemHeight + padding * (currentActivityIndex); 
    }
    //put the line before the next activity 
    if (nextActivityIndex !== -1) {
      return (lastPassedActivityIndex+1) * itemHeight + padding * (lastPassedActivityIndex+0.5);
    }
  
    // put the line after the last passed activity
    if (lastPassedActivityIndex !== -1) {
      //attvità ultima passata è 2, indici partono da 0 quindi +1 
      return (lastPassedActivityIndex+1) * itemHeight + padding * (lastPassedActivityIndex+0.5); 
    }
  
    return 0;
  };
  

  const renderItem = ({ item }) => {
    const itemStartTime = moment(item.start_time, "YYYY-MM-DDTHH:mm:ss");
    const itemEndTime = moment(item.end_time, "YYYY-MM-DDTHH:mm:ss");
    const dataEndTime = moment(item.end_time, "YYYY-MM-DD").format("YYYY-MM-DD");
    const isCurrent = currentTime >= moment(item.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm") &&
                    currentTime < moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm");
    const isPast = currentTime >= itemEndTime.format("HH:mm") && todayDate === dataEndTime;
    const isSuggested = suggestedCategories.includes(item.category);
    const isEditable = moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").isAfter(moment());
    const isSuggestedActivity = suggestedCategories.includes(item.category);
    const isFinished = moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").isBefore(moment()) && todayDate === dataEndTime;
    const showDropdown = dropdownVisibility[item.id] && isSuggestedActivity && isFinished;
  
    return (
      <View>
     {isCurrent && <View style={styles.currentTimeLine} />}
    <View style={[styles.item, isSuggested ? styles.suggested : null, isPast ? styles.pastActivity : null]}>
      {/* Parte sinistra con orario e dettagli attività */}
      <TouchableOpacity 
        onPress={() => handleActivityPress(item)} 
        disabled={!isEditable}
        style={styles.leftSection}
      >
        <View>
          <Text style={styles.time}>
          {!item.isWakeup ? moment(item.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm") : ""} {!item.isWakeup ? "- " : ""}{moment(item.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
          </Text>
          <Text style={styles.name}>
                    {item.isWakeup ? (
            " Wake-up Time"
          ) : item.category === "sleeping_time" ? (
            "🛌 Sleeping Time"
          ) : item.category === "power_nap" ? (
            "💤 Power Nap")
            : item.category === "recovery_sleep" ? (
            "💤 Recovery Sleep")
            : item.category === "relaxing_drink" ? (
            "🍵 Relaxing Drink") 
            : item.category === "energy_drink" ? (
            "⚡ Energy Drink")
            : item.category === "coffee" ? (  
            "☕ Coffee")
            : item.category === "study" ? (
            "📚 Study")
            : item.category === "sport" ? (
            "🏋️‍♂️ Sport")
            : item.category === "meal" ? (
            "🍽️ Meal")
            : item.category === "lecture" ? (
            "📖 Lecture")
            : item.category === "leisure" ? (
            "🎮 Leisure")
            : item.category === "other" ? (
            "📝 Other")
          : null}
              {item.description && !item.isWakeup && (
                <Text style={styles.description}>: {item.description}</Text>
              )}
            </Text>  
        </View>
      </TouchableOpacity>

      {/* Parte destra - Mostra SOLO il componente Status quando necessario */}
      <View style={styles.rightSection}>
        {isSuggestedActivity && isFinished && (
          <>
            <Status 
              activityId={item.id}
              userId={item.user_id}
              onStatusUpdate={(id, statusData) => handleStatusUpdate(id, statusData)}
              initialStatus={
                item.check === 'Yes' ? 'completed' :
                item.check === 'No' ? 'not_done' :
                item.check === 'Partially' ? 'partial' :
                ''
              }
            />
            {item.check === 'Partially' && item.effective_start_time && item.effective_end_time && (
              <Text style={{ fontSize: 12, color: '#555', marginTop: 4 }}>
                Effective time: {moment(item.effective_start_time).format("HH:mm")} - {moment(item.effective_end_time).format("HH:mm")}
              </Text>
            )}
          </>
        )}
      </View>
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
      {showMessage && (
                    <View style={styles.messageContainer}>
                        <Text style={styles.messageText}>
                            {messageType === "delete" ? "Activity Deleted!"  : "Activity Edited!"}
                        </Text>
                    </View>
                )}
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
      
      <ActivityDetailModal
        visible={isDetailModalVisible}
        activity={selectedActivity}
        onClose={() => setIsDetailModalVisible(false)}
        onEdit={handleUpdateActivity}
        onDelete={handleDeleteActivity}
        isSuggested={suggestedCategories.includes(selectedActivity?.category)}
        isSleepingTime={selectedActivity?.category === "sleeping_time"}
      />
      <View style={[styles.currentTimeLine, { top: getCurrentTimePosition() - scrollY}]}/>
    </View>
  );
};

export default RoutineScreen;
