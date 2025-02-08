import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Button, Dimensions} from 'react-native';
import styles from '../screencss/HomeScreen.styles';
import API from '../API.mjs';
import moment from 'moment';
import Svg, { Circle } from 'react-native-svg';

const HomeScreen = () => {
    const [currentActivity, setCurrentActivity] = useState(null);
    const [nextActivity, setNextActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [info, setInfo] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);

    const tutorialSteps = [
        { id: '1', text: 'Benvenuto in UniSleep! Questa app ti aiuta a monitorare il tuo sonno e le tue attività giornaliere.' },
        { id: '2', text: 'Nella schermata principale puoi vedere la tua qualità del sonno e le attività in corso.' },
        { id: '3', text: 'Nella schermata calendario ti appariranno le tue attività ordinate per giorno.' },
        { id: '4', text: 'Puoi aggiungere nuove attività premendo il pulsante + in basso a destra.' },
        { id: '5', text: 'Per vedere informazioni dettagliate su un’attività basta toccarla nella lista.' },
        { id: '6', text: 'Ora sei pronto per usare UniSleep!' }
    ];

    const quality = 70;

    const fetchActivities = async () => {
        try {
            const current = await API.getCurrentActivity();
            const next = await API.getNextActivity();
            setCurrentActivity(current);
            setNextActivity(next);
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
        const interval = setInterval(fetchActivities, 60000);
        return () => clearInterval(interval);
    }, []);

    const radius = 50;
    const strokeWidth = 8;
    const circumference = 2 * Math.PI * radius;
    const progress = (quality / 100) * circumference;

    // 🔹 Se info è true, mostra solo la schermata tutorial
    if (info) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Tutorial</Text>
                <Button title="x" onPress={() => {setInfo(false); setStepIndex(0)}}></Button>
                <View style={styles.tutorialBox}>
                    <Text style={styles.tutorialText}>{tutorialSteps[stepIndex].text}</Text>
                </View>
                <View style={styles.buttonContainer}>
                    {stepIndex > 0 && (
                        <Button title="<" onPress={() => setStepIndex(stepIndex - 1)} />
                    )}
                    {stepIndex < tutorialSteps.length - 1 ? (
                        <Button title=">" onPress={() => setStepIndex(stepIndex + 1)} />
                    ) : (
                        <Button title="Fine" onPress={() => {setInfo(false); setStepIndex(0)}} />
                    )}
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Today Sleep Quality</Text>

            {/* Bottone ? per mostrare Info */}
            <Button title="?" style={styles.button} onPress={() => setInfo(true)} />

            {/* Cerchio della qualità del sonno */}
            <View style={styles.circleContainer}>
                <Svg width="120" height="120" viewBox="0 0 120 120">
                    {/* Cerchio di sfondo */}
                    <Circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke="#E0E0E0"
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    {/* Cerchio progressivo */}
                    <Circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke="#6200ee"
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference - progress}
                        strokeLinecap="round"
                        rotation="-90"
                        origin="60,60"
                    />
                </Svg>
                <Text style={styles.sleepQuality}>{quality}</Text>
            </View>

            {/* Attività Corrente */}
            <Text style={styles.title}>Current Activity</Text>
            <View style={styles.item}>
                {loading ? (
                    <ActivityIndicator size="large" color="#6200ee" style={styles.loadingIndicator} />
                ) : currentActivity && currentActivity.category ? (
                    <>
                        <Text style={styles.time}>
                            {moment(currentActivity.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} - 
                            {moment(currentActivity.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
                        </Text>
                        <Text style={styles.name}>
                            {currentActivity.category.replace("_", " ").replace(/^./, (char) => char.toUpperCase())}
                            {currentActivity.description && (
                                <Text style={styles.description}>: {currentActivity.description.trim()}</Text>
                            )}
                        </Text>
                    </>
                ) : (
                    <Text style={styles.noActivityText}>No current activity</Text>
                )}
            </View>

            {/* Prossima Attività */}
            <Text style={styles.title}>Next Activity</Text>
            <View style={styles.item}>
                {loading ? (
                    <ActivityIndicator size="large" color="#6200ee" style={styles.loadingIndicator} />
                ) : nextActivity && nextActivity.category ? (
                    <>
                        <Text style={styles.time}>
                            {moment(nextActivity.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} - 
                            {moment(nextActivity.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
                        </Text>
                        <Text style={styles.name}>
                            {nextActivity.category.replace("_", " ").replace(/^./, (char) => char.toUpperCase())}
                            {nextActivity.description && (
                                <Text style={styles.description}>: {nextActivity.description.trim()}</Text>
                            )}
                        </Text>
                    </>
                ) : (
                    <Text style={styles.noActivityText}>No next activity</Text>
                )}
            </View>
        </View>
    );
};

export default HomeScreen;
