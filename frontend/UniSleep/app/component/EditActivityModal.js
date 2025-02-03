import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import CustomAlert from './CustomAlert';

const categoryOptions = ['study', 'sport', 'lecture', 'meal', 'leisure', 'other'];

const repetitionOptions = {
  'Never': 'never',
  'Daily': 'daily',
  'Weekly': 'weekly',
  'Every Two Weeks': 'every-two-week',
  'Monthly': 'monthly',
  'Custom': 'custom'
};

const daysOfWeek = [
  { label: 'Monday', value: 'mon' },
  { label: 'Tuesday', value: 'tue' },
  { label: 'Wednesday', value: 'wed' },
  { label: 'Thursday', value: 'thu' },
  { label: 'Friday', value: 'fri' },
  { label: 'Saturday', value: 'sat' },
  { label: 'Sunday', value: 'sun' }
];

const EditActivityModal = ({ visible, activity, onClose, onSubmit }) => {
  const [form, setForm] = useState({
    description: '',
    category: 'study',
    date: new Date(),
    start_time: new Date(),
    end_time: new Date(),
    repetition: 'Never',
    customFrequency: 'weekly',
    selectedDays: [],
    editOption: 'single' // New field for handling edit options
  });

  const [formErrors, setFormErrors] = useState({
    category: false,
    date: false,
    start_time: false,
    end_time: false
  });

  const [alertMessage, setAlertMessage] = useState('');
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState('error');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [dateType, setDateType] = useState('');
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (visible && activity) {
      console.log('Activity received:', activity); // Per debug
  
      // Parse the repetition pattern
      let repetitionValue = 'Never';
      let customFreq = 'weekly';
      let selectedDays = [];
  
      if (activity.repetition !== 'never') {
        const parts = activity.repetition.split('-');
        if (parts.length > 1) {
          repetitionValue = 'Custom';
          customFreq = parts[0];
          selectedDays = parts.slice(1);
        } else {
          repetitionValue = Object.keys(repetitionOptions).find(
            key => repetitionOptions[key] === activity.repetition
          );
        }
      }
  
      // Parse time from the activity.time string (format: "HH:mm-HH:mm")
      const [startTimeStr, endTimeStr] = activity.time.split('-');
      const baseDate = dayjs(activity.startTime || new Date()).startOf('day');
      
      const startTime = baseDate
        .hour(parseInt(startTimeStr.split(':')[0]))
        .minute(parseInt(startTimeStr.split(':')[1]))
        .toDate();
      
      const endTime = baseDate
        .hour(parseInt(endTimeStr.split(':')[0]))
        .minute(parseInt(endTimeStr.split(':')[1]))
        .toDate();
  
      setForm({
        description: activity.description || '',
        category: activity.category,
        date: baseDate.toDate(),
        start_time: startTime,
        end_time: endTime,
        repetition: repetitionValue,
        customFrequency: customFreq,
        selectedDays: selectedDays,
        editOption: 'single'
      });
      setCharCount(activity.description?.length || 0);
    }
  }, [visible, activity]);

  const showAlert = (message, type = 'error') => {
    setAlertMessage(message);
    setAlertType(type);
    setIsAlertVisible(true);
    setTimeout(() => {
      setIsAlertVisible(false);
      setAlertMessage('');
    }, 3000);
  };

  const handleSubmit = async () => {
    const newErrors = {
      category: !form.category,
      date: !form.date,
      start_time: !form.start_time,
      end_time: !form.end_time
    };
  
    if (form.repetition === 'Custom' && form.selectedDays.length === 0) {
      showAlert('Please select at least one day for custom repetition');
      return;
    }
  
    const selectedDate = dayjs(form.date).startOf('day');
    const currentDate = dayjs().startOf('day');
    
    if (selectedDate.isBefore(currentDate)) {
      newErrors.date = true;
      showAlert('Cannot select a past date');
      setFormErrors(newErrors);
      return;
    }
  
    // Modifica qui: crea date complete per il confronto
    const startDateTime = dayjs(form.date)
      .hour(form.start_time.getHours())
      .minute(form.start_time.getMinutes());
    
    const endDateTime = dayjs(form.date)
      .hour(form.end_time.getHours())
      .minute(form.end_time.getMinutes());
  
    if (endDateTime.isBefore(startDateTime) || endDateTime.isSame(startDateTime)) {
      newErrors.end_time = true;
      newErrors.start_time = true;
      showAlert('End time must be after start time');
      setFormErrors(newErrors);
      return;
    }

    let finalRepetition = form.repetition;
    if (form.repetition === 'Custom') {
      finalRepetition = `${form.customFrequency}-${form.selectedDays.sort().join('-')}`;
    } else {
      finalRepetition = repetitionOptions[form.repetition];
    }
  
    const formattedData = {
      id: activity.id,
      description: form.description,
      category: form.category,
      date: selectedDate.format('YYYY-MM-DD'),
      start_time: `${selectedDate.format('YYYY-MM-DD')}T${dayjs(form.start_time).format('HH:mm:ss')}`,
      end_time: `${selectedDate.format('YYYY-MM-DD')}T${dayjs(form.end_time).format('HH:mm:ss')}`,
      repetition: finalRepetition,
      editOption: form.editOption
    };
  
    try {
      await onSubmit(formattedData);
      onClose();
    } catch (error) {
      if (error.message.includes('conflicts with existing activities')) {
        newErrors.end_time = true;
        newErrors.start_time = true;
        setFormErrors(newErrors);
        showAlert('This time slot conflicts with an existing activity');
      } else {
        showAlert('Error updating activity. Please try again.');
      }
    }
  };



  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);

    if (selectedDate) {
      switch (dateType) {
        case 'date':
          setForm(prev => ({ ...prev, date: selectedDate }));
          setFormErrors(prev => ({ ...prev, date: false }));
          break;
        case 'start_time':
          setForm(prev => ({ ...prev, start_time: selectedDate }));
          setFormErrors(prev => ({ ...prev, start_time: false }));
          break;
        case 'end_time':
          setForm(prev => ({ ...prev, end_time: selectedDate }));
          setFormErrors(prev => ({ ...prev, end_time: false }));
          break;
      }
    }
  };

  const showPicker = (type) => {
    setDateType(type);
    switch (type) {
      case 'date':
        setShowDatePicker(true);
        break;
      case 'start_time':
        setShowStartTimePicker(true);
        break;
      case 'end_time':
        setShowEndTimePicker(true);
        break;
    }
  };

  const renderEditOptions = () => {
    if (activity?.repetition === 'never') return null;

    return (
      <View style={styles.editOptionsContainer}>
        <Text style={styles.fieldLabel}>Edit Options</Text>
        <View style={styles.editOptionsButtons}>
          <TouchableOpacity 
            style={[
              styles.editOptionButton,
              form.editOption === 'single' && styles.editOptionSelected
            ]}
            onPress={() => setForm(prev => ({ ...prev, editOption: 'single' }))}
          >
            <Text style={[
              styles.editOptionText,
              form.editOption === 'single' && styles.editOptionTextSelected
            ]}>This Activity Only</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.editOptionButton,
              form.editOption === 'from-this' && styles.editOptionSelected
            ]}
            onPress={() => setForm(prev => ({ ...prev, editOption: 'from-this' }))}
          >
            <Text style={[
              styles.editOptionText,
              form.editOption === 'from-this' && styles.editOptionTextSelected
            ]}>From This Onwards</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.editOptionButton,
              form.editOption === 'all' && styles.editOptionSelected
            ]}
            onPress={() => setForm(prev => ({ ...prev, editOption: 'all' }))}
          >
            <Text style={[
              styles.editOptionText,
              form.editOption === 'all' && styles.editOptionTextSelected
            ]}>All Activities</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={39} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Edit Activity</Text>
          <View style={styles.placeholder} />
        </View>

        <CustomAlert 
          message={alertMessage}
          isVisible={isAlertVisible}
          type={alertType}
        />

        <View style={styles.contentContainer}>
          {/* Edit Options for Repeated Activities */}
          {renderEditOptions()}

          {/* Rest of the form fields */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.descriptionInput}
              placeholder="Description..."
              value={form.description}
              onChangeText={(text) => {
                setForm(prev => ({ ...prev, description: text }));
                setCharCount(text.length);
              }}
              multiline
              maxLength={225}
            />
            <Text style={styles.charCount}>{charCount} / 225</Text>
          </View>

          {/* Category Picker */}
          <Text style={styles.fieldLabel}>Category*</Text>
          <TouchableOpacity 
            style={[
              styles.inputField,
              formErrors.category && styles.inputError
            ]}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Text>{form.category.charAt(0).toUpperCase() + form.category.slice(1)}</Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
          </TouchableOpacity>

          {/* Date and Time Pickers */}
          <Text style={styles.fieldLabel}>Date*</Text>
          <TouchableOpacity 
            style={[
              styles.inputField,
              formErrors.date && styles.inputError
            ]}
            onPress={() => showPicker('date')}
          >
            <Text>{dayjs(form.date).format('YYYY-MM-DD')}</Text>
            <MaterialIcons name="calendar-today" size={20} color="#666" />
          </TouchableOpacity>

          {/* Time Pickers */}
          <Text style={styles.fieldLabel}>Start Time*</Text>
          <TouchableOpacity 
            style={[
              styles.inputField,
              formErrors.start_time && styles.inputError
            ]}
            onPress={() => showPicker('start_time')}
          >
            <Text>{dayjs(form.start_time).format('HH:mm')}</Text>
            <MaterialIcons name="access-time" size={20} color="#666" />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>End Time*</Text>
          <TouchableOpacity 
            style={[
              styles.inputField,
              formErrors.end_time && styles.inputError
            ]}
            onPress={() => showPicker('end_time')}
          >
            <Text>{dayjs(form.end_time).format('HH:mm')}</Text>
            <MaterialIcons name="access-time" size={20} color="#666" />
          </TouchableOpacity>

          {/* Submit Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSubmit}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>

        {/* Date/Time Picker Modal */}
        {(showDatePicker || showStartTimePicker || showEndTimePicker) && (
          <DateTimePicker
            value={dateType === 'date' ? form.date : dateType === 'start_time' ? form.start_time : form.end_time}
            mode={dateType === 'date' ? 'date' : 'time'}
            is24Hour={true}
            display="default"
            onChange={onDateChange}
          />
        )}

        {/* Category Picker Modal */}
        {showCategoryPicker && (
          <Modal
            visible={showCategoryPicker}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowCategoryPicker(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowCategoryPicker(false)}
            >
              <View style={styles.radioModalContent}>
                {categoryOptions.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={styles.radioOption}
                    onPress={() => {
                      setForm(prev => ({ ...prev, category: category }));
                      setFormErrors(prev => ({ ...prev, category: false }));
                      setShowCategoryPicker(false);
                    }}
                  >
                    <View style={styles.radioCircle}>
                      {form.category === category && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.radioText}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          </Modal>
        )}
      </ScrollView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 30,
    backgroundColor: 'white',
  },
  headerText: {
    fontSize: 35,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
  },
  placeholder: {
    width: 30,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
  editOptionsContainer: {
    marginBottom: 20,
  },
  editOptionsButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  editOptionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  editOptionSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  editOptionText: {
    fontSize: 12,
    color: '#000',
    textAlign: 'center',
  },
  editOptionTextSelected: {
    color: '#fff',
  },
  inputContainer: {
    marginBottom: 2,
  },
  descriptionInput: {
    height: 120,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  charCount: {
    textAlign: 'right',
    color: '#666',
    marginTop: 4,
    fontSize: 12,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
    marginTop: 2,
    marginLeft: 5,
  },
  inputField: {
    height: 38,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  inputError: {
    borderColor: '#d32f2f',
    borderWidth: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioModalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 30,
    width: '80%',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  radioText: {
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 25,
    padding: 7,
    margin: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '500',
    color: '#000',
  },
});
export default EditActivityModal;