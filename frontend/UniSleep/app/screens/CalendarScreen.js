import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Dimensions
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import {
  ExpandableCalendar,
  CalendarProvider,
} from 'react-native-calendars';
import { FAB } from 'react-native-paper';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import API from '../API.mjs';
import AddActivityModal from '../component/AddActivityModal';
import ActivityDetailModal from '../component/ActivityDetailModal';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const ActivityItem = React.memo(({ item = {}, onActivityPress = () => {} }) => (
  <TouchableOpacity
    style={styles.activityItem}
    onPress={() => onActivityPress(item)}
  >
    <View style={styles.activityContent}>
      <Text style={styles.title}>{item.description === null ? 'Activity' : item.description}</Text>
      <View style={styles.timeContainer}>
        <Text style={styles.timeRange}>{item.time}</Text>
      </View>
      <View style={styles.categoryContainer}>
        <Text style={styles.categoryText}>{item.category}</Text>
      </View>
    </View>
  </TouchableOpacity>
));

const theme = {
  todayButtonTextColor: '#9900ee',
  selectedDayBackgroundColor: '#9900ee',
  selectedDayTextColor: '#ffffff',
  dotColor: '#9900ee',
  agendaTodayColor: '#9900ee',
  calendarBackground: '#ffffff',
};

const DateSection = ({ date = '' }) => (
  <View style={styles.dateContainer}>
    <Text style={styles.dayNumber}>{dayjs(date).format('D')}</Text>
    <Text style={styles.dayName}>{dayjs(date).format('ddd').toUpperCase()}</Text>
  </View>
);

const AgendaScreen = ({ refresh, setRefresh }) => {
  const [items, setItems] = useState({});
  const [markedDates, setMarkedDates] = useState({});
  const [currentMonth, setCurrentMonth] = useState(dayjs().format('YYYY-MM'));
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  
  // Add FlatList ref
  const flatListRef = React.useRef(null);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [error]);

  const processActivities = useCallback((activitiesData) => {
    const processedItems = {};
    const marks = {};

    activitiesData.forEach(activity => {
      const dateStr = dayjs(activity.start_time).format('YYYY-MM-DD');

      if (!processedItems[dateStr]) {
        processedItems[dateStr] = [];
        marks[dateStr] = { marked: true };
      }

      processedItems[dateStr].push({
        id: activity.id,
        category: activity.category,
        description: activity.description,
        time: `${dayjs(activity.start_time).format('HH:mm')}-${dayjs(activity.end_time).format('HH:mm')}`,
        startTime: dayjs(activity.start_time),
        endTime: dayjs(activity.end_time),
        height: Math.max(50, dayjs(activity.end_time).diff(dayjs(activity.start_time), 'minute') / 60 * 60),
        repetition: activity.repetition,
        series_id: activity.series_id ? activity.series_id : null
      });
    });

    Object.keys(processedItems).forEach(date => {
      processedItems[date].sort((a, b) => a.startTime.diff(b.startTime));
    });

    setMarkedDates(marks);
    // Scroll to top when marked dates change
    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }
    return processedItems;
  }, []);

  const loadMonthData = useCallback(async (month) => {
    try {
      setLoading(true);
      const startDate = dayjs(month).startOf('month').format('YYYY-MM-DD');
      const endDate = dayjs(month).endOf('month').format('YYYY-MM-DD');

      const activitiesData = await API.fetchMonthActivities(startDate, endDate);
      
      if (activitiesData.length === 0) {
        setItems({});
        setMarkedDates({});
        return;
      }

      const newItems = processActivities(activitiesData);
      setItems(newItems);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [processActivities]);

  //per routine
  useEffect(() => {
    loadMonthData(currentMonth);
  }, [currentMonth, refresh]);

  const handleMonthChange = useCallback((month) => {
    const newMonth = dayjs(month.dateString).format('YYYY-MM');
    setCurrentMonth(newMonth);
    loadMonthData(newMonth);
  }, [loadMonthData]);

  const handleDateChange = useCallback((date) => {
    setSelectedDate(date);
    // Scroll to top when date changes
    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, []);

  //per routine
  const refreshActivities = () => {
    setRefresh(prev => !prev); 
  };

  const renderNoActivityMessage = () => (
    <View style={styles.noActivityContainer}>
      <MaterialIcons name="event-busy" size={48} color="#ccc" />
      <Text style={styles.noActivityText}>No additional activities for this month</Text>
    </View>
  );

  const handleActivityPress = useCallback((activity) => {
    setSelectedActivity(activity);
    setIsDetailModalVisible(true);
  }, []);

  const handleEditActivity = useCallback(async (updatedActivity) => {
    try {
      await API.editActivity(updatedActivity);
      //per routine
      refreshActivities();
      setIsDetailModalVisible(false); // Chiudi il modal dei dettagli
      await loadMonthData(currentMonth); // Ricarica i dati
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [currentMonth, loadMonthData]);

  const handleDeleteActivity = useCallback(async (id) => {
    setIsDetailModalVisible(false);
    try {
      await API.deleteActivity(id);
      //per routine
      refreshActivities();
      
      await loadMonthData(currentMonth);
      
      const selectedDateStr = dayjs(selectedDate).format('YYYY-MM-DD');
      if (!items[selectedDateStr] || items[selectedDateStr].length === 0) {
        setMarkedDates(prev => {
          const newMarkedDates = { ...prev };
          delete newMarkedDates[selectedDateStr];
          return newMarkedDates;
        });
      }
    } catch (err) {
      setError(err.message);
    }
  }, [currentMonth, loadMonthData, selectedDate, items]);

  const getCurrentMonthItems = useCallback(() => {
    const hasActivities = Object.values(items).some(arr => arr.length > 0);
    if (!hasActivities) return [];

    const selectedDateObj = dayjs(selectedDate);
    const endOfMonth = selectedDateObj.endOf('month');

    return Object.entries(items)
      .filter(([date]) => {
        const currentDate = dayjs(date);
        return currentDate.isValid() &&
          currentDate.isSameOrAfter(selectedDateObj, 'day') &&
          currentDate.isSameOrBefore(endOfMonth, 'day');
      })
      .sort(([dateA], [dateB]) => dayjs(dateA).diff(dayjs(dateB)))
      .map(([date, activities]) => ({
        date,
        activities: activities.length > 0 ?
          activities :
          [{ id: 'empty', description: 'Nessuna attività', time: '', height: 50 }]
      }));
  }, [items, selectedDate]);

  useEffect(() => {
    loadMonthData(currentMonth);
  }, [currentMonth, loadMonthData]);

  const renderItem = useCallback(({ item }) => (
    <View style={styles.rowContainer}>
      <DateSection date={item.date} />
      <View style={styles.activitiesColumn}>
        {item.activities.map(activity => (
          <ActivityItem
            key={activity.id}
            item={activity}
            onActivityPress={handleActivityPress}
          />
        ))}
      </View>
    </View>
  ), [handleActivityPress]);

  return (
    <View style={styles.container}>
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <CalendarProvider
        date={selectedDate}
        theme={theme}
        onMonthChange={handleMonthChange}
        onDateChanged={handleDateChange}
        showTodayButton
        scrollEnabled={true}
      >
        <ExpandableCalendar
          closeOnDayPress={true}
          firstDay={1}
          markedDates={markedDates}
          theme={theme}
          pastScrollRange={20}
          futureScrollRange={30}
        />

        <FlatList
          ref={flatListRef}
          data={getCurrentMonthItems()}
          renderItem={renderItem}
          keyExtractor={(item) => item.date}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderNoActivityMessage}
        />
      </CalendarProvider>

      <ActivityDetailModal
        visible={isDetailModalVisible}
        activity={selectedActivity}
        onClose={() => setIsDetailModalVisible(false)}
        onEdit={handleEditActivity}
        onDelete={handleDeleteActivity}
      />

      <AddActivityModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSubmit={async (formData) => {
          try {
            await API.addActivity(formData);
            refreshActivities();
            setIsModalVisible(false);
            loadMonthData(currentMonth);
          } catch (err) {
            throw err;
          }
        }}
      />

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => setIsModalVisible(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  noActivityContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Dimensions.get('window').height * 0.1,
    padding: 20
  },
  noActivityText: {
    fontSize: 18,
    color: '#ccc',
    marginTop: 10,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  dateContainer: {
    width: 60,
    padding: 12,
    alignItems: 'center',
    marginRight: 10,
  },
  dayNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2d3436',
  },
  dayName: {
    fontSize: 12,
    color: '#636e72',
    marginTop: 4,
  },
  activitiesColumn: {
    flex: 1,
  },
  activityItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  timeContainer: {
    marginLeft: 1,
    marginBottom: 4,
    minWidth: 80,
  },
  timeRange: {
    fontSize: 13,
    color: '#2d3436',
    fontWeight: '500',
  },
  activityContent: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    color: '#2d3436',
    marginBottom: 2,
  },
  categoryContainer: {
    backgroundColor: '#f0f0f0',
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontSize: 12,
    color: '#636e72',
  },
  listContent: {
    paddingBottom: 80,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 10,
    margin: 10,
    borderRadius: 5,
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 1,
  },
  errorText: {
    color: '#dc3545',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 10,
    right: 7,
    bottom: 7,
    borderRadius: 50,
    backgroundColor: '#9900ee',
  },
});

export default AgendaScreen;