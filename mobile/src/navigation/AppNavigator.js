import React, { useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoadingIndicator from '../components/LoadingIndicator';
import ChatListScreen from '../screens/ChatListScreen';
import ChatRoomScreen from '../screens/ChatRoomScreen';
import LoginScreen from '../screens/LoginScreen';
import { requestNotificationPermissions, scheduleMessageNotification, setupNotificationChannel } from '../services/notifications';
import { connectSocket, disconnectSocket } from '../services/socket';
import { clearUserSession, getUserSession } from '../storage/storage';
import colors from '../styles/colors';

const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

function SettingsPlaceholder() {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text>Settings will be available here.</Text></View>;
}

export default function AppNavigator() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [socketStatus, setSocketStatus] = useState('disconnected');
  const [socketVersion, setSocketVersion] = useState(0);
  const [foregroundRefreshTick, setForegroundRefreshTick] = useState(0);
  const activeChatId = useRef(null);
  const appState = useRef(AppState.currentState);
  const pendingNotification = useRef(null);

  useEffect(() => {
    Promise.all([getUserSession(), setupNotificationChannel()])
      .then(([savedUser]) => setUser(savedUser))
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.chatId && user && navigationRef.isReady()) {
        navigationRef.navigate('ChatRoom', { chatId: data.chatId, userName: data.userName || 'Student' });
      } else if (data?.chatId) pendingNotification.current = data;
    });
    return () => subscription.remove();
  }, [user]);

  useEffect(() => {
    if (!user) { disconnectSocket(); setSocketStatus('disconnected'); return undefined; }
    const socket = connectSocket();
    const onConnect = () => setSocketStatus('connected');
    const onDisconnect = () => setSocketStatus('disconnected');
    const onUpdate = async (payload) => {
      if (payload?.userId !== user.id || !payload.message || payload.message.senderId === user.id) return;
      const message = payload.message;
      if (activeChatId.current === message.chatId && appState.current === 'active') return;
      await scheduleMessageNotification({ chatId: message.chatId, senderName: message.senderName || payload.chat?.participantName, text: message.text });
    };
    socket?.on('connect', onConnect);
    socket?.on('disconnect', onDisconnect);
    socket?.on('chat_updated', onUpdate);
    if (socket?.connected) setSocketStatus('connected');
    requestNotificationPermissions();
    return () => {
      socket?.off('connect', onConnect);
      socket?.off('disconnect', onDisconnect);
      socket?.off('chat_updated', onUpdate);
    };
  }, [user, socketVersion]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasAway = /inactive|background/.test(appState.current);
      appState.current = nextState;
      if (wasAway && nextState === 'active' && user) {
        const socket = connectSocket();
        setSocketStatus(socket?.connected ? 'connected' : 'connecting');
        setForegroundRefreshTick((tick) => tick + 1);
      }
    });
    return () => subscription.remove();
  }, [user]);

  useEffect(() => {
    if (user && pendingNotification.current && navigationRef.isReady()) {
      const target = pendingNotification.current;
      pendingNotification.current = null;
      navigationRef.navigate('ChatRoom', { chatId: target.chatId, userName: target.userName || 'Student' });
    }
  }, [user, checkingSession]);

  if (checkingSession) return <LoadingIndicator message="Opening LoopIn…" fullScreen />;

  return (
    <NavigationContainer ref={navigationRef} onReady={() => {
      if (user && pendingNotification.current) {
        const target = pendingNotification.current;
        pendingNotification.current = null;
        navigationRef.navigate('ChatRoom', { chatId: target.chatId, userName: target.userName || 'Student' });
      }
    }}>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.primaryDark }, headerTintColor: colors.textOnPrimary, contentStyle: { backgroundColor: colors.background } }}>
        {user ? <>
          <Stack.Screen name="ChatList" options={{ title: 'LoopIn Chats' }}>
            {(props) => <ChatListScreen {...props} currentUser={user} socketStatus={socketStatus} socketVersion={socketVersion} foregroundRefreshTick={foregroundRefreshTick} />}
          </Stack.Screen>
          <Stack.Screen name="ChatRoom" options={({ route }) => ({ title: route.params?.userName || 'Chat Room' })}>
            {(props) => <ChatRoomScreen {...props} currentUser={user} socketVersion={socketVersion} foregroundRefreshTick={foregroundRefreshTick} onActiveChatChange={(id) => { activeChatId.current = id; }} />}
          </Stack.Screen>
          <Stack.Screen name="Settings" component={SettingsPlaceholder} />
        </> : <Stack.Screen name="Login" options={{ headerShown: false }}>
          {(props) => <LoginScreen {...props} onLoginSuccess={setUser} />}
        </Stack.Screen>}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
