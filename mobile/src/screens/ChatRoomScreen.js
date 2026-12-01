import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import { fetchMessages, markChatAsRead, sendMessageRest } from '../services/api';
import { connectSocket, joinChatRoom, leaveChatRoom } from '../services/socket';
import { clearMessageDraft, getMessageDraft, saveMessageDraft } from '../storage/storage';

export default function ChatRoomScreen({ route, currentUser, onActiveChatChange }) {
  const { chatId } = route.params;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const upsertMessage = useCallback((message) => {
    setMessages((current) => {
      const index = current.findIndex((item) => item.id === message.id || (message.clientId && item.clientId === message.clientId));
      if (index < 0) return [...current, message];
      const next = [...current];
      next[index] = { ...next[index], ...message };
      return next;
    });
  }, []);

  useEffect(() => {
    onActiveChatChange?.(chatId);
    const socket = connectSocket();
    joinChatRoom(chatId);
    const receive = (message) => {
      if (message.chatId === chatId) upsertMessage(message);
    };
    socket?.on('receive_message', receive);

    Promise.all([fetchMessages(chatId), markChatAsRead(chatId, currentUser.id), getMessageDraft(chatId)])
      .then(([result, , draft]) => {
        setMessages(result.messages || []);
        setText(draft);
      })
      .catch((reason) => setError(reason.message || 'Could not load messages.'))
      .finally(() => setLoading(false));

    return () => {
      socket?.off('receive_message', receive);
      leaveChatRoom(chatId);
      onActiveChatChange?.(null);
    };
  }, [chatId, currentUser.id, upsertMessage]);

  async function sendMessage(message) {
    upsertMessage({ ...message, status: 'sending' });
    try {
      const result = await sendMessageRest(message);
      upsertMessage(result.message);
      await clearMessageDraft(chatId);
      return true;
    } catch (reason) {
      upsertMessage({ ...message, status: 'failed' });
      setError(reason.message || 'Message could not be sent.');
      return false;
    }
  }

  async function send() {
    const messageText = text.trim();
    if (!messageText) return;
    setText('');
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    await sendMessage({
      id: clientId,
      clientId,
      chatId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: messageText,
      timestamp: new Date().toISOString(),
    });
  }

  function handleTextChange(value) {
    setText(value);
    saveMessageDraft(chatId, value);
  }

  function retry(message) {
    setError('');
    sendMessage(message);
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
        renderItem={({ item }) => <MessageBubble message={item} isMine={item.senderId === currentUser.id} onRetry={retry} />}
      />
      <MessageInput value={text} onChangeText={handleTextChange} onSend={send} disabled={!text.trim()} />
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
