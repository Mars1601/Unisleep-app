import { StyleSheet,Dimensions } from 'react-native';

const styles = StyleSheet.create({
  safeArea: {
      flex: 1,
      backgroundColor: 'white',
  },
  headerContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      overflow: 'hidden',
      zIndex: 100,
      backgroundColor: 'transparent',
  },
  parallaxImage: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: Dimensions.get('window').width,
      height: 200,
      zIndex: 50,
      resizeMode: 'cover',
      opacity: 0.9,
  },
  logoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      justifyContent: 'flex-start',
  },
  logo: {
      marginRight: 10,
  },
  headerText: {
      marginTop: 20,
      marginBottom: 80,
      zIndex: 1000,
      color: 'white',
      fontWeight: 'bold',
  },
  scrollView: {
      zIndex:1000,
      backgroundColor: 'transparent',
      flex: 1,
      marginTop: 80,
  },
  contentContainer: {
      paddingBottom: 32,
  },
  cardContainer: {
      top: -30,
      padding: 16,
      width: '100%',
      backgroundColor: 'white',
      borderRadius: 15,        
     
  },
  container: {
    flex: 1, 
    backgroundColor: '#f8f9fa', 
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  messageContainer: {
      bottom: 0,
      marginTop: 20,
      position: 'absolute',
      width: '90%',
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
  title: {
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#6200ee', 
    marginBottom: 15, 
    textAlign: 'center',
  },
  circleContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      marginVertical: 10,
  },
  sleepQuality: {
      position: 'absolute',
      fontSize: 22,
      fontWeight: 'bold',
      color: '#6200ee',
  },
  item: { 
    width: '90%', 
    padding: 15, 
    borderRadius: 10, 
    backgroundColor: 'white', 
    shadowOpacity: 0.3,
    marginVertical: 10, 
    alignSelf: 'center',
    alignItems: 'center',
    elevation: 5,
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
    alignSelf: 'center',
    alignItems: 'center',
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
    marginTop: 100,
    position: 'absolute',
    top: 0,
    right: 0,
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
  tutorialBox: {
    width: '90%',
    padding: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
},
  tutorialTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: '#6200ee',
      marginBottom: 12,
      textAlign: 'center',
  },
  tutorialText: {
    fontSize: 18,
    textAlign: 'center',
},
  buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '80%',
  }
  ,
  navButton: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6200ee',
},
  navButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '500',
  },
  disabledButton: {
      backgroundColor: '#D1C4E9',
  },
  finishButton: {
      backgroundColor: '#4CAF50',
  },
  infoButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 1000,
    width: 40,
    height: 40,
  },
  infoButtonText: {
    fontSize: 20,
    color: '#6200ee',
  },
});

export default styles;