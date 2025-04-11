import React, { useState, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal, findNodeHandle, UIManager, TextInput, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';

const Status = ({ activityId, userId, onStatusUpdate, initialStatus }) => {
  const [selectedStatus, setSelectedStatus] = useState(initialStatus || "");
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timePickerMode, setTimePickerMode] = useState('start'); // 'start' or 'end'
  const [showTimeInputModal, setShowTimeInputModal] = useState(false);

  const buttonRef = useRef(null);

  const statusOptions = [
    { label: "✅ Done", value: "completed" },
    { label: "⚠️ Partially", value: "partial" },
    { label: "❌ Not done", value: "not_done" },
  ];

  const getStatusLabel = (value) => {
    const option = statusOptions.find(opt => opt.value === value);
    return option ? option.label : "Check";
  };

  const toggleDropdown = () => {
    if (buttonRef.current) {
      const handle = findNodeHandle(buttonRef.current);
      UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
        setDropdownPosition({
          top: pageY + height,
          left: pageX,
          right: pageX + width,
          width: width + 15,
        });
        setIsDropdownVisible(!isDropdownVisible);
      });
    }
  };

  const handleStatusSelect = async (value) => {
    setSelectedStatus(value);
    
    if (value === 'partial') {
      // Mostra il modal per inserire i nuovi orari
      setShowTimeInputModal(true);
    } else {
      // Invia direttamente lo stato al backend
      setIsLoading(true);
      try {
        await onStatusUpdate(activityId, { status: value });
      } finally {
        setIsLoading(false);
      }
    }
    
    setIsDropdownVisible(false);
  };

  const handleTimeChange = (event, selectedDate, mode) => {
    const currentDate = selectedDate || (mode === 'start' ? startTime : endTime);
    if (mode === 'start') {
      setStartTime(currentDate);
    } else {
      setEndTime(currentDate);
    }
    setShowTimePicker(false);
  };

  const submitPartialStatus = async () => {
    if (startTime >= endTime) {
      Alert.alert("Error", "End time must be after start time");
      return;
    }

    setIsLoading(true);
    try {
      await onStatusUpdate(activityId, { 
        status: 'partial',
        actual_start_time: dayjs(startTime).format('YYYY-MM-DDTHH:mm:ss'),
        actual_end_time: dayjs(endTime).format('YYYY-MM-DDTHH:mm:ss')
      });
      setShowTimeInputModal(false);
    } catch (error) {
      Alert.alert("Error", "Failed to update activity status");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={dropdownStyles.wrapper}>
      <TouchableOpacity 
        ref={buttonRef}
        style={dropdownStyles.statusButton}
        onPress={toggleDropdown}
        disabled={isLoading}
      >
        <Text style={dropdownStyles.statusButtonText}>
          {isLoading ? "Saving..." : getStatusLabel(selectedStatus)}
        </Text>
      </TouchableOpacity>

      {/* Dropdown menu */}
      <Modal
        transparent={true}
        visible={isDropdownVisible}
        onRequestClose={() => setIsDropdownVisible(false)}
        animationType="none"
      >
        <TouchableOpacity
          style={dropdownStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsDropdownVisible(false)}
        >
          <View style={[
            dropdownStyles.dropdownMenu,
            {
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }
          ]}>
            {statusOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={dropdownStyles.menuItem}
                onPress={() => handleStatusSelect(option.value)}
              >
                <Text style={dropdownStyles.menuItemText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal per inserimento orari quando si seleziona "Partially" */}
      <Modal
        transparent={true}
        visible={showTimeInputModal}
        onRequestClose={() => setShowTimeInputModal(false)}
        animationType="slide"
      >
        <View style={dropdownStyles.timeInputModal}>
          <View style={dropdownStyles.timeInputContainer}>
            <Text style={dropdownStyles.timeInputTitle}>Enter actual times</Text>
            
            <TouchableOpacity 
              style={dropdownStyles.timeInputField}
              onPress={() => {
                setTimePickerMode('start');
                setShowTimePicker(true);
              }}
            >
              <Text>Start Time: {startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={dropdownStyles.timeInputField}
              onPress={() => {
                setTimePickerMode('end');
                setShowTimePicker(true);
              }}
            >
              <Text>End Time: {endTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
            </TouchableOpacity>

            <View style={dropdownStyles.timeInputButtons}>
              <TouchableOpacity 
                style={[dropdownStyles.timeInputButton, dropdownStyles.cancelButton]}
                onPress={() => setShowTimeInputModal(false)}
              >
                <Text style={dropdownStyles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[dropdownStyles.timeInputButton, dropdownStyles.submitButton]}
                onPress={submitPartialStatus}
                disabled={isLoading}
              >
                <Text style={dropdownStyles.buttonText}>
                  {isLoading ? "Saving..." : "Submit"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Time picker */}
      {showTimePicker && (
        <DateTimePicker
          value={timePickerMode === 'start' ? startTime : endTime}
          mode="time"
          display="default"
          onChange={(event, selectedDate) => handleTimeChange(event, selectedDate, timePickerMode)}
        />
      )}
    </View>
  );
};

const dropdownStyles = StyleSheet.create({
  // ... (mantieni gli stili esistenti)
  wrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  statusButton: {
    elevation: 5,
    backgroundColor: '#0D6a93',
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 95,
    marginHorizontal: 15,
    alignItems: 'center',
  },
  statusButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  dropdownMenu: {
    position: 'absolute',
    backgroundColor: 'white',
    borderRadius: 9,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1001,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    borderRadius: 9,
  },
  menuItemText: {
    fontSize: 14,
    color: '#333',
  },
  timeInputModal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  timeInputContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  timeInputTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  timeInputField: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  timeInputButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeInputButton: {
    padding: 10,
    borderRadius: 5,
    width: '48%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ccc',
  },
  submitButton: {
    backgroundColor: '#0D6a93',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default Status;