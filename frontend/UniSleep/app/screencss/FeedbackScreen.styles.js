import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 20,
    },
    questionContainer: {
        marginBottom: 20,
        marginTop: 10,
    },
    questionText: {
        fontSize: 18,
        marginBottom: 10,
    },
    starsContainer: {
        flexDirection: "row", 
        gap: 10, 
    },
    star: {
        fontSize: 24,
    },
    button: {
        backgroundColor: "#007bff",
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
    closeButton: {
        position: "absolute",
        top: 8, 
        right: 17, 
        backgroundColor: "#6200ee", 
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        zIndex: 999, 
        elevation: 5, 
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
});

export default styles;