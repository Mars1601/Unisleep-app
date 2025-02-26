import React, { useEffect, useState } from "react";
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, Text } from "react-native";
import styles from "./screencss/HomeScreen.styles";
import Ionicons from 'react-native-vector-icons/Ionicons';
import CalendarScreen from './screens/CalendarScreen';
import ProfileScreen from './screens/ProfileScreen';
import SleepScreen from './screens/SleepScreen';
import HomeScreen from "./screens/HomeScreen";  
import FeedbackScreen from "./screens/FeedbackScreen";
import API from './API.mjs';

const Tab = createBottomTabNavigator();

export default function BottomNavigation() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [info, setInfo] = useState(false)

  useEffect(() => {
    const autoLogin = async () => {
      try {
        const user = await API.login("user1", "user1");
        console.log(user)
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
      <Tab.Screen name="Feedback" component={FeedbackScreen}></Tab.Screen>
    </Tab.Navigator>
  );
}
