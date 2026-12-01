# LoopIn project guide

LoopIn is a student messaging app with an Expo/React Native client and an Express/Socket.IO server.

## Main folders

- `mobile/src/screens/` contains sign-in, chat list, conversation, and settings screens.
- `mobile/src/components/` contains reusable chat rows, message bubbles, composer, and loading UI.
- `mobile/src/services/` contains REST calls, the Socket.IO client, and local notifications.
- `mobile/src/storage/` saves the signed-in user, last opened chat, drafts, preferences, and server address with AsyncStorage.
- `server/routes/` contains login, chat, message, and image upload endpoints.
- `server/data/demoData.js` stores sample users and conversations in memory.

## How messages move

The app loads chat lists and message history through the REST API. When a message is sent, the server saves it and broadcasts updates over Socket.IO. Chat screens join a Socket.IO room so incoming messages appear without polling. Each outgoing message has a client ID so retries do not create duplicate messages.

Images are selected with Expo Image Picker, previewed before sending, uploaded to the server, then shown to chat participants. Text drafts are saved separately for each conversation.

## Notifications and app lifecycle

The app schedules local notifications for incoming messages when the user is not already viewing that conversation. Tapping an alert opens the matching chat. When the app returns to the foreground, the socket reconnects and the chat list refreshes.

## Storage note

The backend uses in-memory sample data. Restarting the server resets message activity and uploaded demo files may be removed when the server's filesystem is reset. This project does not configure remote push notifications or a production database.
