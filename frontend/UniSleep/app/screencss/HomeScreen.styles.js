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
  feedbackButton: {
    backgroundColor: "#6200ee", // Viola intenso
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25, // Bordo arrotondato
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5, // Ombra per Android
  },
  feedbackButtonText: {
      color: "#FFFFFF", // Testo bianco
      fontSize: 16,
      fontWeight: "bold",
      textTransform: "uppercase",
      letterSpacing: 1, // Migliora leggibilità
  },
  nofeedbackText: {
    textAlign: 'center',
    fontSize: 14,  // Ridotto rispetto a prima
    color: '#555',  // Grigio scuro per un aspetto più neutro
    fontWeight: 'normal', // Non in grassetto per renderlo meno invasivo
    backgroundColor: '#f5f5f5', // Grigio chiaro per mantenere la leggibilità senza essere troppo evidente
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
    marginBottom: 8,
    width: '85%', // Leggermente più stretto per integrarsi meglio nel layout
    alignSelf: 'center'
},
messageContainer: {
  position: "absolute",
  top: "70%",  
  left: "10%", 
  right: "10%",
  backgroundColor: "rgba(0, 0, 0, 0.8)", 
  padding: 20,
  borderRadius: 10,
  alignItems: "center",
  justifyContent: "center",
  zIndex: 10, 
},
messageText: {
  fontSize: 20,
  fontWeight: "bold",
  color: "white",
  textAlign: "center",
},
createRoutineButton: {
  marginTop: 20,
  backgroundColor: "#6200ee",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
  width: "80%",
  alignSelf: "center",
},
createRoutineButtonText: {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
},

deleteRoutineButton: {
  marginTop: 20,
  backgroundColor: "#d32f2f",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
  width: "80%",
  alignSelf: "center",
},
deleteRoutineButtonText: {
  color: "#fff",
  fontSize: 18,
  fontWeight: "bold",
},

});

export default styles;
