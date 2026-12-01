import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function MessageBubble({ message, isMine }) {
  return (
    <View style={[styles.row, isMine && styles.mineRow]}>
      <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
        <Text style={[styles.text, isMine && styles.mineText]}>{message.text}</Text>
        <Text style={[styles.meta, isMine && styles.mineText]}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', paddingHorizontal: 12, marginVertical: 4, alignItems: 'flex-start' },
  mineRow: { alignItems: 'flex-end' },
  bubble: { maxWidth: '82%', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 17 },
  mine: { backgroundColor: '#4F46E5', borderBottomRightRadius: 5 },
  theirs: { backgroundColor: '#E5E7EB', borderBottomLeftRadius: 5 },
  text: { color: '#111827', fontSize: 16 },
  mineText: { color: '#FFFFFF' },
  meta: { marginTop: 4, fontSize: 10, color: '#6B7280', alignSelf: 'flex-end' },
});
