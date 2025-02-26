import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const YearPickerComponent = ({ selectedYear, onYearChange, onClose, visible }) => {
  // Generate an array of years (current year +/- 50 years)
  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: 101 },
    (_, i) => (currentYear - 50 + i).toString()
  );
  
  // Animation values
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  
  // Find initial index for the current selectedYear
  const initialScrollIndex = years.findIndex(year => year === selectedYear);
  const flatListRef = useRef(null);

  useEffect(() => {
    if (visible) {
      // When modal becomes visible, animate it sliding up from bottom
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Scroll to the selected year
      if (flatListRef.current && initialScrollIndex !== -1) {
        setTimeout(() => {
          flatListRef.current.scrollToIndex({
            index: initialScrollIndex,
            animated: false,
            viewPosition: 0.5,
          });
        }, 100);
      }
    } else {
      // Reset animation values when closed
      slideAnim.setValue(SCREEN_HEIGHT);
      backdropOpacity.setValue(0);
    }
  }, [visible, slideAnim, backdropOpacity, initialScrollIndex]);

  const handleClose = () => {
    // Animate closing before calling the onClose prop
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const handleYearSelect = (year) => {
    onYearChange(year);
    handleClose();
  };

  const renderYearItem = ({ item }) => {
    const isSelected = item === selectedYear;
    
    return (
      <TouchableOpacity
        style={[
          styles.yearItem,
          isSelected && styles.selectedYearItem
        ]}
        onPress={() => handleYearSelect(item)}
      >
        <Text
          style={[
            styles.yearText,
            isSelected && styles.selectedYearText
          ]}
        >
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        <Animated.View
          style={[
            styles.backdrop,
            { opacity: backdropOpacity }
          ]}
          onTouchEnd={handleClose}
        />
        
        <Animated.View
          style={[
            styles.pickerContainer,
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.headerText}>Select Year</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6200ee" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            ref={flatListRef}
            data={years}
            keyExtractor={(item) => item}
            renderItem={renderYearItem}
            showsVerticalScrollIndicator={true}
            initialScrollIndex={initialScrollIndex}
            getItemLayout={(data, index) => ({
              length: 50,
              offset: 50 * index,
              index,
            })}
            contentContainerStyle={styles.yearsList}
            snapToInterval={50}
            decelerationRate="fast"
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  closeButton: {
    padding: 4,
  },
  yearsList: {
    paddingVertical: 16,
  },
  yearItem: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  selectedYearItem: {
    backgroundColor: '#f0e6ff',
  },
  yearText: {
    fontSize: 20,
    color: '#212121',
  },
  selectedYearText: {
    color: '#6200ee',
    fontWeight: 'bold',
    fontSize: 24,
  },
});

export default YearPickerComponent;