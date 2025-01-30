import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#f7f7f7" },
  dateText: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15},
  item: { padding: 20, marginVertical: 8, backgroundColor: "#fff", borderRadius: 15 },
  suggested: { backgroundColor: "#e0e0e0" },
  time: { fontSize: 20, fontWeight: "bold", marginBottom: 5 },
  name: { fontSize: 15, color: "#333" },
  currentTimeLine: {
    position: "absolute",
    top:150,
    left: 10,
    right: 10,
    backgroundColor: "rgba(255, 0, 0, 0.5)",
    height: 2
  }
});

export default styles;