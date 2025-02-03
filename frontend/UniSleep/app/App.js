import React, { useEffect, useState } from "react";
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { FontAwesome5 } from 'react-native-vector-icons'; 
import CalendarScreen from './screens/CalendarScreen';
import ProfileScreen from './screens/ProfileScreen';
import SleepScreen from './screens/SleepScreen';
import API from './API.mjs';


function HomeScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Home Screen</Text>
    </View>
  );
}

const Tab = createBottomTabNavigator();

export default function BottomNavigation() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    const autoLogin = async () => {
      try {
        const user = await API.login("user1", "user1");
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Login is failed:", error);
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
        component={HomeScreen} 
        options={{
          headerTitle: 'UniSleep', 
          headerTitleStyle: {
            fontSize: 40,
            fontWeight: 'bold',
            color: '#6200ee',
            fontFamily: 'Gotham-Bold', 
            maxWidth: 'auto',
          },
          headerStyle: {
            backgroundColor: 'white', 
          },
        }} 
      />
      <Tab.Screen name="Calendar">
        {(props) => <CalendarScreen {...props} refresh={refresh} setRefresh={setRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Sleep">
        {(props) => <SleepScreen {...props} refresh={refresh} setRefresh={setRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
