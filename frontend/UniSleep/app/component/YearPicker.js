import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  Animated,
  TouchableWithoutFeedback
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_HEIGHT = 50;
const VISIBLE_ITEMS = 5;
const HALF_VISIBLE = Math.floor(VISIBLE_ITEMS / 2);

const YearPicker = ({ 
  selectedYear, 
  onYearChange, 
  minYear = 2000, 
  maxYear = new Date().getFullYear() + 10 
}) => {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [years, setYears] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef(null);
  const slideAnimation = useRef(new Animated.Value(0)).current;
  
  // Generate range of years
  useEffect(() => {
    const yearsArray = [];
    for (let year = minYear; year <= maxYear; year++) {
      yearsArray.push(year.toString());
    }
    setYears(yearsArray);
    
    // Find index of currently selected year
    const index = yearsArray.indexOf(selectedYear);
    setSelectedIndex(index >= 0 ? index : 0);
  }, [minYear, maxYear, selectedYear]);
  
  // Animate picker entry/exit
  useEffect(() => {
    Animated.timing(slideAnimation, {
      toValue: isPickerVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isPickerVisible, slideAnimation]);
  
  // Scroll to selected year when picker opens
  useEffect(() => {
    if (isPickerVisible && listRef.current && selectedIndex >= 0) {
      // Just scroll to position without animation
      listRef.current.scrollToIndex({
        index: selectedIndex,
        animated: false,
        viewPosition: 0.5
      });
    }
  }, [isPickerVisible, selectedIndex]);

  const handleYearSelect = (year, index) => {
    setSelectedIndex(index);
    onYearChange(year);
    setIsPickerVisible(false);
  };

  const renderYearItem = ({ item, index }) => {
    const isSelected = index === selectedIndex;
    
    return (
      <TouchableOpacity
        style={styles.yearItem}
        onPress={() => handleYearSelect(item, index)}
      >
        <Text style={[
          styles.yearText,
          isSelected && styles.selectedYearText
        ]}>
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  // Calculate the transforms for the picker modal
  const translateX = slideAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_WIDTH, 0],
  });

  return (
    <View>
      {/* Year picker trigger */}
      <TouchableOpacity 
        style={styles.yearSelector}
        onPress={() => setIsPickerVisible(true)}
      >
        <Text style={styles.yearPicker}>{selectedYear}</Text>
        <Text style={styles.dropdownIcon}>▼</Text>
      </TouchableOpacity>
      
      {/* Year picker modal */}
      <Modal
        transparent
        visible={isPickerVisible}
        animationType="none"
        onRequestClose={() => setIsPickerVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsPickerVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
              <Animated.View 
                style={[
                  styles.pickerContainer,
                  { transform: [{ translateX }] }
                ]}
              >
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>Select Year</Text>
                  <TouchableOpacity 
                    style={styles.closeButton} 
                    onPress={() => setIsPickerVisible(false)}
                  >
                    <Ionicons name="close" size={24} color="black" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.pickerContent}>                  
                  <FlatList
                    ref={listRef}
                    data={years}
                    keyExtractor={item => item}
                    renderItem={renderYearItem}
                    showsVerticalScrollIndicator={true}
                    initialScrollIndex={selectedIndex}
                    getItemLayout={(data, index) => ({
                      length: ITEM_HEIGHT,
                      offset: ITEM_HEIGHT * index,
                      index,
                    })}
                    contentContainerStyle={{
                      paddingVertical: ITEM_HEIGHT / 2,
                    }}
                    onScrollToIndexFailed={info => {
                      setTimeout(() => {
                        if (listRef.current) {
                          listRef.current.scrollToIndex({
                            index: Math.min(info.highestMeasuredFrameIndex, info.index),
                            animated: false
                          });
                        }
                      }, 100);
                    }}
                  />
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D6a93',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
  },
  yearPicker:{
    fontSize: 16,
    color: 'white',
  },
  yearText: {
    fontSize: 16,
    color: '#212121',
  },
  dropdownIcon: {
    fontSize: 12,
    color: 'white',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    width: SCREEN_WIDTH * 0.85,
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    padding: 16,
  },
  pickerTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  closeButton: {
    padding: 4,
  },
  pickerContent: {
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
  },
  yearItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  selectedYearText: {
    color: '#0D6a93',
    fontWeight: 'bold',
  }
});

export default YearPicker;