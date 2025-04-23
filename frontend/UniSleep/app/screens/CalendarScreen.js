import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Animated,
  PanResponder
} from 'react-native';
import {Ionicons } from '@expo/vector-icons';
import {FAB } from 'react-native-paper';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import API from '../API.mjs';
import AddActivityModal from '../component/AddActivityModal';
import ActivityDetailModal from '../component/ActivityDetailModal';
import YearPicker from '../component/YearPicker'; // Import our new YearPicker component

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CalendarScreen = ({ refresh, setRefresh }) => {
  // State for calendar views
  const [viewMode, setViewMode] = useState('week'); // 'year', 'week'
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [selectedYear, setSelectedYear] = useState(dayjs().format('YYYY'));
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format('MM'));
  
  // State for data
  const [activities, setActivities] = useState({});
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for modals
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState(false);
  const [isActivityDeleted, setIsActivityDeleted] = useState(false);
  // Refs for animations & swipe
  const scrollX = useRef(new Animated.Value(0)).current;
  const weekViewRef = useRef();
  const yearPickerRef = useRef();
  const yearScrollRef = useRef();
  const currentMonthRef = useRef(null);
  
  // Performance optimization - prevent unnecessary renders
  const [isTransitioning, setIsTransitioning] = useState(false);

  // State for message display
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");



  // Process activities data
  const processActivities = (activitiesData) => {
    const processedItems = {};
    const marks = {};

    activitiesData.forEach(activity => {
      const dateStr = dayjs(activity.date || activity.start_time).format('YYYY-MM-DD');
      
      if (!processedItems[dateStr]) {
        processedItems[dateStr] = [];
        marks[dateStr] = { marked: true };
      }
      
      processedItems[dateStr].push({
        id: activity.id,
        category: activity.category,
        description: activity.description || activity.category,
        time: `${dayjs(activity.start_time).format('HH:mm')} - ${dayjs(activity.end_time).format('HH:mm')}`,
        startTime: dayjs(activity.start_time),
        endTime: dayjs(activity.end_time),
        repetition: activity.repetition || 'never',
        series_id: activity.series_id
      });
    });

    // Sort activities by start time
    Object.keys(processedItems).forEach(date => {
      processedItems[date].sort((a, b) => a.startTime.diff(b.startTime));
    });

    setMarkedDates(marks);
    return processedItems;
  };

  // Load activities for the year
  const loadYearActivities = async (year) => {
    try {
      setLoading(true);
      const startDate = `${year}-01-01`;
      const endDate = `${year}-12-31`;
      
      const activitiesData = await API.fetchMonthActivities(startDate, endDate);
      const processedData = processActivities(activitiesData);
      
      setActivities(processedData);
    } catch (err) {
      setError(`Error loading activities: ${err.message}`);
    } finally {
      setLoading(false);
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

  // Component initialization effect
  useEffect(() => {
    // When component mounts, set the initial year and month to the current date
    const now = dayjs();
    setSelectedYear(now.format('YYYY'));
    setSelectedMonth(now.format('MM'));
    
    // Also make sure to set the selected date to today
    setSelectedDate(now.format('YYYY-MM-DD'));
    
    // Load initial data
    loadYearActivities(now.format('YYYY'));
  }, []);
  
  // Load data when selected year changes or on refresh, but debounce it
  useEffect(() => {
    const timer = setTimeout(() => {
      loadYearActivities(selectedYear);
    }, 50); // Debounce for 300ms to prevent excessive API calls
    
    return () => clearTimeout(timer);
  }, [selectedYear, refresh]);

  // Pan responder for week view swipe
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Require a more deliberate gesture to trigger
        return Math.abs(gestureState.dx) > 30;
      },
      onPanResponderMove: (evt, gestureState) => {
        // Optional: You could add visual feedback here
      },
      onPanResponderRelease: (evt, gestureState) => {
        // Determine direction based on gesture delta x
        if (gestureState.dx < -100) { // Swipe LEFT = forward in time
          const newDate = dayjs(selectedDate).add(1, 'day').format('YYYY-MM-DD');
          setSelectedDate(newDate);
        } else if (gestureState.dx > 100) { // Swipe RIGHT = back in time
          const newDate = dayjs(selectedDate).subtract(1, 'day').format('YYYY-MM-DD');
          setSelectedDate(newDate);
        }
      },
    })
  ).current;

  // Handle smooth transition between year/month and week views
  const animatedOpacity = useRef(new Animated.Value(1)).current;
  const animatedTranslate = useRef(new Animated.Value(0)).current;
  
  //effetc to hadel error toast
  useEffect(() => {
    if (error) {
      setTimeout(() => {
        setError(null);
      }, 3000); // Show error for 3 seconds
    }
  })

  // Effect to scroll to the currently selected month
  useEffect(() => {
    if (viewMode === 'year' && currentMonthRef.current && yearScrollRef.current) {
      const timer = setTimeout(() => {
        try {
          currentMonthRef.current.measure((x, y, width, height, pageX, pageY) => {
            yearScrollRef.current.scrollTo({
              y: pageY - 100, // Subtract to show a bit of context
              animated: true
            });
          });
        } catch (error) {
          console.log('Error measuring month position', error);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [viewMode, selectedMonth]);

  // Add a global effect to handle scrolling the week view to the selected date
  useEffect(() => {
    if (viewMode === 'week' && weekViewRef.current) {
      // Wait for render to complete
      const timer = setTimeout(() => {
        // Scroll to the middle day (index 7 in our 15 days array)
        weekViewRef.current.scrollTo({
          x: 7 * (SCREEN_WIDTH / 7),
          animated: false
        });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [selectedDate, viewMode]);

  // Calendar navigation handlers
  const goToToday = () => {
    const today = dayjs().format('YYYY-MM-DD');
    setSelectedDate(today);
    setSelectedYear(dayjs().format('YYYY'));
    setSelectedMonth(dayjs().format('MM'));
    
    // Always go to week view when Today is pressed
    setViewMode('week');
  };

  const handleDateSelection = (date) => {
    setSelectedDate(date);
    setSelectedMonth(dayjs(date).format('MM'));
    
    // Set transition flag to optimize performance
    setIsTransitioning(true);
    setViewMode('week');
    
    // Clear transition flag after animation completes
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };
  
  const handleBackToYear = () => {
    // Set transition flag to optimize performance
    setIsTransitioning(true);
    
    // Make sure the year view shows the month of the selected date
    setSelectedYear(dayjs(selectedDate).format('YYYY'));
    setSelectedMonth(dayjs(selectedDate).format('MM'));
    
    // Switch to year view
    setViewMode('year');
    
    // Clear transition flag after animation completes
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };

  // Handle activity actions
  const handleAddActivity = async (activityData) => {
    try {
      await API.addActivity(activityData);
      setShowMessage(true);
      setMessage('Activity added!');
      await loadYearActivities(selectedYear);
      setIsAddModalVisible(false);
    } catch (err) {
      throw err;
    }
  };

  const handleEditActivity = async (updatedActivity) => {
    try {
      await API.editActivity(updatedActivity);
      setShowMessage(true);
      setMessage('Activity updated!');
      await loadYearActivities(selectedYear);
      setIsDetailModalVisible(false);
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteActivity = async (id, deleteOption = null) => {
    try {
      setDeletingActivity(true);
      
      if (deleteOption) {
        // Handle deletion of repeated activities
        const fromDate = selectedActivity ? dayjs(selectedActivity.startTime).format('YYYY-MM-DD') : null;
        console.log('Deleting repeated activities from:', fromDate);
        await API.deleteRepeatedActivities(id, deleteOption, fromDate);
        setShowMessage(true);
        setMessage('Repeated activities deleted!');
      } else {
        // Handle deletion of single activities
        await API.deleteActivity(id);
        setShowMessage(true);
        setMessage('Activity deleted!');
      }
      
      // Close modals and refresh
      setIsDetailModalVisible(false);
      setIsActivityDeleted(true);
      
      // Success message
      
      // Refresh activities
      setRefresh(true);
    } catch (error) {
      console.error('Error deleting activity:', error);
    } finally {
      setDeletingActivity(false);
    }
  };

  const handleActivityPress = (activity) => {
    setSelectedActivity(activity);
    setIsDetailModalVisible(true);
  };

  // Handle year change from our new YearPicker
  const handleYearChange = (year) => {
    if (!isTransitioning) {
      setIsTransitioning(true);
      setSelectedYear(year);
      
      // Clear transition flag after animation completes
      setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }
  };

  // Calendar UI Components
  
  // Year view header (year picker + Today button) - MODIFIED to use our new YearPicker
  const renderYearHeader = () => (
    <View style={styles.yearHeader}>
      {/* Replace the old year picker with our new component */}
      <YearPicker
        selectedYear={selectedYear}
        onYearChange={handleYearChange}
        minYear={2000}
        maxYear={parseInt(dayjs().format('YYYY')) + 10}
      />
      
      <TouchableOpacity 
        style={styles.todayButton} 
        onPress={goToToday}
        disabled={isTransitioning}
      >
        <Text style={styles.todayButtonText}>Today</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMonth = (monthNumber) => {
    const month = parseInt(monthNumber);
    const monthName = dayjs(`${selectedYear}-${String(month).padStart(2, '0')}-01`).format('MMMM');
    const daysInMonth = dayjs(`${selectedYear}-${String(month).padStart(2, '0')}-01`).daysInMonth();
    
    // Get first day of month (0 = Sunday, 1 = Monday, etc.)
    const firstDayOfMonth = dayjs(`${selectedYear}-${String(month).padStart(2, '0')}-01`).day();
    // Adjust to make Monday index 0
    const firstDayIndex = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    
    // Generate days
    const days = [];
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: '', isEmpty: true });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = `${selectedYear}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isToday = date === dayjs().format('YYYY-MM-DD');
      const isSelected = date === selectedDate;
      const hasActivity = markedDates[date];
      
      days.push({
        day: i,
        date,
        isToday,
        isSelected,
        hasActivity
      });
    }
    
    
    return (
      <View style={[
        styles.monthContainer,
      ]} key={month}>
        <View style={styles.monthHeaderContainer}>
          <Text style={[
            styles.monthName,
          ]}>{monthName}</Text>
          {loading && (
            <ActivityIndicator size="small" color="#1282A2" style={styles.monthLoadingIndicator} />
          )}
        </View>
        <View style={styles.daysOfWeekRow}>
          <Text style={styles.dayOfWeekLabel}>Mon</Text>
          <Text style={styles.dayOfWeekLabel}>Tue</Text>
          <Text style={styles.dayOfWeekLabel}>Wed</Text>
          <Text style={styles.dayOfWeekLabel}>Thu</Text>
          <Text style={styles.dayOfWeekLabel}>Fri</Text>
          <Text style={styles.dayOfWeekLabel}>Sat</Text>
          <Text style={styles.dayOfWeekLabel}>Sun</Text>
        </View>
        <View style={styles.daysGrid}>
          {days.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                day.isEmpty && styles.emptyDayCell,
                day.isToday && styles.todayCell,
                day.isSelected && styles.selectedDayCell
              ]}
              onPress={() => day.date && handleDateSelection(day.date)}
              disabled={day.isEmpty}
            >
              <Text style={[
                styles.dayText,
                day.isToday && styles.todayText,
                day.isSelected && styles.selectedDayText
              ]}>
                {day.day}
              </Text>
              {day.hasActivity && (
                <View style={[
                  styles.activityDot,
                  day.isToday && styles.todayDot,
                  day.isSelected && styles.selectedDayDot
                ]} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  // Render year view (all months)
  const renderYearView = () => {
    const months = [];
    for (let i = 1; i <= 12; i++) {
      months.push(String(i).padStart(2, '0'));
    }
    
    return (
      <View style={styles.yearView}>
        {renderYearHeader()}
        
        <ScrollView 
          ref={yearScrollRef}
          contentContainerStyle={styles.monthsScrollContent}
        >
          {months.map(month => {
            const isCurrentMonth = month === selectedMonth;
            return (
              <View 
                key={month} 
                ref={isCurrentMonth ? currentMonthRef : null}
              >
                {renderMonth(month)}
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  // Week view header
  const renderWeekHeader = () => {
    const currentDayFormat = dayjs(selectedDate).format('MMMM YYYY');
    
    return (
      <View style={styles.weekViewHeader}>
        <TouchableOpacity onPress={handleBackToYear} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#0D6a93" />
        </TouchableOpacity>
        
        <Text style={styles.currentMonthText}>{currentDayFormat}</Text>
        
        <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
          <Text style={styles.todayButtonText}>Today</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Week view days row
  const renderWeekDays = () => {
    // Get the current date
    const today = dayjs().format('YYYY-MM-DD');
    
    // Calculate start date (for 22 days view centered on selected date)
    const startDay = dayjs(selectedDate).subtract(7, 'day');
    
    // Generate 22 days: 7 before selected, selected, and 14 after
    const daysArray = [];
    for (let i = 0; i < 22; i++) {
      const currentDay = startDay.add(i, 'day');
      const dayDate = currentDay.format('YYYY-MM-DD');
      const isSelected = dayDate === selectedDate;
      const isToday = dayDate === today;
      const hasActivity = markedDates[dayDate];
      
      daysArray.push({
        date: dayDate,
        dayName: currentDay.format('ddd').toUpperCase(),
        dayNumber: currentDay.date(),
        isSelected,
        isToday, 
        hasActivity
      });
    }
    
    // Custom handler for manual date selection
    const handleDayPress = (date) => {
      setSelectedDate(date);
    };
    
    return (
      <View style={styles.weekDaysContainer}>
        <ScrollView
          ref={weekViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToAlignment="center"
          contentContainerStyle={styles.weekDaysScroll}
          onScrollEndDrag={(e) => {
            // Get the current scroll position
            const x = e.nativeEvent.contentOffset.x;
            // Calculate which day is centered
            const dayIndex = Math.round(x / (SCREEN_WIDTH / 7));
            // If we moved to a new day, update selected date
            if (dayIndex >= 0 && dayIndex < daysArray.length && dayIndex !== 7) {
              setSelectedDate(daysArray[dayIndex].date);
            }
          }}
        >
          {daysArray.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.weekDayCell,
                day.isSelected && styles.selectedWeekDay,
                day.isToday && styles.todayWeekDay
              ]}
              onPress={() => handleDayPress(day.date)}
            >
              <Text style={[
                styles.weekDayName,
                day.isSelected && styles.selectedWeekDayText
              ]}>
                {day.dayName}
              </Text>
              <View style={[
                styles.weekDayNumber,
                day.isSelected && styles.selectedWeekDayNumber,
                day.isToday && styles.todayWeekDayNumber
              ]}>
                <Text style={[
                  styles.weekDayNumberText,
                  day.isSelected && styles.selectedWeekDayNumberText,
                  day.isToday && styles.todayWeekDayNumberText,
                  day.isSelected && day.isToday && styles.selectedWeekDayNumberText
                ]}>
                  {day.dayNumber}
                </Text>
              </View>
              {day.hasActivity && (
                <View style={[
                  styles.weekDayDot,
                  day.isSelected && styles.selectedWeekDayDot
                ]} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  // Activities list for selected day in week view
  const renderDayActivities = () => {
    const selectedDateActivities = activities[selectedDate] || [];
    
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1282A2" />
        </View>
      );
    }
    
    const selectedDay = dayjs(selectedDate);
    
    return (
      <View 
        style={styles.activitiesContainer}
        {...panResponder.panHandlers}
      >
        <View style={styles.selectedDayInfo}>
          <Text style={styles.selectedDayNumber}>{selectedDay.date()}</Text>
          <Text style={styles.selectedDayName}>{selectedDay.format('ddd').toUpperCase()}</Text>
        </View>
        
        {selectedDateActivities.length === 0 ? (
          <View style={styles.emptyActivitiesContainer}>
            <Text style={styles.emptyActivitiesText}>No activities for this day</Text>
          </View>
        ) : (
          <FlatList
            data={selectedDateActivities}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.activityCard}
                onPress={() => handleActivityPress(item)}
              >
                <Text style={styles.activityTime}>{item.time}</Text>
                <View style={styles.categoryDescriptionBox}>
                <Text style={styles.categoryText}>{ item.category === "study" ? (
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
                                "📝 Other"): null
                  
                  }:</Text>
                <Text style={styles.activityTitle}> {item.description}</Text>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.activitiesList}
          />
        )}
      </View>
    );
  };

  // Render week view
  const renderWeekView = () => (
    <View style={styles.weekView}>
      {renderWeekHeader()}
      {renderWeekDays()}
      {renderDayActivities()}
    </View>
  );

  // Main render
  return (
    <View style={styles.container}>
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      {showMessage && (
            <View style={styles.messageShowContainer}>
                        <Text style={styles.messageText}>{message}</Text>
                    </View> 
                )}

      <Animated.View 
        style={[
          styles.mainContent, 
          {
            opacity: animatedOpacity,
            transform: [{ translateY: animatedTranslate }]
          }
        ]}
      >
        {viewMode === 'year' ? renderYearView() : renderWeekView()}
      </Animated.View>
      
      <FAB
        style={styles.fab}
        icon="plus"
        color="#ffffff"
        onPress={() => setIsAddModalVisible(true)}
      />
      
      <ActivityDetailModal
        visible={isDetailModalVisible}
        activity={selectedActivity}
        onClose={() => setIsDetailModalVisible(false)}
        onEdit={handleEditActivity}
        onDelete={handleDeleteActivity}
      />
      
      <AddActivityModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        selectedDate={selectedDate}
        onSubmit={handleAddActivity}
        setRefresh={setRefresh}
      />
     
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  mainContent: {
    flex: 1,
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
    zIndex: 10,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
  },
  
  // Year view styles
  yearView: {
    flex: 1,
  },
  yearHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  yearPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  yearText: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingHorizontal: 10,
  },
  todayButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#0D6a93',
    borderRadius: 15,
  },
  todayButtonText: {
    color: 'white',
    fontWeight: '500',
  },
    monthHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  monthLoadingIndicator: {
    marginLeft: 10,
  },
  monthsScrollContent: {
    padding: 16,
    paddingBottom: 45,

  },
  monthContainer: {
    marginBottom: 24,
  },
  monthName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  daysOfWeekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  dayOfWeekLabel: {
    fontSize: 12,
    color: '#757575',
    width: (SCREEN_WIDTH - 32) / 7,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  dayCell: {
    width: (SCREEN_WIDTH - 32) / 7,
    height: 40,
    border: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyDayCell: {
    backgroundColor: 'transparent',
  },
  todayCell: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: '#0D6a93',
    borderRadius: 20,
  },
  selectedDayCell: {
    width: 36,
    height: 36,
    backgroundColor: '#0D6a93',
    borderRadius: 20,
  },
  dayText: {
    fontSize: 14,
    color: '#212121',
  },
  todayText: {
    color: 'black',
    fontWeight: 'bold',
  },
  selectedDayText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  activityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#0D6a93',
    position: 'absolute',
    bottom: 5,
  },
  todayDot: {
    backgroundColor: '#0D6a93',
  },
  selectedDayDot: {
    backgroundColor: '#ffffff',
  },
  
  // Week view styles
  weekView: {
    flex: 1,
  },
  weekViewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 4,
  },
  currentMonthText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  weekDaysContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 8,
  },
  weekDaysScroll: {
    paddingHorizontal: 8,
  },
  weekDayCell: {
    width: SCREEN_WIDTH / 7,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDayName: {
    fontSize: 11,
    color: '#757575',
    marginBottom: 6,
  },
  weekDayNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDayNumberText: {
    fontSize: 17,
    fontWeight: '500',
    color: '#212121',
  },
  selectedWeekDay: {
    backgroundColor: 'transparent',
  },
  selectedWeekDayText: {
    color: '#0D6a93',
  },
  selectedWeekDayNumber: {
    backgroundColor: '#0D6a93',
  },
  selectedWeekDayNumberText: {
    color: '#ffffff',
  },
  todayWeekDay: {
    backgroundColor: 'transparent',
  },
  todayWeekDayNumber: {
    borderWidth: 1,
    borderColor: '#0D6a93',
  },
  todayWeekDayNumberText: {
    color: '#0D6a93',
  },
  weekDayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0D6a93',
    marginTop: 3,
  },
  selectedWeekDayDot: {
    backgroundColor: '#0D6a93',
  },
  
  // Activities display
  activitiesContainer: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  selectedDayInfo: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedDayNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#212121',
    marginRight: 8,
  },
  selectedDayName: {
    fontSize: 14,
    color: '#757575',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyActivitiesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyActivitiesText: {
    fontSize: 16,
    color: '#9e9e9e',
  },
  activitiesList: {
    padding: 16,
    paddingBottom: 80,
  },
  activityCard: {
    elevation: 10,
    borderColor: 'black',
    borderWidth: 1,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
  },
  activityTime: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 6,
  },
  categoryText: {
    fontSize: 12,
    color: '#212121',
  },

  categoryDescriptionBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  // FAB
  fab: {
    borderRadius: 28,
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#0D6a93',
  },
  messageShowContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    marginTop: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Colore nero trasparente
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    marginHorizontal: 16,
},
messageText: {
  fontSize: 20,
  fontWeight: "bold",
  color: "white",
  textAlign: "center",
}
});

export default CalendarScreen;