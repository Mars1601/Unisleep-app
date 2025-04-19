import { StyleSheet,Dimensions } from 'react-native';

const styles = StyleSheet.create({
  safeArea: {
      flex: 1,
      backgroundColor: "white",

  },
  suggestedMark: {
    opacity: 100,
    width: 40,
    height: 30,
    position: 'absolute',
    right: -3,
    top: 4,
  },
 
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    zIndex: 100,
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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
    zIndex: 1000,
    marginLeft: 10,
    marginTop: 20,
    marginBottom: 80,
  },
  headerText: {
      marginTop: 20,
      marginBottom: 80,
      zIndex: 1000,
      color: 'white',
      fontWeight: 'bold',
      elevation: 20, // Ombra alternativa per Android
      textShadowColor: 'rgba(249, 249, 250, 0.45)',
      textShadowOffset: { width: 1, height: 2 },
      textShadowRadius: 40, // Ridotto per Android
      includeFontPadding: false,
      letterSpacing: 1,
  },
  scrollView: {
      zIndex:1000,
      backgroundColor: 'transparent',
      flex: 1,
      marginTop: 80,
  },
  contentContainer: {
      paddingBottom: 32
  },
  cardContainer: {
      top: -30,
      padding: 16,
      paddingTop: 50,
      width: '100%',
      backgroundColor: "white",
      borderRadius: 17,   
      marginBottom: 24,     
  },
  
  container: {
    flex: 1, 
    backgroundColor: 'transparent',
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
      backgroundColor: 'rgba(0, 0, 0, 0.5)', 
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      alignItems: 'center',
      marginHorizontal: 20,
  },
  line:{
    top: -31,
    borderColor: 'black',
    borderWidth: 0.2,
    zIndex: 1,
    width: '95%',
    height: 1,
    backgroundColor: 'black',
  },
  messageText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  title: {
    marginLeft: 20,
    paddingHorizontal: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'white',
    zIndex: 2,
    fontSize: 21, 
    fontWeight: 500, 
    color: 'Black', 
      
      includeFontPadding: false,
    marginBottom: 19, 
  },

  
  sleepQuality: {
      position: 'absolute',
      fontSize: 22,
      fontWeight: 'bold',
      color: '#F1E182',
  },
  noItem:{
    elevation: 0.3,
    height: 80,
    borderColor: '#E1EDF0',
    borderWidth: 1.5,
    width: '100%', 
    padding: 15, 
    borderRadius: 10, 
    backgroundColor: '#E1EDF0', 
    marginVertical: 10, 
    alignSelf: 'center',
    alignItems: 'center',
  },
  item: { 
    elevation: 0.3,
    height: 80,
    borderColor: 'black',
    borderWidth: 1.5,
    width: '100%', 
    padding: 15, 
    borderRadius: 10, 
    backgroundColor: 'white', 
    marginVertical: 10, 
  },

  suggested:{
    elevation: 0.3,
    height: 80,
    borderColor: 'black',
    borderWidth: 1.5,
    width: '100%', 
    padding: 15, 
    borderRadius: 10, 
    backgroundColor: '#C3DEE5',
    marginVertical: 10, 
  },


  time: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 6,
  },
  name: {
    fontSize: 12,
    color: '#212121',
  },
  description: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
  },
  noActivityText: {
    margin: 'auto',
    fontSize: 16, 
    color: '#999', 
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
    fontSize: 35,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },

   circleContainer: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 180,
    height: 180,
    position: 'relative',
    borderRadius: 100,
    backgroundColor: 'transparent',
    margin: 0,
    overflow: 'visible',
    padding: 0,
  },
  
  moonSvg: {
    position: 'absolute',
  },
  
  textBackground: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.6)', // Sfondo semitrasparente
  },
  
  sleepQuality: {
    position: 'absolute',
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    // Leggera ombra del testo per migliorare ancora la leggibilità
    textShadowColor: 'rgba(21, 20, 20, 0.8)',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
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
      position: 'absolute',
      top: '22',
      right: 4,
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },


  tutorialContainer: {
      alignItems: 'center',
      padding: 20,
  },
  feedbackButton: {
    marginTop: 20,
    backgroundColor: "#6200ee",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    width: "80%",
    alignSelf: "center",
  },
  feedbackButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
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
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
},
  tutorialTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#023066',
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
    marginTop: 15,
    marginRight: 15,
    borderRadius: 25,
    paddingVertical: 8,
    paddingHorizontal: 35,
    fontWeight: 'bold',
    alignItems: 'center',
    backgroundColor: '#0D6a93',
},
  navButton1: {
    marginTop: 15,
    marginLeft: -8,
    fontSize: 20,
    paddingVertical: 8,
    paddingHorizontal: 35,
    borderRadius: 25,
    fontWeight: 'bold',
    alignItems: 'center',
    backgroundColor: '#023066',
  },
  navButtonText: {
      color: 'white',
      fontSize: 18,
      fontWeight: '500',
  },
  disabledButton: {
      backgroundColor: '#D1C4E9',
  },
  finishButton: {
      backgroundColor: '#4CAF50',
  },
  
  infoButtonText: {
    fontSize: 20,
    color: '#6200ee',
  },
  closeTutorialButton: {
    position: 'absolute',
    top: 21, 
    right: 6,
    zIndex: 1000,
    backgroundColor: 'transparent', 
    width: 40,
    height: 40,
    borderRadius: 20, 
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
},
  homeButtonText: {
      color: 'white',
      fontSize: 20,
      fontWeight: 'bold',
      textAlign: 'center',
  },
  tutorialImage: {
    width: '100%',
    height: 300,
    marginVertical: 20,
    borderRadius: 12,
  },

});

export default styles;