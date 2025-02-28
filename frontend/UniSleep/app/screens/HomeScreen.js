import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import styles from '../screencss/HomeScreen.styles';
import API from '../API.mjs';
import moment from 'moment';
import Svg, { Circle } from 'react-native-svg';
import FeedbackPage from './FeedbackScreen';

const HomeScreen = ({ refresh, setRefresh, info, setInfo, isAuthenticated }) => {
    const [currentActivity, setCurrentActivity] = useState(null);
    const [nextActivity, setNextActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stepIndex, setStepIndex] = useState(0);
    const [feedback, setFeedback] = useState(false);
    const [creatingRoutine, setCreatingRoutine] = useState(false);
    const today = moment().format("YYYY-MM-DD")
    const [canGiveFeedback, setCanGiveFeedback] = useState(true);
    const tutorialSteps = [
        'Benvenuto in UniSleep! Questa app ti aiuta a monitorare il tuo sonno e le tue attività giornaliere.',
        'Nella schermata principale puoi vedere la tua qualità del sonno e le attività in corso.',
        'Nella schermata calendario ti appariranno le tue attività ordinate per giorno.',
        'Puoi aggiungere nuove attività premendo il pulsante + in basso a destra.',
        'Per vedere informazioni dettagliate su un’attività basta toccarla nella lista.',
        'Ora sei pronto per usare UniSleep!'
    ];

    useEffect(() => {
        const checkLastFeedback = async () => {
            if(!isAuthenticated) return;
            try {
                const lastFeedback = await API.getLastFeedbackDate();
                console.log("🔍 Ultimo feedback ricevuto:", lastFeedback);
                if (lastFeedback?.lastFeedbackDate) {
                    const lastFeedbackDate = moment(lastFeedback.lastFeedbackDate, "YYYY-MM-DD"); 
                    const today = moment().startOf('day'); 
                    const oneWeekAgo = moment().subtract(7, 'days').startOf('day');
                    if (lastFeedbackDate.isSameOrAfter(oneWeekAgo)) {
                        setCanGiveFeedback(false);
                    }
                }
            } catch (error) {
                console.error("Error fetching feedback date:", error);
            }
        };
        checkLastFeedback();
      
        
    }, [isAuthenticated]);

    const fetchActivities = async () => {
        if(!isAuthenticated) return;
        try {
            const now = moment();
            const activities = await API.getActivityByDate(today);
            const suggestedActivities = await API.getSuggestedActivityByDate(today);
            const allActivities = [...activities, ...suggestedActivities];
            const current = allActivities.find(activity =>
                moment(activity.start_time, "YYYY-MM-DDTHH:mm:ss").isSameOrBefore(now) &&
                moment(activity.end_time, "YYYY-MM-DDTHH:mm:ss").isAfter(now)
            );
            const next = allActivities
                .filter(activity => moment(activity.start_time, "YYYY-MM-DDTHH:mm:ss").isAfter(now))
                .sort((a, b) => moment(a.start_time).diff(moment(b.start_time)))[0]; 

            setCurrentActivity(current);
            setNextActivity(next);
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if(isAuthenticated){
            fetchActivities();
            const interval = setInterval(fetchActivities, 60000);
            return () => clearInterval(interval);
        }
    }, [refresh, isAuthenticated]);

    useEffect(() => {
        if (refresh && isAuthenticated) {
            fetchActivities();
            setRefresh(false);
        }
    }, [refresh, isAuthenticated]);

    const handleCreateRoutine = async () => {
        setCreatingRoutine(true);
        try {
            await API.createRoutine();
            setRefresh(true);
        } catch (error) {
            console.error("Failed to create routine:", error);
        } finally {
            setCreatingRoutine(false);
        }
    };

    const handleFeedbackSubmit = () => {
        setCanGiveFeedback(false); 
        setFeedback(false);
    };

    const radius = 50;
    const strokeWidth = 8;
    const circumference = 2 * Math.PI * radius;
    const progress = (70 / 100) * circumference;

    // **🔹 Se `info` è `true`, mostriamo solo il tutorial**
    if (info) {
        return (
            <View style={styles.container}>
                <View style={styles.tutorialBox}>
                    <Text style={styles.tutorialTitle}>Tutorial</Text>
                    <Text style={styles.tutorialText}>{tutorialSteps[stepIndex]}</Text>
                    
                    <View style={styles.buttonContainer}>
                        {/* 🔹 Pulsante Indietro */}
                        <TouchableOpacity 
                            style={[styles.navButton, stepIndex === 0 && styles.disabledButton]} 
                            onPress={() => stepIndex > 0 && setStepIndex(stepIndex - 1)}
                            disabled={stepIndex === 0}
                        >
                            <Text style={styles.navButtonText}>{"← Indietro"}</Text>
                        </TouchableOpacity>

                        {/* 🔹 Pulsante Avanti o Fine */}
                        <TouchableOpacity 
                            style={[styles.navButton, stepIndex === tutorialSteps.length - 1 && styles.finishButton]} 
                            onPress={() => {
                                if (stepIndex < tutorialSteps.length - 1) {
                                    setStepIndex(stepIndex + 1);
                                } else {
                                    setInfo(false);
                                }
                            }}
                        >
                            <Text style={styles.navButtonText}>
                                {stepIndex < tutorialSteps.length - 1 ? "Avanti →" : "Fine"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    }
        if (feedback) {
            return <FeedbackPage  setFeedback={setFeedback} onFeedbackSubmit={handleFeedbackSubmit}/>;
        }
    
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Today Sleep Quality</Text>
                <View style={styles.circleContainer}>
                    <Svg width="120" height="120" viewBox="0 0 120 120">
                        <Circle cx="60" cy="60" r={radius} stroke="#E0E0E0" strokeWidth={strokeWidth} fill="none" />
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
                    <Text style={styles.sleepQuality}>70</Text>
                </View>
    
                <Text style={styles.title}>Current Activity</Text>
                <View style={styles.item}>
                    {loading ? (
                        <ActivityIndicator size="large" color="#6200ee" style={styles.loadingIndicator} />
                    ) : currentActivity?.category ? (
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
    
                <Text style={styles.title}>Next Activity</Text>
                <View style={styles.item}>
                    {loading ? (
                        <ActivityIndicator size="large" color="#6200ee" style={styles.loadingIndicator} />
                    ) : nextActivity?.category ? (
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
    
                {canGiveFeedback ? (
                    <TouchableOpacity onPress={() => setFeedback(true)} style={styles.feedbackButton}>
                        <Text style={styles.feedbackButtonText}>Feedback</Text>
                    </TouchableOpacity>
                ) : (
                    <Text style={styles.nofeedbackText}>You have already submit your feedback. Wait for next week!</Text>
                )}
                <TouchableOpacity 
                    style={styles.createRoutineButton} 
                    onPress={handleCreateRoutine} 
                    disabled={creatingRoutine}
                >
                    <Text style={styles.createRoutineButtonText}>
                    {creatingRoutine ? "Creating..." : "Create Routine"}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

export default HomeScreen;
