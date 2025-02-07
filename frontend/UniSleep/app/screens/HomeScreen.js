import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import styles from '../screencss/HomeScreen.styles';
import API from '../API.mjs';
import moment from 'moment';

const HomeScreen = ({ isAuthenticated }) => {
    const [currentActivity, setCurrentActivity] = useState(null);
    const [nextActivity, setNextActivity] = useState(null);
    const [loading, setLoading] = useState(true);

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

    return (
        <View style={styles.container}>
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
                            {currentActivity.category
                                ? currentActivity.category.replace("_", " ").replace(/^./, (char) => char.toUpperCase())
                                : "Unknown Activity"}
                            {currentActivity.description ? (
                                <Text style={styles.description}>: {currentActivity.description.trim()}</Text>
                            ) : null}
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
                ) : nextActivity && nextActivity.category ? (
                    <>
                        <Text style={styles.time}>
                            {moment(nextActivity.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} - 
                            {moment(nextActivity.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
                        </Text>
                        <Text style={styles.name}>
                            {nextActivity.category
                                ? nextActivity.category.replace("_", " ").replace(/^./, (char) => char.toUpperCase())
                                : "Unknown Activity"}
                            {nextActivity.description ? (
                                <Text style={styles.description}>: {nextActivity.description.trim()}</Text>
                            ) : null}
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
