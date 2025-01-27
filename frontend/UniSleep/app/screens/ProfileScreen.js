import React, { useState } from 'react';
import { View, Text } from 'react-native';
import styles from '../screencss/ProfileScreen.styles';

export default function ProfileScreen() {
  const formData = {
    Name: 'Marco',
    Surname: 'Rossi',
    Email: 'marco.rossi@gmail.com',
    Password: '********',
  };

  return (
    <View style={styles.container}>
      {Object.entries(formData).map(([label, value]) => (
        <View key={label} style={styles.fieldContainer}>
          <Text style={styles.label}>{label}:</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}
