import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  fieldContainer: {
    flexDirection: 'row', // Disposizione orizzontale di label e value
    justifyContent: 'space-between', // Distribuisce lo spazio tra label e value
    alignItems: 'center', // Allinea verticalmente al centro
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1, // Occupa una parte dello spazio disponibile
  },
  value: {
    fontSize: 16,
    color: '#555',
    flex: 2, // Occupa più spazio rispetto al label
    textAlign: 'right', // Allinea il valore a destra
  },
});

export default styles;
