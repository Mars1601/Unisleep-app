import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ImageBackground} from 'react-native';
import styles from '../screencss/HomeScreen.styles';

const tutorialSteps = [
    {    
        text: 'Welcome to UniSleep! This app helps you track your sleep and daily activities.',
    },
    {
        text: 'On the main screen, you can view your sleep quality and ongoing activities.\nThe sleep quality is based on the data collected by the Smartwatch during the hours of sleep and on the duration of the rest.',
        image: require('../../assets/images/Screenshot_1744969004.png')
    },
    {
        text: 'In the calendar screen, your activities will be displayed by day.\nYou can add new activities by tapping the + button at the bottom right.',
        image: require('../../assets/images/WhatsApp Image 2025-04-19 at 10.33.27.jpeg')
    },
    {
        text: 'Fill in the details to create a new activity: description, time, date, category and repetition.',
        image: require('../../assets/images/Screenshot_1744969025.png')
    },
    {
        text: 'Tap on an activity to see its full details.\nFrom here, you can also edit or delete it using the buttons below.',
        image: require('../../assets/images/Screenshot_1744969014.png')
    },
    {
        text: 'The light blue activities are suggested by the app to improve your daily routine and sleep quality',
        image: require('../../assets/images/WhatsApp Image 2025-04-19 at 10.33.28.jpeg')
    },
    {
        text: 'Record each suggested activity as completed, partially done, or not done.',
        image: require('../../assets/images/Screenshot_1744971091.png')
    },
    {
        text: 'Now you are ready to use UniSleep!'
    }
];

export default function TutorialScreen({ onFinish }) {
    const [currentStep, setCurrentStep] = useState(0);

    const handleNext = () => {
        if (currentStep < tutorialSteps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onFinish();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    }

    return (
        <ImageBackground
        source={require('../../assets/images/BackGround.jpg')}
        style={styles.container}
        resizeMode="cover"
        >
            <TouchableOpacity style={styles.closeTutorialButton} onPress={onFinish}>
                <Text style={styles.homeButtonText}>X</Text>
            </TouchableOpacity>

            <View style={styles.tutorialBox}>
                <Text style={styles.tutorialTitle}>Tutorial</Text>
                {tutorialSteps[currentStep].image && (
                    <Image
                        source={tutorialSteps[currentStep].image}
                        style={styles.tutorialImage}
                        resizeMode="contain"
                    />
                )}
                <Text style={styles.tutorialText}>
                    {tutorialSteps[currentStep].text}
                </Text>

                <View style={styles.buttonContainer}>
                    { currentStep > 0 ? (
                        <TouchableOpacity style={styles.navButton} onPress={handleBack}>
                            <Text style={styles.navButtonText}>« Back</Text>
                        </TouchableOpacity> 
                    ) : (
                        <View style={styles.nav} /> 
                    )}
                    <TouchableOpacity style={styles.navButton1} onPress={handleNext}>
                        <Text style={styles.navButtonText}>
                            {currentStep < tutorialSteps.length - 1 ? 'Next »' : 'Finish'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ImageBackground>
    );
}
    