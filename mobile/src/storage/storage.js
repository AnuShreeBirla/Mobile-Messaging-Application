import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = '@loopin_user_session';
const SERVER_KEY = '@loopin_server_url';

export async function saveUserSession(user) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getUserSession() {
  try {
    const user = JSON.parse(await AsyncStorage.getItem(USER_KEY));
    return user?.id && user?.email ? user : null;
  } catch {
    return null;
  }
}

export async function clearUserSession() {
  await AsyncStorage.removeItem(USER_KEY);
}

export async function saveServerUrlOverride(url) {
  const value = typeof url === 'string' ? url.trim() : '';
  if (value) await AsyncStorage.setItem(SERVER_KEY, value);
  else await AsyncStorage.removeItem(SERVER_KEY);
}

export async function getServerUrlOverride() {
  return (await AsyncStorage.getItem(SERVER_KEY)) || '';
}

const LAST_CHAT_KEY = '@loopin_last_chat';

export async function saveLastOpenedChat(chat) {
  await AsyncStorage.setItem(LAST_CHAT_KEY, JSON.stringify(chat));
}

export async function getLastOpenedChat() {
  try {
    const chat = JSON.parse(await AsyncStorage.getItem(LAST_CHAT_KEY));
    return chat?.chatId ? chat : null;
  } catch {
    return null;
  }
}

const DRAFT_PREFIX = '@loopin_draft_';

export async function saveMessageDraft(chatId, text) {
  const key = `${DRAFT_PREFIX}${chatId}`;
  if (text) await AsyncStorage.setItem(key, text);
  else await AsyncStorage.removeItem(key);
}

export async function getMessageDraft(chatId) {
  return (await AsyncStorage.getItem(`${DRAFT_PREFIX}${chatId}`)) || '';
}

export async function clearMessageDraft(chatId) {
  await AsyncStorage.removeItem(`${DRAFT_PREFIX}${chatId}`);
}
