import { StyleSheet } from 'react-native';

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
    backgroundColor: '#0D6a93',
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
  showMessageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)", // Sfondo scuro semi-trasparente
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  showMessageText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    padding: 20,
  },  
});

export default styles;
