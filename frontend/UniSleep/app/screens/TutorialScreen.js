import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from '../screencss/HomeScreen.styles';

const tutorialSteps = [
    'Welcome to UniSleep! This app helps you track your sleep and daily activities.',
    'On the main screen, you can view your sleep quality and ongoing activities.',
    'In the calendar screen, your activities will be displayed by day.',
    'You can add new activities by tapping the + button at the bottom right.',
    'To view detailed information about an activity, just tap it in the list.',
    'Now you are ready to use UniSleep!'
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
        <View style={styles.container}>
            <TouchableOpacity style={styles.closeTutorialButton} onPress={onFinish}>
                <Text style={styles.homeButtonText}>X</Text>
            </TouchableOpacity>

            <View style={styles.tutorialBox}>
                <Text style={styles.tutorialTitle}>Tutorial</Text>
                <Text style={styles.tutorialText}>{tutorialSteps[currentStep]}</Text>

                <View style={styles.buttonContainer}>
                    { currentStep > 0 && (
                        <TouchableOpacity style={styles.navButton} onPress={handleBack}>
                            <Text style={styles.navButtonText}>← Back</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.navButton} onPress={handleNext}>
                        <Text style={styles.navButtonText}>
                            {currentStep < tutorialSteps.length - 1 ? 'Next →' : 'Finish'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
    