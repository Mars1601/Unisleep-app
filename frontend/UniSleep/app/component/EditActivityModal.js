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

const EditActivityModal = ({ visible, activity, onClose, onSubmit, isSuggested }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    description: '',
    category: 'study',
    date: new Date(),
    start_time: new Date(),
    end_time: new Date(),
    repetition: 'Never',
    customFrequency: 'weekly',
    selectedDays: [],
    editOption: 'single'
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
  const [showCustomRepetitionPicker, setShowCustomRepetitionPicker] = useState(false);
  const [dateType, setDateType] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [showRepetitionWarning, setShowRepetitionWarning] = useState(false);
  const [originalDayOfWeek, setOriginalDayOfWeek] = useState('');

  useEffect(() => {
    if (visible) {
      const initialEditOption = activity?.repetition === 'never' ? 'single' : 'from-this';
      let initialRepetition = 'Never';
      let customFreq = 'weekly';
      let selectedDays = [];

      if (activity && !isSuggested) {
        if (activity.repetition !== 'never') {
          const parts = activity.repetition.split('-');
          if (parts.length > 1) {
            initialRepetition = 'Custom';
            customFreq = parts[0];
            selectedDays = parts.slice(1);
          } else {
            initialRepetition = Object.keys(repetitionOptions).find(
              key => repetitionOptions[key] === activity.repetition
            ) || 'Never';
          }
        }
        setOriginalDayOfWeek(dayjs(activity.startTime).format('ddd').toLowerCase());
      }

      setForm({
        description: activity?.description || '',
        category: activity?.category || 'study',
        date: activity ? new Date(activity.startTime) : new Date(),
        start_time: activity ? new Date(activity.startTime) : new Date(),
        end_time: activity ? new Date(activity.endTime) : new Date(),
        repetition: initialRepetition,
        customFrequency: customFreq,
        selectedDays,
        editOption: initialEditOption
      });
    }
  }, [visible, activity]);

  const showAlert = (message, type = 'error') => {
    setAlertMessage(message);
    setAlertType(type);
    setIsAlertVisible(true);
    setTimeout(() => setIsAlertVisible(false), 3000);
  };

  const handleSubmit = async () => {
    const newErrors = {
      category: !form.category,
      date: !form.date,
      start_time: !form.start_time,
      end_time: !form.end_time
    };
    if (form.repetition === 'Custom' && form.editOption !== 'single' && form.selectedDays.length === 0) {
      showAlert('Please select at least one day for custom repetition');
      return;
    }

    const selectedDate = dayjs(form.date).startOf('day');
    const currentDate = dayjs().startOf('day');

    if (selectedDate.isBefore(currentDate)) {
      newErrors.date = true;
      setFormErrors(newErrors);
      showAlert('Cannot select a past date');
      return;
    }

    const startDateTime = dayjs(form.start_time);
    const endDateTime = dayjs(form.end_time);

    if (endDateTime.isBefore(startDateTime) || endDateTime.isSame(startDateTime)) {
      newErrors.end_time = true;
      newErrors.start_time = true;
      setFormErrors(newErrors);
      showAlert('End time must be after start time');
      return;
    }

    let finalRepetition = 'never';
    if (form.editOption !== 'single') {
      finalRepetition = form.repetition === 'Custom'
        ? `${form.customFrequency}-${form.selectedDays.join('-')}`
        : repetitionOptions[form.repetition];
    }

    const formattedData = isSuggested ? {
      id: activity?.id,
      category: form.category,
      date: selectedDate.format('YYYY-MM-DD'),
      start_time: `${selectedDate.format('YYYY-MM-DD')}T${startDateTime.format('HH:mm:ss')}`,
      end_time: `${selectedDate.format('YYYY-MM-DD')}T${endDateTime.format('HH:mm:ss')}`
    } : {
      id: activity?.id,
      description: form.description,
      category: form.category,
      date: selectedDate.format('YYYY-MM-DD'),
      start_time: `${selectedDate.format('YYYY-MM-DD')}T${startDateTime.format('HH:mm:ss')}`,
      end_time: `${selectedDate.format('YYYY-MM-DD')}T${endDateTime.format('HH:mm:ss')}`,
      repetition: finalRepetition,
      editOption: form.editOption
    };
    
    try {
      setIsSubmitting(true);
      await onSubmit(formattedData);
      onClose();
    } catch (error) {
      showAlert(error.message || 'Error saving activity');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);

    if (selectedDate) {
      const updateField = {
        date: () => {
          setForm(prev => {
            const newDate = selectedDate;
            if (prev.repetition === 'Custom') {
              const newDay = dayjs(newDate).format('ddd').toLowerCase();
              return { ...prev, date: newDate, selectedDays: [newDay] };
            }
            return { ...prev, date: newDate };
          });
          setFormErrors(prev => ({ ...prev, date: false }));
        },
        start_time: () => {
          setForm(prev => ({ ...prev, start_time: selectedDate }));
          setFormErrors(prev => ({ ...prev, start_time: false }));
        },
        end_time: () => {
          setForm(prev => ({ ...prev, end_time: selectedDate }));
          setFormErrors(prev => ({ ...prev, end_time: false }));
        }
      };

      updateField[dateType]?.();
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

  const renderRepetitionSection = () => (
    <>
      <Text style={styles.fieldLabel}>Repetition</Text>
      <TouchableOpacity
        style={[
          styles.inputField,
          form.editOption === 'single' && styles.inputFieldDisabled
        ]}
        onPress={() => setShowRepetitionPicker(true)}
        disabled={form.editOption === 'single'}
      >
        <Text>
          {form.repetition === 'Custom'
            ? `Custom (${form.customFrequency === 'weekly' ? 'Weekly' : 'Every Two Weeks'})`
            : form.repetition}
        </Text>
        {form.editOption !== 'single' && (
          <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
        )}
      </TouchableOpacity>

      {showRepetitionWarning && (
        <Text style={styles.warningText}>
          Repetition pattern has been updated due to date change
        </Text>
      )}

      {form.repetition === 'Custom' && form.editOption !== 'single' && (
        <TouchableOpacity
          style={styles.customRepetitionButton}
          onPress={() => setShowCustomRepetitionPicker(true)}
        >
          <Text style={styles.customRepetitionButtonText}>
            Configure Custom Repetition ({form.selectedDays.length} days selected)
          </Text>
        </TouchableOpacity>
      )}
    </>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={39} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}> {isSuggested ? "Edit Time" : "Edit Activity"}</Text>
          <View style={styles.placeholder} />
        </View>

        <CustomAlert message={alertMessage} isVisible={isAlertVisible} type={alertType} />

        <View style={styles.contentContainer}>
          {!isSuggested && activity?.repetition !== 'never' && (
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
                  ]}>
                    This Activity Only
                  </Text>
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
                  ]}>
                    From This Onwards
                  </Text>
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
                  ]}>
                    All Activities
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

        {!isSuggested && (
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.descriptionInput,
                isSuggested && styles.inputFieldDisabled
              ]}
              placeholder="Description..."
              value={form.description}
              onChangeText={(text) => {
                if (!isSuggested) {
                setForm(prev => ({ ...prev, description: text }));
                setCharCount(text.length);
                }
              }}
              multiline
              maxLength={225}
              editable={!isSuggested}
            />
            <Text style={styles.charCount}>{charCount} / 225</Text>
          </View>
        )}

          <Text style={styles.fieldLabel}>Category*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.category && styles.inputError, isSuggested && styles.inputFieldDisabled]}
            onPress={() => setShowCategoryPicker(true)}
            disabled={isSuggested}
          >
            <Text>{form.category.charAt(0).toUpperCase() + form.category.slice(1)}</Text>
            {!isSuggested && (
            <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
            )}
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>Date*</Text>
          {!isSuggested && (
            <TouchableOpacity
              style={[styles.inputField, formErrors.date && styles.inputError]}
              onPress={() => showPicker('date')}
            >
              <Text>{dayjs(form.date).format('YYYY-MM-DD')}</Text>
              <MaterialIcons name="calendar-today" size={20} color="#666" />
            </TouchableOpacity>
          )}

          <Text style={styles.fieldLabel}>Start Time*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.start_time && styles.inputError]}
            onPress={() => showPicker('start_time')}
          >
            <Text>{dayjs(form.start_time).format('HH:mm')}</Text>
            <MaterialIcons name="access-time" size={20} color="#666" />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>End Time*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.end_time && styles.inputError]}
            onPress={() => showPicker('end_time')}
          >
            <Text>{dayjs(form.end_time).format('HH:mm')}</Text>
            <MaterialIcons name="access-time" size={20} color="#666" />
          </TouchableOpacity>

          {!isSuggested && form.editOption !== 'single' && renderRepetitionSection()}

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
                <ActivityIndicator size="small" color="white" />
                <Text style={[styles.saveButtonText, styles.loadingText]}>Saving Changes...</Text>
              </View>
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>

        {(showDatePicker || showStartTimePicker || showEndTimePicker) && (
          <DateTimePicker
            value={
              dateType === 'date'
                ? form.date
                : dateType === 'start_time'
                  ? form.start_time
                  : form.end_time
            }
            mode={dateType === 'date' ? 'date' : 'time'}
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
                {categoryOptions.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={styles.radioOption}
                    onPress={() => {
                      setForm(prev => ({ ...prev, category: cat }));
                      setFormErrors(prev => ({ ...prev, category: false }));
                      setShowCategoryPicker(false);
                    }}
                  >
                    <View style={styles.radioCircle}>
                      {form.category === cat && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.radioText}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          </Modal>
        )}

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
      </ScrollView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  inputFieldDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },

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
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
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
    backgroundColor: '#0D6a93',
    borderColor: '#0D6a93',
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
    borderColor: '#023066',
    borderWidth: 1,
  },
  inputFieldDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },
  warningText: {
    color: '#ff9800',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 15,
    marginLeft: 5,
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
    borderColor: '#0D6a93',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0D6a93',
  },
  radioText: {
    fontSize: 16,
  },
  customRepetitionButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0D6a93',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
  },
  customRepetitionButtonText: {
    color: '#0D6a93',
    textAlign: 'center',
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
    backgroundColor: '#0D6a93',
    borderColor: '#0D6a93',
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
    backgroundColor: '#0D6a93',
    borderColor: '#0D6a93',
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
  },
  dayTextSelected: {
    color: '#fff',
  },
  doneButton: {
    backgroundColor: '#0D6a93',
    padding: 10,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  
  saveButton: {
    backgroundColor: '#0D6a93',
    borderWidth: 2,
    borderColor: '#1282a2',
    borderRadius: 25,
    padding: 7,
    margin: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '500',
    color: 'white',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginLeft: 8,
  }
});

export default EditActivityModal;