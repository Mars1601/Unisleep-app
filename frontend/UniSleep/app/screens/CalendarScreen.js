import React, { useState, useEffect, useCallback } from 'react';
import { 
  Alert, 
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

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const ActivityItem = React.memo(({ item, onActivityPress }) => (
  <TouchableOpacity
    style={styles.activityItem}
    onPress={() => onActivityPress(item)}
  >
    <Text style={styles.title}>{item.name}</Text>
    <Text style={styles.time}>{item.time}</Text>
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

const DateSection = ({ date }) => (
  <View style={styles.dateContainer}>
    <Text style={styles.dayNumber}>{dayjs(date).format('D')}</Text>
    <Text style={styles.dayName}>{dayjs(date).format('ddd').toUpperCase()}</Text>
  </View>
);

const AgendaScreen = () => {
  const [items, setItems] = useState({});
  const [markedDates, setMarkedDates] = useState({});
  const [currentMonth, setCurrentMonth] = useState(dayjs().format('YYYY-MM'));
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
   // Aggiungi questo effetto per gestire la scomparsa automatica degli errori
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
        name: `${activity.category}: ${activity.description}`,
        time: `${dayjs(activity.start_time).format('HH:mm')} - ${dayjs(activity.end_time).format('HH:mm')}`,
        height: Math.max(50, dayjs(activity.end_time).diff(dayjs(activity.start_time), 'minute') / 60 * 60)
      });
    });

    setMarkedDates(prev => ({ ...prev, ...marks }));
    return processedItems;  
  }, []);

  const loadMonthData = useCallback(async (month) => {
    try {
      setLoading(true);
      const startDate = dayjs(month).startOf('month').format('YYYY-MM-DD');
      const endDate = dayjs(month).endOf('month').format('YYYY-MM-DD');
      
      const activitiesData = await API.fetchMonthActivities(startDate, endDate);
      const newItems = processActivities(activitiesData);
      
      setItems(newItems);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [processActivities]);

  const handleMonthChange = useCallback((month) => {
    const newMonth = dayjs(month.dateString).format('YYYY-MM');
    setCurrentMonth(newMonth);
    loadMonthData(newMonth);
  }, [loadMonthData]);

  const handleDateChange = useCallback((date) => {
    setSelectedDate(date);
  }, []);

  const renderNoActivityMessage = () => (
    <View style={styles.noActivityContainer}>
      <MaterialIcons name="event-busy" size={48} color="#ccc" />
      <Text style={styles.noActivityText}>No additional activities for this month</Text>
    </View>
  );

  const handleActivityPress = useCallback((activity) => {
    Alert.alert(
      'Gestione Attività',
      null,
      [
        { text: 'Elimina', onPress: () => deleteActivity(activity.id) },
        { text: 'Annulla', style: 'cancel' }
      ]
    );
  }, []);

  const deleteActivity = useCallback(async (id) => {
    try {
      await API.deleteActivity(id);
      loadMonthData(currentMonth);
    } catch (err) {
      setError(err.message);
    }
  }, [currentMonth, loadMonthData]);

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
          [{ id: 'empty', name: 'Nessuna attività', time: '', height: 50 }]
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
          data={getCurrentMonthItems()}
          renderItem={renderItem}
          keyExtractor={(item) => item.date}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderNoActivityMessage}
        />
      </CalendarProvider>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => console.log('Nuova attività')}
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
    padding:20
  },
  noActivityText: {
    fontSize: 18,
    color: '#ccc',
    marginTop: 1,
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
    marginRight: 1,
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
    height: 150,
    borderRadius: 10,
    padding: 16,
    marginTop: 3,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  time: {
    fontSize: 14,
    color: '#6c757d',
  },
});


export default AgendaScreen;