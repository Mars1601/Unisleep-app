import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

const CustomAlert = ({ message, isVisible, type = 'error' }) => {
  if (!isVisible) return <View></View>;

  return (
    <View style={[
      styles.alertContainer,
      type === 'error' && styles.errorContainer,
      type === 'success' && styles.successContainer,
      type === 'warning' && styles.warningContainer
    ]}>
      <Text style={[
        styles.alertText,
        type === 'error' && styles.errorText,
        type === 'success' && styles.successText,
        type === 'warning' && styles.warningText
      ]}>
        {message}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  alertContainer: {
    marginHorizontal: 20,
    marginBottom: 5,
    padding: 10,
    borderRadius: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    borderWidth: 1,
  },
  errorContainer: {
    backgroundColor: '#C3DEE5',
    borderColor: '#023066'
  },
  successContainer: {
    backgroundColor: '#e8f5e9',
    borderColor: '#66bb6a'
  },
  warningContainer: {
    backgroundColor: '#fff3e0',
    borderColor: '#ffa726'
  },
  alertText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    color: '#023066'
  },
  successText: {
    color: '#2e7d32'
  },
  warningText: {
    color: '#ef6c00'
  }
});

export default CustomAlert;