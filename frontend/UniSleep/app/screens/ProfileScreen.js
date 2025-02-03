import React, { useState, useEffect} from 'react';
import { View, Text } from 'react-native';
import styles from '../screencss/ProfileScreen.styles';
import API from '../API.mjs';

export default function ProfileScreen() {

  const [userData, setUserData] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = await API.getCredentials();
        const formData = {
          Name: user.name,
          Surname: user.surname,
          Birthdate: user.birthdate,
          Username: user.username,
          Email: user.email,
          Password: '********',
        };
        setUserData(formData);
      } catch (error) {
        console.error("Error fetching activities:", error);
      }
    };
    fetchUserData();
  }, []);
  

  return (
    <View style={styles.container}>
      {Object.entries(userData).map(([label, value]) => (
        <View key={label} style={styles.fieldContainer}>
          <Text style={styles.label}>{label}:</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}
