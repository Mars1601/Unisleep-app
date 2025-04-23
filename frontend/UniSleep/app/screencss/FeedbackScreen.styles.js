import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%', // Per Android aggiungi anche minHeight: '100%'
        minHeight: '100%',
        justifyContent: 'center',
        padding: 0,

      },
    container: {
        flex: 1,
        //padding: 20,
        //paddingTop: 40,
        backgroundColor: 'white',
    },
    contentContainer: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        paddingTop: 40,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

        paddingLeft: 50,
      },

    headerText: {
        fontSize: 35,
        fontWeight: '600',
        textAlign: 'center',
        color: 'white', // Viola come nel feedback screen
      },

    closeButton: {
        position: 'absolute',
        top: 8,
        right: 17,
        backgroundColor: 'transparent',
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 6,
        zIndex: 999,
        elevation: 5,
      },
    
    closeButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ffffff',
      },
      placeholder: {
        width: 30,
      },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 20,
    },

    questionCard: {
        backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
},

    questionContainer: {
        marginBottom: 10,
        padding: 5,
        marginTop: 10,
    },
    questionText: {
        fontSize: 18,
        marginBottom: 0,
    },
    emojiContainer: {
        flexDirection: "row", 
        gap: 10, 
        backgroundColor: "#f8f9fa",
        padding: 10,
        paddingTop: 0,
    },
    star: {
        fontSize: 27,
    },
    divider: {
        height: 2,
        backgroundColor: '#e0e0e0',
        marginVertical: 1,        
        marginHorizontal: 3,
      },
    button: {
        backgroundColor: "#0D6a93",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 20,
    },
    buttonText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
    closeButtonText: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#ffffff",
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
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        //gap: 15,
        width: '100%',
        paddingHorizontal: 10,
    },
    navButton: {
        marginTop: 15,
        borderRadius: 25,
        paddingVertical: 8,
        marginLeft: 10,
        marginRight: 10,
        paddingHorizontal: 30,
        fontWeight: 'bold',
        alignItems: 'center',
        backgroundColor: '#0D6a93',
    },
    navButton1: {
        marginTop: 15,
        fontSize: 15,
        paddingVertical: 8,
        marginRight: 10,
        paddingHorizontal: 35,
        borderRadius: 25,
        fontWeight: 'bold',
        alignItems: 'center',
        backgroundColor: '#023066',
    },
    navButtonText: {
        color: 'white',
        fontSize: 15,
        fontWeight: '500',
    },
    feedbackBox: {
        backgroundColor: 'white',
        padding: 24,
        borderRadius: 20,
        width: '90%',
        marginHorizontal: 30,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },
      
});

export default styles;