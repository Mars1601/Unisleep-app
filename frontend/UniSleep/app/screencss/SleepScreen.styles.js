import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f7f7f7" },
  dateText: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15},
  item: { height: 85, padding: 20, marginVertical: 8, backgroundColor: "#fff", borderRadius: 8, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2, },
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
    marginTop: 80,
  }
});

export default styles;