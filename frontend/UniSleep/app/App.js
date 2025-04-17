import React, { useEffect, useState } from "react";
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, Text, View, StyleSheet, ImageBackground, Animated } from "react-native";
import styles from "./screencss/HomeScreen.styles";
import Ionicons from 'react-native-vector-icons/Ionicons';
import CalendarScreen from './screens/CalendarScreen';
import ProfileScreen from './screens/ProfileScreen';
import SleepScreen from './screens/SleepScreen';
import HomeScreen from "./screens/HomeScreen";  
import FeedbackScreen from "./screens/FeedbackScreen";
import API from './API.mjs';
import TutorialScreen from "./screens/TutorialScreen";
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { scheduleNotification } from "./component/NotificationModel";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const CustomHeader = ({ info, setInfo}) => {
  return (
    <ImageBackground
            source={require('../assets/image.jpg')} // Percorso dell'immagine di sfondo
            style={headerStyles.headerContainer}
            resizeMode="cover" // Adatta l'immagine allo spazio disponibile
        >
            {/* Titolo "UniSleep" */}
            <Text style={headerStyles.headerTitle}>UniSleep</Text>

            {/* Pulsante di informazioni */}
            <TouchableOpacity style={headerStyles.infoButton} onPress={() => setInfo(!info)}>
                <Ionicons name={info ? 'close' : 'information-circle'} size={24} color="#6200ee" />
            </TouchableOpacity>
        </ImageBackground>
  );
};

const headerStyles = StyleSheet.create({
  headerContainer: {
    height: 250, // Altezza dell'header
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  headerTitle: {
    fontSize: 60,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Gotham-Bold',
  },
  infoButton: {
    position: 'absolute',
    zIndex: 1,
    right: 20,
  },
  infoButtonText: {
    fontSize: 20,
    color: '#6200ee',
  },
  headerImage: {
    width: 100, // Larghezza dell'immagine
    height: 50, // Altezza dell'immagine
    marginTop: 10, // Spazio tra il titolo e l'immagine
    resizeMode: 'contain', // Adatta l'immagine senza distorcerla
},
});

export default function BottomNavigation() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [info, setInfo] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true); 
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessageVisible, setFeedbackMessageVisible] = useState(false);

  useEffect(() => {
    const autoLogin = async () => {
      try {
        const user = await API.login("user1", "user1");
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Login failed:", error);
        setIsAuthenticated(false);
      }
    };
  
    autoLogin();
  }, []);

  useEffect(() => {
    const interval = setInterval(async() => {
      try{
        const config = await API.getConfiguration();
        if (config.feedback_notification == 1){
          setShowFeedback(true);
        }
        if(config.power_nap_notification == 1){
          const power_nap_time = new Date();
          power_nap_time.setMinutes(power_nap_time.getMinutes() + 2);
          scheduleNotification(
            "Power Nap",
            "Your power nap is scheduled in 10 minutes!",
            power_nap_time,
          )

          await API.editConfiguration({
            ...config,
            power_nap_notification: 0
          }); 

        }
      }catch (error) {
        console.error("Error fetching config:", error);
      }
    }, 3000)
    return () => clearInterval(interval);
  }, [])

  if (showFeedback) { 
    return (
      <FeedbackScreen 
        setShowFeedback={setShowFeedback}
        setFeedbackMessageVisible={setFeedbackMessageVisible}
      />
    );
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Calendar') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Sleep') {
            iconName = focused ? 'bed' : 'bed-outline';
          }

          return <Ionicons name={iconName} size={size} color={'#0D6a93'} />;
        },
        tabBarActiveTintColor: '#0D6a93',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      {showTutorial ? (
  <Tab.Screen 
    name="Tutorial" 
    options={{
      headerShown: false,
      tabBarStyle: { display: 'none' }, 
    }}
  >
    {(props) => <TutorialScreen {...props} onFinish={() => setShowTutorial(false)} />}
  </Tab.Screen>
    ) : (
  <>
    <Tab.Screen
      name="Home"
      options={{ headerShown: false }}
    >
      {(props) => (
        <HomeScreen
          {...props}
          refresh={refresh}
          setRefresh={setRefresh}
          isAuthenticated={isAuthenticated}
          info={info}
          setInfo={setInfo}
          setShowTutorial={setShowTutorial}
          feedbackMessageVisible={feedbackMessageVisible}
          setFeedbackMessageVisible={setFeedbackMessageVisible}
        />
      )}
    </Tab.Screen>

    <Tab.Screen name="Calendar" options={{ headerShown: false }}>
      {(props) => <CalendarScreen {...props} refresh={refresh} setRefresh={setRefresh} />}
    </Tab.Screen>

    <Tab.Screen name="Sleep" options={{ headerShown: false }}>
      {(props) => <SleepScreen {...props} refresh={refresh} setRefresh={setRefresh} />}
    </Tab.Screen>

    <Tab.Screen name="Profile" component={ProfileScreen} />
  </>
  )}
  </Tab.Navigator>
    
  );
}
