import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import styles from '../screencss/CalendarScreen.styles';


export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState('');
  const currentDate = new Date().toISOString().split('T')[0]; 

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select a Date</Text>
      <Calendar
        minDate={currentDate}
        onDayPress={(day) => {
          setSelectedDate(day.dateString);
        }}

        markedDates={{
          [selectedDate]: { selected: true, marked: true, selectedColor: '#6200ee' },
        }}
        theme={{
          selectedDayBackgroundColor: '#6200ee',
          todayTextColor: '#6200ee',
          arrowColor: '#6200ee',
        }}
      />
      {selectedDate ? <Text style={styles.selectedDate}>Selected Date: {selectedDate}</Text> : null}
        <TouchableOpacity 
          style={[
            styles.addButton,
            selectedDate ? styles.addButtonActive : null,
            ]}>
            disabled={!selectedDate}
            <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
    </View>
  );
}

