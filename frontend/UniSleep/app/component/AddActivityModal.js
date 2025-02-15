import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator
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

const AddActivityModal = ({ visible, onClose, onSubmit, setRefresh }) => {
  const [form, setForm] = useState({
    description: '',
    category: 'study',
    date: new Date(),
    start_time: new Date(),
    end_time: new Date(),
    repetition: 'Never',
    customFrequency: 'weekly',
    selectedDays: [],
    endDate: null
  });

  const [formErrors, setFormErrors] = useState({
    category: false,
    date: false,
    start_time: false,
    end_time: false,
    endDate: false
  });

  const [alertMessage, setAlertMessage] = useState('');
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState('error');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showRepetitionPicker, setShowRepetitionPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showCustomRepetitionPicker, setShowCustomRepetitionPicker] = useState(false);
  const [dateType, setDateType] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (visible) {
      const currentDate = new Date();
      const startTime = new Date(currentDate.getTime() + 5 * 60000); // 5 minutes ahead
      const endTime = new Date(currentDate.getTime() + 6 * 60000); // 6 minutes ahead
      setForm({
        description: '',
        category: 'study',
        date: currentDate,
        start_time: startTime,
        end_time: endTime,
        repetition: 'Never',
        customFrequency: 'weekly',
        selectedDays: [],
        endDate: null
      });
      setCharCount(0);
      setFormErrors({
        category: false,
        date: false,
        start_time: false,
        end_time: false,
        endDate: false
      });
    }
  }, [visible]);



  useEffect(() => {
    if (form.repetition === 'Custom') {
      const dayOfWeek = dayjs(form.date).format('ddd').toLowerCase();
      setForm(prev => ({
        ...prev,
        selectedDays: [dayOfWeek]
      }));
    }
  }, [form.date, form.repetition]);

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
      end_time: !form.end_time,
      endDate: form.repetition !== 'Never' && form.endDate && dayjs(form.endDate).isBefore(dayjs(form.date))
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

    if (endTime.isBefore(startTime)) {
      newErrors.end_time = true;
      newErrors.start_time = true;
      showAlert('End time must be after start time');
      setFormErrors(newErrors);
      return;
    }
    if (form.repetition !== 'Never' && form.endDate) {
      const endDateDay = dayjs(form.endDate);
      const activityDate = dayjs(form.date);

      if (endDateDay.isBefore(activityDate)) {
        newErrors.endDate = true;
        showAlert('End date must be after activity date');
        setFormErrors(newErrors);
        return;
      }
    }
    let finalRepetition = form.repetition;
    if (form.repetition === 'Custom') {
      finalRepetition = `${form.customFrequency}-${form.selectedDays.sort().join('-')}`;
    } else {
      finalRepetition = repetitionOptions[form.repetition];
    }

    const formattedData = {
      description: form.description,
      category: form.category,
      date: dayjs(form.date).format('YYYY-MM-DD'),
      start_time: `${dayjs(form.date).format('YYYY-MM-DD')}T${dayjs(form.start_time).format('HH:mm:ss')}`,
      end_time: `${dayjs(form.date).format('YYYY-MM-DD')}T${dayjs(form.end_time).format('HH:mm:ss')}`,
      repetition: finalRepetition,
    };
    if (form.repetition !== 'Never') {
      formattedData.end_date = form.endDate ? dayjs(form.endDate).format('YYYY-MM-DD') : dayjs(form.date).add(1, 'year').format('YYYY-MM-DD');
    }

    try {
      setIsSubmitting(true);
      await onSubmit(formattedData);
      setRefresh(true);
      onClose();
    } catch (error) {
      if (error.message.includes('conflicts with existing activities')) {
        newErrors.end_time = true;
        newErrors.start_time = true;
        setFormErrors(newErrors);
        showAlert('This time slot conflicts with an existing activity');
      } else if (error.message.includes('Cannot add activities for past dates')) {
        newErrors.date = true;
        setFormErrors(newErrors);
        showAlert('Cannot add activities for past dates');
      } else if (error.message.includes('Cannot add activities with start time before current')) {
        newErrors.start_time = true;
        setFormErrors(newErrors);
        showAlert('Cannot add activities for past times');
      } else {
        showAlert(`Error creating activity. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);

    if (selectedDate) {
      switch (dateType) {
        case 'date':
          setForm(prev => {
            const newForm = { ...prev, date: selectedDate };
            if (prev.repetition === 'Custom') {
              const dayOfWeek = dayjs(selectedDate).format('ddd').toLowerCase();
              newForm.selectedDays = [dayOfWeek];
            }
            // Se endDate esiste e ora è prima della nuova data, aggiorna endDate
            if (prev.endDate && dayjs(prev.endDate).isBefore(dayjs(selectedDate))) {
              newForm.endDate = dayjs(selectedDate).add(1, 'year').toDate();
            }
            return newForm;
          });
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
        case 'endDate':
          if (dayjs(selectedDate).isBefore(dayjs(form.date))) {
            showAlert('End date must be after activity date');
            return;
          }
          setForm(prev => ({ ...prev, endDate: selectedDate }));
          setFormErrors(prev => ({ ...prev, endDate: false }));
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
      case 'endDate':
        setShowDatePicker(true);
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
            <Text>{form.repetition === 'Custom'
              ? `Custom (${form.customFrequency === 'weekly' ? 'Weekly' : 'Every Two Weeks'})`
              : form.repetition}
            </Text>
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
                        if (option === 'Custom') {
                          const dayOfWeek = dayjs(form.date).format('ddd').toLowerCase();
                          setForm(prev => ({
                            ...prev,
                            repetition: option,
                            selectedDays: [dayOfWeek]
                          }));
                        } else {
                          setForm(prev => ({
                            ...prev,
                            repetition: option,
                            selectedDays: []
                          }));
                        }
                        setShowRepetitionPicker(false);
                        if (option === 'Custom') {
                          setShowCustomRepetitionPicker(true);
                        }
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

          {form.repetition !== 'Never' && (
            <>
              <Text style={styles.fieldLabel}>End Date</Text>
              <TouchableOpacity
                style={[
                  styles.inputField,
                  formErrors.endDate && styles.inputError
                ]}
                onPress={() => showPicker('endDate')}
              >
                <Text>
                  {form.endDate
                    ? dayjs(form.endDate).format('YYYY-MM-DD')
                    : dayjs(form.date).add(1, 'year').format('YYYY-MM-DD')}
                </Text>
                <MaterialIcons name="calendar-today" size={20} color="#666" />
              </TouchableOpacity>
            </>
          )}


          {form.repetition === 'Custom' && (
            <TouchableOpacity
              style={styles.customRepetitionButton}
              onPress={() => setShowCustomRepetitionPicker(true)}
            >
              <Text style={styles.customRepetitionButtonText}>
                Configure Custom Repetition ({form.selectedDays.length} days selected)
              </Text>
            </TouchableOpacity>
          )}

          <Modal
            visible={showCustomRepetitionPicker}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowCustomRepetitionPicker(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={(e) => {
                if (e.target === e.currentTarget) {
                  setShowCustomRepetitionPicker(false);
                }
              }}
            >
              <View style={styles.customModalContent} onStartShouldSetResponder={() => true}>
                <Text style={styles.modalTitle}>Custom Repetition</Text>

                <View style={styles.frequencySection}>
                  <Text style={styles.sectionTitle}>Frequency</Text>
                  <View style={styles.frequencyOptions}>
                    <TouchableOpacity
                      style={[
                        styles.frequencyOption,
                        form.customFrequency === 'weekly' && styles.frequencyOptionSelected
                      ]}
                      onPress={() => setForm(prev => ({ ...prev, customFrequency: 'weekly' }))}
                    >
                      <Text style={[
                        styles.frequencyText,
                        form.customFrequency === 'weekly' && styles.frequencyTextSelected
                      ]}>Weekly</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.frequencyOption,
                        form.customFrequency === 'every-two-week' && styles.frequencyOptionSelected
                      ]}
                      onPress={() => setForm(prev => ({ ...prev, customFrequency: 'every-two-week' }))}
                    >
                      <Text style={[
                        styles.frequencyText,
                        form.customFrequency === 'every-two-week' && styles.frequencyTextSelected
                      ]}>Every Two Weeks</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.daysSection}>
                  <Text style={styles.sectionTitle}>Select Days</Text>
                  <View style={styles.daysContainer}>
                    {daysOfWeek.map((day) => {
                      const isSelected = form.selectedDays.includes(day.value);
                      const isInitialDay = dayjs(form.date).format('ddd').toLowerCase() === day.value;
                      const isDisabled = isInitialDay;

                      return (
                        <TouchableOpacity
                          key={day.value}
                          style={[
                            styles.dayCircle,
                            isSelected && styles.dayCircleSelected,
                            isDisabled && styles.dayCircleSelected
                          ]}
                          onPress={() => {
                            if (!isDisabled && !isInitialDay) {
                              setForm(prev => ({
                                ...prev,
                                selectedDays: isSelected
                                  ? prev.selectedDays.filter(d => d !== day.value)
                                  : [...prev.selectedDays, day.value]
                              }));
                            }
                          }}
                          disabled={isDisabled}
                        >
                          <Text style={[
                            styles.dayText,
                            (isSelected || isDisabled) && styles.dayTextSelected
                          ]}>
                            {day.value.toUpperCase()}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.doneButton}
                  onPress={() => setShowCustomRepetitionPicker(false)}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </Modal>
        </View>

        {(showDatePicker || showStartTimePicker || showEndTimePicker) && (
          <DateTimePicker
            value={
              dateType === 'date'
                ? form.date
                : dateType === 'start_time'
                  ? form.start_time
                  : dateType === 'endDate'
                    ? (form.endDate || dayjs(form.date).add(1, 'year').toDate())
                    : form.end_time
            }
            mode={dateType === 'date' || dateType === 'endDate' ? 'date' : 'time'}
            is24Hour={true}
            display="default"
            onChange={onDateChange}
            minimumDate={
              dateType === 'endDate'
                ? dayjs(form.date).toDate() // Per endDate, la data minima è la data dell'attività
                : new Date() // Per le altre date, la data minima è oggi
            }
          />
        )}

<TouchableOpacity 
          style={[
            styles.saveButton,
            isSubmitting && styles.saveButtonDisabled
          ]} 
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#000" />
              <Text style={[styles.saveButtonText, styles.loadingText]}>Saving...</Text>
            </View>
          ) : (
            <Text style={styles.saveButtonText}>Save</Text>
          )}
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
    marginBottom: 20,
    alignItems: 'center',
  },saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '500',
    color: '#000',
  },loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginLeft: 8,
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
  customModalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingTop: 20,
    paddingHorizontal: 29,
    paddingVertical: 22,
    width: '95%',
    maxHeight: '80%',
  },
  doneButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginHorizontal: -30,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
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
  frequencySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
  },
  frequencyOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  frequencyOption: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    flex: 1,
    marginHorizontal: 5,
  },
  frequencyOptionSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  frequencyText: {
    textAlign: 'center',
    color: '#000',
  },
  frequencyTextSelected: {
    color: '#fff',
  },
  daysSection: {
    marginBottom: 20,
  },
  daysContainer: {
    flexDirection: 'row',
    paddingHorizontal: 3,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
    marginVertical: 5,
  },
  dayCircleSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
  },
  dayTextSelected: {
    color: '#fff',
  },
  customRepetitionButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
  },
  customRepetitionButtonText: {
    color: '#007AFF',
    textAlign: 'center',
    fontSize: 16,
  },
  doneButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  }
});

export default AddActivityModal;