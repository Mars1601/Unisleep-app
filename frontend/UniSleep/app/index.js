import React, { useState, useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import * as Font from 'expo-font';
import { NavigationContainer } from '@react-navigation/native';
import BottomNavigation from './BottomNavigation';

export default function Index() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      await Font.loadAsync({
        //'Gotham-Regular': require('./assets/fonts/Gotham-Regular.ttf'), // Usa il percorso corretto
        'Gotham-Bold': require('../assets/fonts/Gotham-Bold.ttf'),
      });
      setFontsLoaded(true);
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return <ActivityIndicator size="large" color="#6200ee" />;
  }

  return (
    
       <BottomNavigation></BottomNavigation>
    
  );
}