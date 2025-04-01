import React, { useState, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal, findNodeHandle, UIManager } from "react-native";
import { Picker } from "@react-native-picker/picker";

const Status = ({ activityId, onStatusUpdate, initialStatus }) => {
  const [selectedStatus, setSelectedStatus] = useState(initialStatus || "");
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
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

  const handleStatusSelect = (value) => {
    setSelectedStatus(value);
    onStatusUpdate(activityId, value);
    setIsDropdownVisible(false);
  };

  return (
    <View style={dropdownStyles.wrapper}>
      <TouchableOpacity 
        ref={buttonRef}
        style={dropdownStyles.statusButton}
        onPress={toggleDropdown}
      >
        <Text style={dropdownStyles.statusButtonText}>
          {getStatusLabel(selectedStatus)}
        </Text>
      </TouchableOpacity>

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
    </View>
  );
};

const dropdownStyles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  statusButton: {
    backgroundColor: '#4285F4',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    minWidth: 140,
    alignItems: 'center',
  },
  statusButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  dropdownMenu: {
    position: 'absolute',
    backgroundColor: 'white',
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1001,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 14,
    color: '#333',
  },
});

export default Status;