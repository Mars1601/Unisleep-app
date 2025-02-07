import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    backgroundColor: '#f8f9fa', 
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#6200ee', 
    marginBottom: 15, 
    textAlign: 'center',
  },
  item: { 
    width: '90%', 
    padding: 15, 
    borderRadius: 10, 
    backgroundColor: 'white', 
    marginVertical: 10, 
    alignSelf: 'center',
    alignItems: 'center',
  },
  time: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  name: {
    fontSize: 16,
    color: '#555',
    marginTop: 5,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#777',
  },
  noActivityText: {
    fontSize: 16, 
    color: '#999', 
    fontStyle: 'italic',
    textAlign: 'center',
  },
  loadingIndicator: {
    marginVertical: 20,
  },
});

export default styles;
