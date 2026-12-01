import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import { fetchMessages, markChatAsRead, sendMessageRest } from '../services/api';
import { connectSocket, joinChatRoom, leaveChatRoom } from '../services/socket';

export default function ChatRoomScreen({ route, currentUser, onActiveChatChange }) {
  const { chatId } = route.params;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const addMessage = useCallback((message) => {
    setMessages((current) => current.some((item) => item.id === message.id)
      ? current
      : [...current, message]);
  }, []);

  useEffect(() => {
    onActiveChatChange?.(chatId);
    const socket = connectSocket();
    joinChatRoom(chatId);
    const receive = (message) => {
      if (message.chatId === chatId) addMessage(message);
    };
    socket?.on('receive_message', receive);

    Promise.all([fetchMessages(chatId), markChatAsRead(chatId, currentUser.id)])
      .then(([result]) => setMessages(result.messages || []))
      .catch((reason) => setError(reason.message || 'Could not load messages.'))
      .finally(() => setLoading(false));

    return () => {
      socket?.off('receive_message', receive);
      leaveChatRoom(chatId);
      onActiveChatChange?.(null);
    };
  }, [chatId, currentUser.id, addMessage, onActiveChatChange]);

  async function send() {
    const messageText = text.trim();
    if (!messageText) return;
    setText('');
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const optimistic = {
      id: clientId,
      clientId,
      chatId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: messageText,
      timestamp: new Date().toISOString(),
      status: 'sending',
    };
    setMessages((current) => [...current, optimistic]);
    try {
      const result = await sendMessageRest(optimistic);
      setMessages((current) => current.map((item) => item.clientId === clientId ? result.message : item));
    } catch (reason) {
      setMessages((current) => current.map((item) => item.clientId === clientId ? { ...item, status: 'failed' } : item));
      setError(reason.message || 'Message could not be sent.');
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {loading ? <ActivityIndicator style={styles.loading} color="#4F46E5" /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.messages}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} isMine={item.senderId === currentUser.id} />}
        onContentSizeChange={(width, height) => height && undefined}
      />
      <MessageInput value={text} onChangeText={setText} onSend={send} disabled={!text.trim()} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  list: { flex: 1 },
  messages: { paddingVertical: 10 },
  loading: { margin: 16 },
  error: { color: '#B91C1C', padding: 8, textAlign: 'center' },
});
