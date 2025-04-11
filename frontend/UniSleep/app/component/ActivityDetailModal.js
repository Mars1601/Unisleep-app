import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import EditActivityModal from './EditActivityModal'
import DeleteConfirmationModal from './DeleteConfirmationModal';
const ActivityDetailModal = ({
  visible,
  activity,
  onClose,
  onEdit,
  onDelete,
  isSuggested,
  isSleepingTime,
}) => {

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const handleEditPress = () => {
    setEditModalVisible(true);
  };
  const handleDeletePress = () => {
    setDeleteModalVisible(true);
  };

  const handleEditSubmit = async (updatedActivity) => {
    try {
      await onEdit(updatedActivity);
      setEditModalVisible(false);
      onClose(); // Chiude ActivityDetailModal solo se onEdit ha successo
    } catch (error) {
      // Non chiudere i modal in caso di errore
      throw error;
    }
  };

  const handleDeleteConfirm = async (id, deleteOption = null) => {
    try {
      if (activity?.repetition && activity.repetition !== 'never' && deleteOption) {
        // For repeated activities with specified option
        await onDelete(id, deleteOption);
      } else {
        // For single activities or suggested activities
        await onDelete(id);
      }
      setDeleteModalVisible(false);
      onClose();
    } catch (error) {
      console.error('Error deleting activity:', error);
      throw error;
    }
  };


  if (!activity) return null;

  return (
    <>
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
                {/* Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Activity Details</Text>
                  <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <MaterialIcons name="close" size={24} color="#636e72" />
                  </TouchableOpacity>
                </View>

                {/* Content */}
                <ScrollView style={styles.detailsContainer}>
                  {!isSuggested && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Description</Text>
                      <Text style={styles.detailValue}>
                        {activity.description || 'No description'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Category</Text>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>{activity.category === "sleeping_time" ? (
                        "🛌 Sleeping Time"
                      ) : activity.category === "power_nap" ? (
                        "💤 Power Nap")
                        : activity.category === "recovery_sleep" ? (
                          "💤 Recovery Sleep")
                          : activity.category === "relaxing_drink" ? (
                            "🍵 Relaxing Drink")
                            : activity.category === "energy_drink" ? (
                              "⚡ Energy Drink")
                              : activity.category === "coffee" ? (
                                "☕ Coffee")
                                : activity.category === "study" ? (
                                  "📚 Study")
                                  : activity.category === "sport" ? (
                                    "🏋️‍♂️ Sport")
                                    : activity.category === "meal" ? (
                                      "🍽️ Meal")
                                      : activity.category === "lecture" ? (
                                        "📖 Lecture")
                                        : activity.category === "leisure" ? (
                                          "🎮 Leisure")
                                          : activity.category === "other" ? (
                                            "📝 Other")
                                            : " Wake-up Time"}

                      </Text>
                    </View>
                  </View>


                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>
                      {dayjs(activity.startTime).format('DD MMMM YYYY')}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Time</Text>
                    <Text style={styles.detailValue}>{activity.time}</Text>
                  </View>

                  {!isSuggested && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Repetition</Text>
                      <Text style={styles.detailValue}>
                        {activity.repetition || 'No repetition'}
                      </Text>
                    </View>
                  )}
                </ScrollView>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={handleEditPress}
                  >
                    <MaterialIcons name="edit" size={20} color="white" />
                    <Text style={[styles.actionButtonText, styles.editButtonText]}>
                      Edit
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton, isSleepingTime && styles.disabledButton]}
                    onPress={handleDeletePress}
                    disabled={isSleepingTime}
                  >
                    <MaterialIcons name="delete" size={20} color={isSleepingTime ? "#999" : "white"} />
                    <Text style={[styles.actionButtonText, styles.deleteButtonText, isSleepingTime && styles.disabledButtonText]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      {activity && (
        <EditActivityModal
          visible={editModalVisible}
          activity={activity}
          onClose={() => setEditModalVisible(false)}
          onSubmit={handleEditSubmit}
          isSuggested={isSuggested}
        />
      )}
      {activity && (
        <DeleteConfirmationModal
          visible={deleteModalVisible}
          activity={activity}
          onClose={() => setDeleteModalVisible(false)}
          onConfirm={handleDeleteConfirm}
          isSuggested={isSuggested}
        />
      )}

    </>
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
    borderRadius: 20,
    width: Dimensions.get('window').width * 0.9,
    maxHeight: Dimensions.get('window').height * 0.8,
    padding: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2d3436',
  },
  closeButton: {
    padding: 5,
  },
  detailsContainer: {
    marginBottom: 20,
  },
  detailRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    color: '#636e72',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#2d3436',
  },
  categoryBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontSize: 14,
    color: '#636e72',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    borderWidth: 1,
    flex: 0.48,
  },
  actionButtonText: {
    fontSize: 16,
    marginLeft: 8,
  },
  editButton: {
    borderColor: '#0D6a93',
    backgroundColor: '#0D6a93',
  },
  deleteButton: {
    borderColor: '#023066',
    backgroundColor: '#023066',
  },
  editButtonText: {
    color: 'white',
  },
  deleteButtonText: {
    color: 'white',
  },
  disabledButton: {
    borderColor: '#999',
    backgroundColor: '#trasparent',
  },
  disabledButtonText: {
    color: '#999',
  },
});

export default ActivityDetailModal;