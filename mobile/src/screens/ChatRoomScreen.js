import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Linking, Platform, StyleSheet, Text } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import { fetchMessages, markChatAsRead, sendMessageRest, uploadImageAttachment } from '../services/api';
import { connectSocket, joinChatRoom, leaveChatRoom } from '../services/socket';
import { clearMessageDraft, getMessageDraft, saveMessageDraft } from '../storage/storage';

export default function ChatRoomScreen({ route, currentUser, onActiveChatChange, foregroundRefreshTick }) {
  const { chatId } = route.params;
  const [messages, setMessages] = useState([]);
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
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

  useEffect(() => {
    if (!foregroundRefreshTick) return;
    fetchMessages(chatId).then((result) => {
      const remote = result.messages || [];
      setMessages((current) => {
        const known = new Set(remote.flatMap((message) => [message.id, message.clientId].filter(Boolean)));
        const pending = current.filter((message) => message.status !== 'sent' && !known.has(message.id) && !known.has(message.clientId));
        return [...remote, ...pending];
      });
    }).catch(() => {});
  }, [foregroundRefreshTick, chatId]);

  async function deliver(message) {
    upsertMessage({ ...message, status: 'sending' });
    setSending(true);
    try {
      let imagePath = message.imagePath || null;
      if (!imagePath && message.localBase64) {
        const uploaded = await uploadImageAttachment(message.localBase64, message.localMimeType);
        imagePath = uploaded.imagePath;
      }
      const payload = {
        chatId,
        senderId: currentUser.id,
        text: message.text,
        imagePath,
        timestamp: message.timestamp,
        clientId: message.clientId,
      };
      const result = await sendMessageRest(payload);
      upsertMessage({ ...result.message, localImageUri: message.localImageUri });
      await clearMessageDraft(chatId);
      setError('');
    } catch (reason) {
      upsertMessage({ ...message, status: 'failed' });
      setError(reason.message || 'Message could not be sent. Tap the message to retry.');
    } finally {
      setSending(false);
    }
  }

  async function send() {
    const messageText = text.trim();
    if (!messageText && !selectedImage) return;
    setText('');
    saveMessageDraft(chatId, '');
    const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const message = {
      id: clientId,
      clientId,
      chatId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: messageText,
      timestamp: new Date().toISOString(),
      localImageUri: selectedImage?.uri || null,
      localBase64: selectedImage?.base64 || null,
      localMimeType: selectedImage?.mimeType || null,
    };
    setSelectedImage(null);
    await deliver(message);
  }

  async function pickPhoto() {
    try {
      let permission = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (!permission.granted) permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        if (!permission.canAskAgain) {
          Alert.alert('Photo access needed', 'Allow photo access in Settings to share images.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]);
        } else Alert.alert('Photo access needed', 'Allow photo access to choose a picture.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.6, base64: true });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setSelectedImage({ uri: asset.uri, base64: asset.base64, mimeType: asset.mimeType || 'image/jpeg' });
      }
    } catch {
      Alert.alert('Unable to open photos', 'Please try again.');
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {loading ? <ActivityIndicator style={styles.loading} color="#4F46E5" /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.messages}
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} isOwnMessage={item.senderId === currentUser.id} onRetry={deliver} />}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />
      <MessageInput
        text={text}
        onChangeText={(value) => { setText(value); saveMessageDraft(chatId, value); }}
        onSend={send}
        onPickImage={pickPhoto}
        selectedImage={selectedImage}
        onClearImage={() => setSelectedImage(null)}
        isSending={sending}
      />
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
