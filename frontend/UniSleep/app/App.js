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

const Tab = createBottomTabNavigator();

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
  const [info, setInfo] = useState(false)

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

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6200ee',
        tabBarInactiveTintColor: 'gray',
      })}
    >
       <Tab.Screen 
        name="Home" 
        options={{
          headerShown: false,
          headerTitle: 'UniSleep', 
          headerTitleStyle: {
            fontSize: 40,
            fontWeight: 'bold',
            color: '#6200ee',
            fontFamily: 'Gotham-Bold', 
          },
          headerStyle: {
            backgroundColor: 'white', 
          },
          headerRight: () => (
            <TouchableOpacity style={styles.infoButton} onPress={() => setInfo(!info)}>
              <Text style={styles.infoButtonText}>{info ? 'X' : '?'}</Text>
            </TouchableOpacity>
          )          
        }} 
      >
          {props => <HomeScreen {...props} refresh={refresh} setRefresh={setRefresh} isAuthenticated={isAuthenticated} info={info} setInfo={setInfo}/>}
        </Tab.Screen>
      
      <Tab.Screen name="Calendar" options={{headerShown: false}}>
        {(props) => <CalendarScreen {...props} refresh={refresh} setRefresh={setRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Sleep">
        {(props) => <SleepScreen {...props} refresh={refresh} setRefresh={setRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
