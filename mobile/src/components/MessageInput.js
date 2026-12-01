import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function MessageInput({ value, onChangeText, onSend, disabled }) {
  return (
    <View style={styles.row}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Write a message..."
        multiline
      />
      <Pressable style={styles.button} onPress={onSend} disabled={disabled}>
        <Text style={styles.buttonText}>Send</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', padding: 10, gap: 8, backgroundColor: '#FFFFFF' },
  input: { flex: 1, maxHeight: 110, minHeight: 44, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, color: '#111827' },
  button: { backgroundColor: '#4F46E5', paddingHorizontal: 17, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
