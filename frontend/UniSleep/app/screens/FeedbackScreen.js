import { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ImageBackground } from "react-native";
import styles from "../screencss/FeedbackScreen.styles";
import API from "../API.mjs";
const FeedbackPage = ({setShowFeedback}) => {
    const questions = [
        "1. Do you wake up feeling rested and refreshed?",
        "2. How many hours of sleep do you usually get per night?",
        "3. How often do you experience difficulty falling asleep?",
        "4. How do you feel after power nap?",
        "5. How satisfied are you with our app?",
        "6. How easy was it to use?",
        "7. Would you recommend it to others?",
        
    ];
    const [ratings, setRatings] = useState(Array(questions.length).fill(0));
    const [showMessage, setShowMessage] = useState(false);
    const handleRating = (index, value) => {
        const newRatings = [...ratings];
        newRatings[index] = newRatings[index] === value ? 0 : value;
        setRatings(newRatings);
    };

    const handleSubmit = async () => {
        try {
            console.log("Ratings:", ratings);
            console.log("Type check:", ratings.map((r, i) => ({ i, value: r, type: typeof r })));
            await API.addFeedback(ratings);
            setShowMessage(true);
        
            const config = await API.getConfiguration();
            console.log("Config prima della modifica:", config);
        
            await API.editConfiguration({
                power_nap_notification: config.power_nap_notification,
                feedback_notification: 0,
            });
            setTimeout(() => {
                setShowMessage(false);
                setShowFeedback(false); 
            }, 1000);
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
                ) : (
            <>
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
                        <View style={styles.starsContainer}>
                            {[1,2,3,4,5].map((star)=> (
                                <TouchableOpacity key={star} onPress={() => handleRating(index,star)}>
                                    <Text style={styles.star}>
                                        {ratings[index] >= star ? "★" : "☆"}
                                    </Text>
                                </TouchableOpacity>
                            ))}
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
        </>
                )}
        </View>
    )
}

export default FeedbackPage;