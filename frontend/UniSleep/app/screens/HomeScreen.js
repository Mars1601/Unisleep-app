import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import styles from '../screencss/HomeScreen.styles';
import API from '../API.mjs';
import moment from 'moment';
import Svg, { Circle, Ellipse, Line } from 'react-native-svg';
import FeedbackPage from './FeedbackScreen';
import Ionicons from 'react-native-vector-icons/Ionicons';
import TutorialScreen from './TutorialScreen';
import Animated, {
    useSharedValue,
    clamp,
    useAnimatedStyle,
    useAnimatedScrollHandler,
    interpolate,
    Extrapolation,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';

const HEADER_MAX_HEIGHT = 300;
const HEADER_MIN_HEIGHT = 200;
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

const HomeScreen = ({
    refresh, setRefresh, info, setInfo, isAuthenticated, setShowTutorial,
    feedbackMessageVisible, setFeedbackMessageVisible
  }) => {
    const [currentActivity, setCurrentActivity] = useState(null);
    const [nextActivity, setNextActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState(false);
    const [creatingRoutine, setCreatingRoutine] = useState(false);
    const today = moment().format("YYYY-MM-DD");
    const [canGiveFeedback, setCanGiveFeedback] = useState(true);
    const [showMessage, setShowMessage] = useState(false);
    const [hasRoutine, setHasRoutine] = useState(false);
    const [messageType, setMessageType] = useState("");

    const navigation = useNavigation();

    // Animated value per lo scroll
    const prevScrollY = useSharedValue(0);
    const scrollY = useSharedValue(0);
    const isScrolling = useSharedValue(false);

    // 1. Scroll handler ottimizzato
    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (e) => {
            const diff = e.contentOffset.y - prevScrollY.value;
            const clampedDiff = clamp(diff, -50, 50);
            scrollY.value = prevScrollY.value + clampedDiff * 0.7;
            prevScrollY.value = e.contentOffset.y;
        },
        onBeginDrag: () => {
            isScrolling.value = true;
        },
        onEndDrag: () => {
            isScrolling.value = false;
        },
        onMomentumEnd: () => {
            isScrolling.value = false;
        },
        onEndDrag: () => {
            isScrolling.value = false;
        }
    });

    // 2. Stili animati con interpolazione avanzata
    const headerStyle = useAnimatedStyle(() => {
        const height = interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE],
            [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
            Extrapolation.CLAMP
        );

        const parallaxTranslate = interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE],
            [0, -HEADER_SCROLL_DISTANCE * 0.3], // Modifica questo valore per regolare l'effetto
            Extrapolation.CLAMP
        );

        const shadowOpacity = interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE],
            [0, 0.9],
            Extrapolation.CLAMP
        );

        return {
            height,
            shadowOpacity,
            transform: [{ translateY: parallaxTranslate }]
        };
    });

    const logoStyle = useAnimatedStyle(() => ({
        width: interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE],
            [80, 50],
            Extrapolation.CLAMP
        ),
        height: interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE],
            [80, 50],
            Extrapolation.CLAMP
        )
    }));

    const titleStyle = useAnimatedStyle(() => ({
        fontSize: interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE],
            [48, 30],
            Extrapolation.CLAMP
        ),
        transform: [
            {
                translateX: interpolate(
                    scrollY.value,
                    [0, HEADER_SCROLL_DISTANCE],
                    [20, 10],
                    Extrapolation.CLAMP
                )
            }
        ]
    }));

    // 3. Ottimizzazione contenuto ScrollView
    const contentStyle = useAnimatedStyle(() => ({
        paddingTop: interpolate(
            scrollY.value,
            [0, HEADER_SCROLL_DISTANCE + 180],
            [HEADER_MAX_HEIGHT - 180, HEADER_MIN_HEIGHT + 20],
            Extrapolation.CLAMP
        )
    }));

    const parallaxImageStyle = useAnimatedStyle(() => ({
        transform: [{
            translateY: interpolate(
                scrollY.value,
                [HEADER_SCROLL_DISTANCE, 0],
                [-HEADER_SCROLL_DISTANCE * 0.5, 0],
                Extrapolation.CLAMP
            )
        }]
    }));


    useEffect(() => {
        const checkLastFeedback = async () => {
            if (!isAuthenticated) return;
            try {
                const lastFeedback = await API.getLastFeedbackDate();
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
        if (!isAuthenticated) return;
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
        // Disabilita l'animazione durante il momentum scroll
        const timer = setTimeout(() => {
            isScrolling.value = false;
        }, 100);

        return () => clearTimeout(timer);
    }, [scrollY.value]);

    useEffect(() => {
        if (isAuthenticated) {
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

    useEffect(() => {
        const checkRoutine = async () => {
            if (!isAuthenticated) return;
            try {
                const suggestedActivities = await API.getSuggestedActivityByDate(today);
                setHasRoutine(suggestedActivities.length > 0);
            } catch (error) {
                console.error("Error checking routine:", error);
            }
        };

        checkRoutine();
    }, [refresh, isAuthenticated]);

    const handleCreateRoutine = async () => {
        setCreatingRoutine(true);
        try {
            await API.createRoutine();
            setRefresh(true);
            setTimeout(() => {
                setMessageType("created");
                setShowMessage(true);
                setTimeout(() => {
                    setShowMessage(false);
                    setHasRoutine(true);
                }, 1000);
            }, 1000);
        } catch (error) {
            console.error("Failed to create routine:", error);
        } finally {
            setCreatingRoutine(false);
        }
    };

    const handleDeleteRoutine = async () => {
        setCreatingRoutine(true);
        try {
            await API.deleteTodaySuggestedActivities();
            setTimeout(() => {
                setCreatingRoutine(false);
                setHasRoutine(false);
                setRefresh(true);
                setTimeout(() => {
                    setMessageType("deleted");
                    setShowMessage(true);
                    setTimeout(() => {
                        setShowMessage(false);
                    }, 1000);
                }, 200);
            }, 1000);
        } catch (error) {
            console.error("Failed to delete routine:", error);
            setCreatingRoutine(false);
        }
    };

    const handleFeedbackSubmit = () => {
        setCanGiveFeedback(false);
        setFeedback(false);
    };

    const radius = 50;
    const strokeWidth = 10;
    const circumference = 2 * Math.PI * radius;
    const progress = (70 / 100) * circumference;


    if (feedback) {
        return <FeedbackPage setFeedback={setFeedback} onFeedbackSubmit={handleFeedbackSubmit} />;
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            {showMessage && (
                <View style={styles.messageContainer}>
                    <Text style={styles.messageText}>
                    {messageType === "created" ? "Routine Created!" :
                    messageType === "deleted" ? "Routine Deleted!" :
                    messageType === "feedback" ? "Thank you for your feedback!" : ""}
                    </Text>
                </View>
                )}

                {feedbackMessageVisible && (
                <View style={styles.messageContainer}>
                    <Text style={styles.messageText}>Thank you for your feedback!</Text>
                </View>
                )
            }
            <TouchableOpacity style={styles.infoButton} onPress={() => setShowTutorial(true)}>
                <Ionicons name={info ? 'close' : 'information-circle'} size={24} color="white" />
            </TouchableOpacity>
            <Animated.View style={[styles.headerContainer, headerStyle]}>
                < Animated.Image
                    source={require('../../assets/images/BackGround.jpg')} // Sostituisci con la tua immagine
                    style={[styles.parallaxImage, parallaxImageStyle]}
                    blurRadius={0}
                />
                <View style={styles.logoContainer}>
                    <Animated.Text style={[styles.headerText, titleStyle]}>
                        UniSleep
                    </Animated.Text>
                    <Animated.Image
                        source={require('../../assets/images/logo.png')}
                        style={[styles.logo, logoStyle]}
                        resizeMode="contain"
                    />

                </View>
            </Animated.View>
            <Animated.View style={[styles.parallaxImage, parallaxImageStyle]}>
                {/* Inserisci qui la tua immagine/componente parallax */}
            </Animated.View>


            <Animated.ScrollView
                style={styles.scrollView}
                onScroll={scrollHandler}
                scrollEventThrottle={16} // 60 FPS
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                persistentScrollbar={true}
            >
                <Animated.View style={[styles.contentContainer, contentStyle]}>

                    <View style={styles.cardContainer}>
                        <Text style={styles.title}>Today Sleep Quality</Text>
                        <View style={styles.line}></View>
                        <View style={styles.circleContainer}>


                            <Svg width="180" height="180" viewBox="0 0 120 120">
                                {/* Ombra esterna - leggermente più grande e spostata in basso */}
                                {/* Ombra */}
                                <Circle
                                    cx="60"
                                    cy="62"
                                    r={radius}
                                    stroke="#888888"
                                    strokeWidth={strokeWidth}
                                    strokeOpacity={0.3}
                                    fill="none"
                                />

                                {/* Cerchio base */}
                                <Circle
                                    cx="60"
                                    cy="60"
                                    r={radius}
                                    stroke="#BDBDBD"
                                    strokeWidth={strokeWidth}
                                    fill="none"
                                />

                                {/* Cerchio di progresso con ombra */}
                                <Circle
                                    cx="60"
                                    cy="62"
                                    r={radius}
                                    stroke="#10769B"
                                    strokeWidth={strokeWidth}
                                    strokeOpacity={0.5}
                                    fill="none"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={circumference - progress}
                                    strokeLinecap="round"
                                    rotation="-90"
                                    origin="60,60"
                                />

                                {/* Cerchio di progresso principale */}
                                <Circle
                                    cx="60"
                                    cy="60"
                                    r={radius}
                                    stroke="#1282A2"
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

                        <Text style={styles.title} marginTop="50" marginBottom="0">Current Activity</Text>
                        <View style={styles.line}></View>

                        <View style={[
                            currentActivity?.category ? styles.item : styles.noItem,
                            (currentActivity?.category === "sleeping_time" ||
                                currentActivity?.category === "power_nap" ||
                                currentActivity?.category === "recovery_sleep" ||
                                currentActivity?.category === "relaxing_drink" ||
                                currentActivity?.category === "energy_drink" ||
                                currentActivity?.category === "coffee" ||
                                currentActivity?.category === "wake_up_time") ?
                                styles.suggested : null
                        ]}>
                            {loading ? (
                                <ActivityIndicator size="large" color="#1282A2" style={styles.loadingIndicator} />
                            ) : currentActivity?.category ? (
                                <>
                                    <Text style={styles.time}>
                                        {moment(currentActivity.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} -
                                        {moment(currentActivity.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
                                    </Text>
                                    <Text style={styles.name}>
                                        {currentActivity.category === "sleeping_time" ? (
                                            "🛌 Sleeping Time"
                                        ) : currentActivity.category === "power_nap" ? (
                                            "💤 Power Nap")
                                            : currentActivity.category === "recovery_sleep" ? (
                                                "💤 Recovery Sleep")
                                                : currentActivity.category === "relaxing_drink" ? (
                                                    "🍵 Relaxing Drink")
                                                    : currentActivity.category === "energy_drink" ? (
                                                        "⚡ Energy Drink")
                                                        : currentActivity.category === "coffee" ? (
                                                            "☕ Coffee")
                                                            : currentActivity.category === "study" ? (
                                                                "📚 Study")
                                                                : currentActivity.category === "sport" ? (
                                                                    "🏋️‍♂️ Sport")
                                                                    : currentActivity.category === "meal" ? (
                                                                        "🍽️ Meal")
                                                                        : currentActivity.category === "lecture" ? (
                                                                            "📖 Lecture")
                                                                            : currentActivity.category === "leisure" ? (
                                                                                "🎮 Leisure")
                                                                                : currentActivity.category === "other" ? (
                                                                                    "📝 Other")
                                                                                    : " Wake-up Time"}
                                        {currentActivity.description && (
                                            <Text style={styles.description}>: {currentActivity.description.trim()}</Text>
                                        )}
                                    </Text>
                                    {(currentActivity.category === "sleeping_time" || currentActivity.category === "power_nap" || currentActivity.category === "recovery_sleep" || currentActivity.category === "relaxing_drink" || currentActivity.category === "energy_drink" || currentActivity.category === "coffee" || currentActivity.category === "wake_up_time") && (
                                        <Image
                                            source={require('../../assets/images/suggestedMark.png')}
                                            style={styles.suggestedMark}
                                        />
                                    )}
                                </>
                            ) : (
                                <Text style={styles.noActivityText}>No current activity</Text>
                            )}
                        </View>

                        <Text style={styles.title} marginTop="50" marginBottom="0">Next Activity</Text>
                        <View style={styles.line}></View>

                        <View style={[
                            nextActivity?.category ? styles.item : styles.noItem,
                            (nextActivity?.category === "sleeping_time" ||
                                nextActivity?.category === "power_nap" ||
                                nextActivity?.category === "recovery_sleep" ||
                                nextActivity?.category === "relaxing_drink" ||
                                nextActivity?.category === "energy_drink" ||
                                nextActivity?.category === "coffee" ||
                                nextActivity?.category === "wake_up_time") ?
                                styles.suggested : null
                        ]}>
                            {loading ? (
                                <ActivityIndicator size="large" color="#1282A2" style={styles.loadingIndicator} />
                            ) : nextActivity?.category ? (
                                <>
                                    <Text style={styles.time}>
                                        {moment(nextActivity.start_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")} -
                                        {moment(nextActivity.end_time, "YYYY-MM-DDTHH:mm:ss").format("HH:mm")}
                                    </Text>
                                    <Text style={styles.name}>
                                        {nextActivity.category === "sleeping_time" ? (
                                            "🛌 Sleeping Time"
                                        ) : nextActivity.category === "power_nap" ? (
                                            "💤 Power Nap")
                                            : nextActivity.category === "recovery_sleep" ? (
                                                "💤 Recovery Sleep")
                                                : nextActivity.category === "relaxing_drink" ? (
                                                    "🍵 Relaxing Drink")
                                                    : nextActivity.category === "energy_drink" ? (
                                                        "⚡ Energy Drink")
                                                        : nextActivity.category === "coffee" ? (
                                                            "☕ Coffee")
                                                            : nextActivity.category === "study" ? (
                                                                "📚 Study")
                                                                : nextActivity.category === "sport" ? (
                                                                    "🏋️‍♂️ Sport")
                                                                    : nextActivity.category === "meal" ? (
                                                                        "🍽️ Meal")
                                                                        : nextActivity.category === "lecture" ? (
                                                                            "📖 Lecture")
                                                                            : nextActivity.category === "leisure" ? (
                                                                                "🎮 Leisure")
                                                                                : nextActivity.category === "other" ? (
                                                                                    "📝 Other")
                                                                                    : " Wake-up Time"}
                                        {nextActivity.description && (
                                            <Text style={styles.description}>: {nextActivity.description.trim()}</Text>
                                        )}
                                    </Text>
                                    {(nextActivity.category === "sleeping_time" || nextActivity.category === "power_nap" || nextActivity.category === "recovery_sleep" || nextActivity.category === "relaxing_drink" || nextActivity.category === "energy_drink" || nextActivity.category === "coffee" || nextActivity.category === "wake_up_time") && (
                                        <Image
                                            source={require('../../assets/images/suggestedMark.png')}
                                            style={styles.suggestedMark}
                                        />
                                    )}

                                </>


                            ) : (
                                <Text style={styles.noActivityText}>No next activity</Text>
                            )}
                        </View>

                        {/*{canGiveFeedback ? (
                            <TouchableOpacity onPress={() => setFeedback(true)} style={styles.feedbackButton}>
                                <Text style={styles.feedbackButtonText}>Feedback</Text>
                            </TouchableOpacity>
                        ) : (
                            <Text style={styles.nofeedbackText}>You have already submit your feedback. Wait for next week!</Text>
                        )}
                        {!hasRoutine ?
                            (<TouchableOpacity
                                style={styles.createRoutineButton}
                                onPress={handleCreateRoutine}
                                disabled={creatingRoutine}
                            >
                                <Text style={styles.createRoutineButtonText}>
                                    {creatingRoutine ? "Creating..." : "Create Routine"}
                                </Text>
                            </TouchableOpacity>
                            ) :
                            (<TouchableOpacity
                                style={styles.deleteRoutineButton}
                                onPress={handleDeleteRoutine}
                                disabled={creatingRoutine}
                            >
                                <Text style={styles.deleteRoutineButtonText}>
                                    {creatingRoutine ? "Deleting..." : "Delete Routine"}
                                </Text>
                            </TouchableOpacity>
                            )}*/}

                    </View>
                </Animated.View>
            </Animated.ScrollView>
        </SafeAreaView>
    );
};

export default HomeScreen;