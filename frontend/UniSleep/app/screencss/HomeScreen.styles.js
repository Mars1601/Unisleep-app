import { StyleSheet } from 'react-native';
import { Dimensions } from 'react-native';
const styles = StyleSheet.create({
  container: {
    flex: 1, 
    backgroundColor: '#f8f9fa', 
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center'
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
  sleepCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 5,
    borderColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  sleepQuality: {
    position: 'absolute',
    fontSize: 26,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  circleContainer: {
    alignItems: 'center', // Centra il cerchio e il numero
    justifyContent: 'center',
    width: 120,
    height: 120,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
},

  infoButton: {
      marginRight: 15,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#6200ee',
      justifyContent: 'center',
      alignItems: 'center',
  },

  infoButtonText: {
      fontSize: 22,
      fontWeight: 'bold',
      color: '#fff',
  },

  tutorialContainer: {
      alignItems: 'center',
      padding: 20,
  },

  tutorialBox: {
      width: '90%',
      padding: 20,
      backgroundColor: '#f0f0f0',
      borderRadius: 10,
      alignItems: 'center',
      marginBottom: 20,
  },

  tutorialText: {
      fontSize: 18,
      textAlign: 'center',
  },

  buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '80%',
  },

  navButton: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#6200ee',
  },

  createRoutineButton: {
    backgroundColor: "#6200ee", 
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    width: "80%", 
  },
  createRoutineButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
  }

});

export default styles;
