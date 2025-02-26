import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import styles from "../screencss/FeedbackScreen.styles";
const FeedbackPage = () => {
    const questions = [
        "Do you wake up feeling rested and refreshed?",
        "How many hours of sleep do you usually get per night?",
        "How often do you experience difficulty falling asleep?",
        "How do you feel after power nap?",
        "How satisfied are you with our app?",
        "How easy was it to use?",
        "Would you recommend it to others?",
        
    ];
    const [ratings, setRatings] = useState(Array(questions.length).fill(0));

    const handleRating = (index, value) => {
        const newRatings = [...ratings];
        newRatings[index] = value;
        setRatings(newRatings);
    };

    const handleSubmit = () => {
        console.log("Thank you for your feedback!");
    };

    return(
        <ScrollView style={styles.container}>
            <TouchableOpacity style={styles.closeButton}>
                <Text style={styles.closeButtonText}>X</Text>
            </TouchableOpacity>
            <ScrollView>
                {questions.map((question, index) => (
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
                ))}
                <TouchableOpacity onPress={handleSubmit} style={styles.button}>
                    <Text style={styles.buttonText}>Send</Text>
                </TouchableOpacity>
            </ScrollView>
        </ScrollView>
    )
}

export default FeedbackPage;