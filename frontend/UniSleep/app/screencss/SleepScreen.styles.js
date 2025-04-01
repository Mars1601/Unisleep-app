import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f7f7f7" },
  dateText: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15},
  item: { height: 85, padding: 20, marginVertical: 8, backgroundColor: "#fff", borderRadius: 8, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2, 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',},
  suggested: { backgroundColor: "#e0e0e0" },
  pastActivity: { opacity: 0.5 },
  time: { fontSize: 20, fontWeight: "bold", marginBottom: 3 },
  name: { fontSize: 15, color: "#333"},
  description: { fontSize: 16, color: "#333", marginBottom: 3, fontWeight: "800" },
  currentTimeLine: {
    position: "absolute",
    top:150,
    left: 10,
    right: 10,
    backgroundColor: "rgba(255, 0, 0, 0.5)",
    height: 2,
    marginTop: 70,
  },
  messageContainer: {
    bottom: 0,
    marginTop: 20,
    position: 'absolute',
    width: '100%',
    zIndex: 3000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Colore nero trasparente
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    marginHorizontal: 20,
},
messageText: {
  fontSize: 20,
  fontWeight: "bold",
  color: "white",
  textAlign: "center",
},
itemContainer: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 12,
  borderBottomWidth: 1,
  borderBottomColor: '#eee',
},
rightSection: {
  marginLeft: 10,
  alignSelf: 'center',
},
leftSection: {
  flex: 1, // Questo fa espandere la sezione sinistra
},
statusButton: {
  backgroundColor: '#4285F4',
  paddingVertical: 6,
  paddingHorizontal: 12,
  borderRadius: 4,
},
statusButtonText: {
  color: 'white',
  fontSize: 14,
},
});

export default styles;