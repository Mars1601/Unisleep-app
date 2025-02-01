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
import CustomAlert from './CustomAlert'

const categoryOptions = ['study', 'sport', 'lecture', 'meal', 'leisure', 'other'];

const repetitionOptions = {
  'Never': 'never',
  'Daily': 'daily',
  'Weekly': 'weekly',
  'Every Two Weeks': 'every-two-week',
  'Monthly': 'monthly'
};

const AddActivityModal = ({ visible, onClose, onSubmit }) => {
  const [form, setForm] = useState({
    description: '',
    category: 'study',
    date: new Date(),
    start_time: new Date(),
    end_time: new Date(),
    repetition: 'Never',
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
  const [showRepetitionPicker, setShowRepetitionPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [dateType, setDateType] = useState('');
  const [charCount, setCharCount] = useState(0);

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

    // Check if the selected date is in the past
    const selectedDate = dayjs(form.date).startOf('day');
    const currentDate = dayjs().startOf('day');
    
    if (selectedDate.isBefore(currentDate)) {
      newErrors.date = true;
      showAlert('Cannot select a past date');
      setFormErrors(newErrors);
      return;
    }

    // Check if start time and end time have at least 1 minute difference
    const startTime = dayjs(form.start_time);
    const endTime = dayjs(form.end_time);
    const minutesDiff = endTime.diff(startTime, 'minute');

    if (minutesDiff < 1) {
      newErrors.end_time = true;
      newErrors.start_time = true;
      showAlert('End time must be at least 1 minute after start time');
      setFormErrors(newErrors);
      return;
    }

    // Check if end time is after start time
    if (endTime.isBefore(startTime)) {
      newErrors.end_time = true;
      newErrors.start_time = true;
      showAlert('End time must be after start time');
      setFormErrors(newErrors);
      return;
    }

    // Check for any missing fields
    if (Object.values(newErrors).some(error => error)) {
      setFormErrors(newErrors);
      showAlert('Please fill in all required fields');
      return;
    }

    const formattedData = {
      description: form.description,
      category: form.category,
      date: dayjs(form.date).format('YYYY-MM-DD'),
      start_time: `${dayjs(form.date).format('YYYY-MM-DD')}T${dayjs(form.start_time).format('HH:mm:ss')}`,
      end_time: `${dayjs(form.date).format('YYYY-MM-DD')}T${dayjs(form.end_time).format('HH:mm:ss')}`,
      repetition: repetitionOptions[form.repetition]
    };

    try {
      await onSubmit(formattedData);
    } catch (error) {
      if (error.message.includes('conflicts with existing activities')) {
        showAlert('This time slot conflicts with an existing activity');
      } else if (error.message.includes('Cannot add activities for past dates')) {
        showAlert('Cannot add activities for past dates');
      } else {
        showAlert('Error creating activity. Please try again.');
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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
    >
      <ScrollView style={styles.container} stickyHeaderIndices={[1]}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={39} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Add Activity</Text>
          <View style={styles.placeholder} />
        </View>
        
        <CustomAlert 
          message={alertMessage}
          isVisible={isAlertVisible}
          type={alertType}
        />

        <View style={styles.contentContainer}>
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.descriptionInput,
                formErrors.description && styles.inputError
              ]}
              placeholder="Description..."
              value={form.description}
              onChangeText={(text) => {
                setForm(prev => ({ ...prev, description: text }));
                setCharCount(text.length);
                if (text.trim() !== '') {
                  setFormErrors(prev => ({ ...prev, description: false }));
                }
              }}
              multiline
              maxLength={225}
            />
            <Text style={styles.charCount}>{charCount} / 225</Text>
          </View>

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

          <Text style={styles.fieldLabel}>Repetition</Text>
          <TouchableOpacity 
            style={styles.inputField}
            onPress={() => setShowRepetitionPicker(true)}
          >
            <Text>{form.repetition}</Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
          </TouchableOpacity>

          {showRepetitionPicker && (
            <Modal
              visible={showRepetitionPicker}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setShowRepetitionPicker(false)}
            >
              <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setShowRepetitionPicker(false)}
              >
                <View style={styles.radioModalContent}>
                  {Object.keys(repetitionOptions).map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={styles.radioOption}
                      onPress={() => {
                        setForm(prev => ({ ...prev, repetition: option }));
                        setShowRepetitionPicker(false);
                      }}
                    >
                      <View style={styles.radioCircle}>
                        {form.repetition === option && <View style={styles.radioSelected} />}
                      </View>
                      <Text style={styles.radioText}>{option}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </TouchableOpacity>
            </Modal>
          )}
        </View>

        {(showDatePicker || showStartTimePicker || showEndTimePicker) && (
          <DateTimePicker
            value={dateType === 'date' ? form.date : dateType === 'start_time' ? form.start_time : form.end_time}
            mode={dateType === 'date' ? 'date' : 'time'}
            is24Hour={true}
            display="default"
            onChange={onDateChange}
          />
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleSubmit}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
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
  saveButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 25,
    padding: 7,
    margin: 20,
    marginTop: 60,
    marginBottom: 20,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 25,
    padding: 7,
    margin: 10,
    marginBottom: 20,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '500',
    color: '#000',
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
});

export default AddActivityModal;