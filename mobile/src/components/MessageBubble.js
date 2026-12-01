import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function MessageBubble({ message, isMine, onRetry }) {
  return (
    <View style={[styles.row, isMine && styles.mineRow]}>
      <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
        <Text style={[styles.text, isMine && styles.mineText]}>{message.text}</Text>
        <Text style={[styles.meta, isMine && styles.mineText]}>
          {message.status === 'sending' ? 'Sending…' : new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
        {message.status === 'failed' ? (
          <Pressable onPress={() => onRetry?.(message)}>
            <Text style={styles.retry}>Failed to send · Tap to retry</Text>
          </Pressable>
        ) : null}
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
  retry: { marginTop: 5, color: '#FCA5A5', fontSize: 11, fontWeight: '700' },
});
