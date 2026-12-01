import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.container}>
        <Text style={styles.title}>LoopIn</Text>
        <Text style={styles.subtitle}>Your campus conversations, together.</Text>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E1B4B' },
  title: { color: '#FFFFFF', fontSize: 36, fontWeight: '700' },
  subtitle: { color: '#C7D2FE', marginTop: 8, fontSize: 16 },
});
