import { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ImageBackground } from "react-native";
import styles from "../screencss/FeedbackScreen.styles";
import API from "../API.mjs";
const FeedbackPage = ({ setShowFeedback, setFeedbackMessageVisible }) => {
    const questions = [
        "1. In the morning do you feel rested and ready to face the day?",
        "2. How satisfied you feel with your average hours of sleep?",
        "3. Do you fall asleep easily?",
        "4. How do you feel after the power naps?",
        "5. During the various tasks of the day, are you able to stay focused on what you are doing?",
        "6. Does the sleep routine proposed by the application generally meet your habits and needs?",
        "7. Was the app helpful in keeping track of your daily sleep hours?",
        
    ];
    const [ratings, setRatings] = useState(Array(questions.length).fill(0));
    const [showIntro, setShowIntro] = useState(true);
    const [showMessage, setShowMessage] = useState(false);
    const handleRating = (index, value) => {
        const newRatings = [...ratings];
        newRatings[index] = newRatings[index] === value ? 0 : value;
        setRatings(newRatings);
    };

    const handleSubmit = async () => {
        try {
          await API.addFeedback(ratings);
          const config = await API.getConfiguration();
      
          await API.editConfiguration({
            power_nap_notification: config.power_nap_notification,
            feedback_notification: 0,
          });
      
          setShowFeedback(false); // Chiude la schermata
      
          // Mostra il messaggio in Home
          setTimeout(() => {
            if (typeof setFeedbackMessageVisible === 'function') {
              setFeedbackMessageVisible(true);
              setTimeout(() => {
                setFeedbackMessageVisible(false);
              }, 2000); // Nascondi dopo 2s
            }
          }, 100);
      
        } catch (error) {
          console.error("Errore nel submit:", error);
        }
    };
    
    return(
        
        <View style={styles.container}>
            {showMessage ? (
                    <View style={styles.messageContainer}>
                        <Text style={styles.messageText}>Thank you for your feedback!</Text>
                    </View>
                ) : (showIntro ? (
                    <ImageBackground 
                        source={require('../../assets/images/BackGround.jpg')} 
                        style={styles.background}
                        resizeMode="cover" // o 'contain', 'stretch', 'repeat'
                    >
                        <TouchableOpacity style={styles.closeButton} onPress={async () => {
                            try {
                                const config = await API.getConfiguration();
                                await API.editConfiguration({
                                power_nap_notification: config.power_nap_notification,
                                feedback_notification: 0,
                                });
                                setShowFeedback(false);
                            } catch (error) {
                                console.error("Error updating config on close:", error);
                            }
                            }}>
                            <Text style={styles.closeButtonText}>X</Text>
                        </TouchableOpacity>
                        <View style={styles.contentContainer}>
                            <View style={styles.feedbackBox}>
                                <Text style={[styles.headerText, { fontSize: 20, marginBottom: 40, color: "#000", textAlign: "center" }]}>
                                Would you like to compile your weekly feedback?
                                </Text>
                                <View style={styles.buttonContainer}>
                                <TouchableOpacity
                                    style={[styles.navButton]}
                                    onPress={async () => {
                                    try {
                                        const config = await API.getConfiguration();
                                        await API.editConfiguration({
                                        power_nap_notification: config.power_nap_notification,
                                        feedback_notification: 0,
                                        });
                                        setShowFeedback(false);
                                    } catch (error) {
                                        console.error("Error updating config on remind later:", error);
                                    }
                                    }}
                                >
                                    <Text style={styles.navButtonText}>Remind me later</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.navButton1]}
                                    onPress={() => setShowIntro(false)} 
                                >
                                    <Text style={[styles.navButtonText, ]}>Yes</Text>
                                </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </ImageBackground>
                  ) : (
        
            <ImageBackground 
                    source={require('../../assets/images/BackGround.jpg')} 
                    style={styles.background}
                    resizeMode="cover" // o 'contain', 'stretch', 'repeat'
                >
                <TouchableOpacity style={styles.closeButton} onPress={async()=>{
                    try{
                        const config = await API.getConfiguration();
                        await API.editConfiguration({
                            "power_nap_notification": config.power_nap_notification,
                            "feedback_notification": 0
                        })
                        setShowFeedback(false)
                    }catch (error) {
                        console.error("Error fetching config:", error);
                    }
                }}   
            >
                    <Text style={styles.closeButtonText}>X</Text>
                </TouchableOpacity>
    
                <ScrollView style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.headerText}>Feedback</Text>
                        <View style={styles.placeholder} />
                    </View>
                    <View style={styles.contentContainer}>
                    <View style={styles.questionCard}>
                    {questions.map((question, index) => (
                        <View key={index}>
                            <View key={index} style={styles.questionContainer}>
                                <Text style={styles.questionText}>{question}</Text>
                                <View style={styles.emojiContainer}>
                                    {[1,2,3,4,5].map((level) => {
                                        const emoji = ["😞","😕","😐","😊","😍"][level - 1];
                                        return (
                                        <TouchableOpacity key={level} onPress={() => handleRating(index, level)}>
                                            <Text style={[
                                            styles.star,
                                            { opacity: ratings[index] === level ? 1 : 0.4 }
                                            ]}>
                                            {emoji}
                                            </Text>
                                        </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>
                            {index < questions.length - 1 && <View style={styles.divider} />}
                        </View>
                    ))}
                    <TouchableOpacity onPress={handleSubmit} style={styles.button}>
                        <Text style={styles.buttonText}>Send</Text>
                    </TouchableOpacity>
                    </View>
                    </View>
                </ScrollView>
            </ImageBackground> 
        ))}
                  
            
        </View>
    )
}

export default FeedbackPage;