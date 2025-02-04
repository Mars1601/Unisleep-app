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

  // Al montare del modal, se c'è un'attività, popoliamo il form
  useEffect(() => {
    if (visible && activity) {
      let repetitionValue = 'Never';
      let customFreq = 'weekly';
      let selectedDays = [];

      // Se activity.repetition non è 'never', analizziamo l'eventuale pattern
      if (activity.repetition !== 'never') {
        const parts = activity.repetition.split('-');
        if (parts.length > 1) {
          repetitionValue = 'Custom';
          customFreq = parts[0];
          selectedDays = parts.slice(1);
        } else {
          // Trova la chiave di repetitionOptions che combacia col valore di activity.repetition
          repetitionValue = Object.keys(repetitionOptions).find(
            (key) => repetitionOptions[key] === activity.repetition
          );
        }
      }

      // Parso l'orario dal campo activity.time (HH:mm-HH:mm)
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
        selectedDays,
        editOption: 'single'
      });

      setCharCount(activity.description?.length || 0);
    }
  }, [visible, activity]);

  // Alert per messaggi d'errore / successo
  const showAlert = (message, type = 'error') => {
    setAlertMessage(message);
    setAlertType(type);
    setIsAlertVisible(true);
    setTimeout(() => {
      setIsAlertVisible(false);
      setAlertMessage('');
    }, 3000);
  };

  // Quando l'utente clicca su 'Save Changes'
  const handleSubmit = async () => {
    const newErrors = {
      category: !form.category,
      date: !form.date,
      start_time: !form.start_time,
      end_time: !form.end_time
    };

    // Se repetiton è Custom, ma non ci sono giorni selezionati
    if (form.repetition === 'Custom' && form.selectedDays.length === 0) {
      showAlert('Please select at least one day for custom repetition');
      return;
    }

    // Verifica che la data non sia passata
    const selectedDate = dayjs(form.date).startOf('day');
    const currentDate = dayjs().startOf('day');

    if (selectedDate.isBefore(currentDate)) {
      newErrors.date = true;
      setFormErrors(newErrors);
      showAlert('Cannot select a past date');
      return;
    }

    // Creazione date complete per il confronto dell'ora
    const startDateTime = dayjs(form.date)
      .hour(form.start_time.getHours())
      .minute(form.start_time.getMinutes());
    const endDateTime = dayjs(form.date)
      .hour(form.end_time.getHours())
      .minute(form.end_time.getMinutes());

    if (endDateTime.isBefore(startDateTime) || endDateTime.isSame(startDateTime)) {
      newErrors.end_time = true;
      newErrors.start_time = true;
      setFormErrors(newErrors);
      showAlert('End time must be after start time');
      return;
    }

    // Se repetiton è Custom, costruiamo la stringa
    let finalRepetition = form.repetition;
    if (form.repetition === 'Custom') {
      finalRepetition = `${form.customFrequency}-${form.selectedDays.sort().join('-')}`;
    } else {
      finalRepetition = repetitionOptions[form.repetition];
    }

    // Costruiamo l'oggetto da passare in onSubmit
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

  // Gestione del cambio data/ora dal picker
  const onDateChange = (event, selectedDateVal) => {
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);

    if (selectedDateVal) {
      switch (dateType) {
        case 'date':
          setForm((prev) => ({ ...prev, date: selectedDateVal }));
          setFormErrors((prev) => ({ ...prev, date: false }));
          break;
        case 'start_time':
          setForm((prev) => ({ ...prev, start_time: selectedDateVal }));
          setFormErrors((prev) => ({ ...prev, start_time: false }));
          break;
        case 'end_time':
          setForm((prev) => ({ ...prev, end_time: selectedDateVal }));
          setFormErrors((prev) => ({ ...prev, end_time: false }));
          break;
      }
    }
  };

  // Decide quale picker mostrare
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

  // Se l'attività non prevede ripetizione, non mostriamo EditOptions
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
            onPress={() =>
              setForm((prev) => ({ ...prev, editOption: 'single' }))
            }
          >
            <Text
              style={[
                styles.editOptionText,
                form.editOption === 'single' && styles.editOptionTextSelected
              ]}
            >
              This Activity Only
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.editOptionButton,
              form.editOption === 'from-this' && styles.editOptionSelected
            ]}
            onPress={() =>
              setForm((prev) => ({ ...prev, editOption: 'from-this' }))
            }
          >
            <Text
              style={[
                styles.editOptionText,
                form.editOption === 'from-this' && styles.editOptionTextSelected
              ]}
            >
              From This Onwards
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.editOptionButton,
              form.editOption === 'all' && styles.editOptionSelected
            ]}
            onPress={() =>
              setForm((prev) => ({ ...prev, editOption: 'all' }))
            }
          >
            <Text
              style={[
                styles.editOptionText,
                form.editOption === 'all' && styles.editOptionTextSelected
              ]}
            >
              All Activities
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={39} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Edit Activity</Text>
          <View style={styles.placeholder} />
        </View>

        <CustomAlert message={alertMessage} isVisible={isAlertVisible} type={alertType} />

        <View style={styles.contentContainer}>
          {renderEditOptions()}

          {/* Description */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.descriptionInput}
              placeholder="Description..."
              value={form.description}
              onChangeText={(text) => {
                setForm((prev) => ({ ...prev, description: text }));
                setCharCount(text.length);
              }}
              multiline
              maxLength={225}
            />
            <Text style={styles.charCount}>{charCount} / 225</Text>
          </View>

          {/* Category */}
          <Text style={styles.fieldLabel}>Category*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.category && styles.inputError]}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Text>{form.category.charAt(0).toUpperCase() + form.category.slice(1)}</Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
          </TouchableOpacity>
          {formErrors.category && (
            <Text style={styles.errorText}>Please select a category</Text>
          )}

          {/* Date */}
          <Text style={styles.fieldLabel}>Date*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.date && styles.inputError]}
            onPress={() => showPicker('date')}
          >
            <Text>{dayjs(form.date).format('YYYY-MM-DD')}</Text>
            <MaterialIcons name="calendar-today" size={20} color="#666" />
          </TouchableOpacity>
          {formErrors.date && (
            <Text style={styles.errorText}>Cannot select a past date</Text>
          )}

          {/* Start Time */}
          <Text style={styles.fieldLabel}>Start Time*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.start_time && styles.inputError]}
            onPress={() => showPicker('start_time')}
          >
            <Text>{dayjs(form.start_time).format('HH:mm')}</Text>
            <MaterialIcons name="access-time" size={20} color="#666" />
          </TouchableOpacity>
          {formErrors.start_time && (
            <Text style={styles.errorText}>Invalid or past start time</Text>
          )}

          {/* End Time */}
          <Text style={styles.fieldLabel}>End Time*</Text>
          <TouchableOpacity
            style={[styles.inputField, formErrors.end_time && styles.inputError]}
            onPress={() => showPicker('end_time')}
          >
            <Text>{dayjs(form.end_time).format('HH:mm')}</Text>
            <MaterialIcons name="access-time" size={20} color="#666" />
          </TouchableOpacity>
          {formErrors.end_time && (
            <Text style={styles.errorText}>End time must be after start time</Text>
          )}

          {/* Save Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSubmit}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>

        {/* DateTime Picker */}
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
          />
        )}

        {/* Category Picker */}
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
                      setForm((prev) => ({ ...prev, category: cat }));
                      setFormErrors((prev) => ({ ...prev, category: false }));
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
  errorText: {
    color: '#d32f2f',
    fontSize: 12,
    marginLeft: 5,
    marginBottom: 10,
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
