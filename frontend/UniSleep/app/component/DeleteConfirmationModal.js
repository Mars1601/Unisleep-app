import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const DeleteConfirmationModal = ({ 
  visible, 
  onClose, 
  onConfirm, 
  activity,
  isSuggested = false
}) => {
  const [deleteOption, setDeleteOption] = useState('single');
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Check if this is a repeated activity
  const isRepeated = activity?.repetition && activity.repetition !== 'never';
  
  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      if (isRepeated && deleteOption !== 'single') {
        // For repeated activities, pass the deletion option to the API
        await onConfirm(activity.id, deleteOption);
      } else {
        // For single activities or "this instance only" option
        await onConfirm(activity.id);
      }
      onClose();
    } catch (error) {
      console.error('Error deleting activity:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
            <View style={styles.modalContent}>
              <View style={styles.headerContainer}>
                <Text style={styles.title}>Delete Activity</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <MaterialIcons name="close" size={24} color="#636e72" />
                </TouchableOpacity>
              </View>
              
              {isRepeated && !isSuggested ? (
                // Options for repeated activities
                <View style={styles.optionsContainer}>
                  <Text style={styles.confirmText}>
                    This is a repeated activity. What would you like to delete?
                  </Text>
                  
                  <TouchableOpacity 
                    style={[styles.optionButton, deleteOption === 'single' && styles.selectedOption]}
                    onPress={() => setDeleteOption('single')}
                  >
                    <View style={styles.radioCircle}>
                      {deleteOption === 'single' && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.optionText}>This activity only</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.optionButton, deleteOption === 'from-this' && styles.selectedOption]}
                    onPress={() => setDeleteOption('from-this')}
                  >
                    <View style={styles.radioCircle}>
                      {deleteOption === 'from-this' && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.optionText}>This and all future occurrences</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.optionButton, deleteOption === 'week' && styles.selectedOption]}
                    onPress={() => setDeleteOption('week')}
                  >
                    <View style={styles.radioCircle}>
                      {deleteOption === 'week' && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.optionText}>All occurrences this week</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.optionButton, deleteOption === 'month' && styles.selectedOption]}
                    onPress={() => setDeleteOption('month')}
                  >
                    <View style={styles.radioCircle}>
                      {deleteOption === 'month' && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.optionText}>All occurrences this month</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.optionButton, deleteOption === 'all' && styles.selectedOption]}
                    onPress={() => setDeleteOption('all')}
                  >
                    <View style={styles.radioCircle}>
                      {deleteOption === 'all' && <View style={styles.radioSelected} />}
                    </View>
                    <Text style={styles.optionText}>All occurrences</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                // Simple confirmation for non-repeated activities
                <Text style={styles.confirmText}>
                  Are you sure you want to delete this activity?
                </Text>
              )}
              
              <View style={styles.buttonsContainer}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={onClose}
                  disabled={isDeleting}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.deleteButton} 
                  onPress={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '90%',
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2d3436',
  },
  closeButton: {
    padding: 4,
  },
  confirmText: {
    fontSize: 16,
    color: '#2d3436',
    marginBottom: 20,
    lineHeight: 22,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedOption: {
    backgroundColor: '#f9f9f9',
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#0D6a93',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0D6a93',
  },
  optionText: {
    fontSize: 16,
    color: '#2d3436',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  cancelButton: {
    borderColor: '#023066',
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  deleteButton: {
    borderColor: '#023066',
    backgroundColor: '#023066',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#2d3436',
    fontSize: 16,
    fontWeight: '500',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default DeleteConfirmationModal;