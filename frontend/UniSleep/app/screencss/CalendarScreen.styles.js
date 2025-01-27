import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  selectedDate: {
    marginTop: 20,
    fontSize: 16,
    color: '#6200ee',
  },
  addButton: {
    position: 'absolute', // Posiziona il pulsante in modo assoluto
    bottom: 20, // Distanza dal fondo dello schermo
    right: 20, // Distanza dal lato destro dello schermo
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ccc', // Colore predefinito per il pulsante disabilitato
  },
  addButtonActive: {
    backgroundColor: '#6200ee', // Colore del pulsante abilitato
  },
  addButtonText: {
    fontSize: 30,
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default styles;
