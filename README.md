# LoopIn

A student-focused mobile messaging app built with Expo and React Native, backed by an Express and Socket.IO server.

## Features

- Demo student login with session persistence
- Conversation list with unread counts, refresh, and resume-last-chat
- Real-time text and image messages, send status, retry, and per-chat drafts
- Image picker previews and server uploads
- Local notifications with tap-to-open chat navigation
- Settings for notifications, backend URL, and logout

The demo server stores chats and messages in memory; restarting it resets message activity. Local notifications are supported. Remote push notifications are not configured.

## Requirements

- Node.js 18 or newer and npm
- Expo Go for device development, or an Android/iOS simulator

## Start the backend

```sh
cd server
npm install
npm start
```

The server listens on port 3001. Check it at `http://localhost:3001/api/health`.

## Start the mobile app

In another terminal:

```sh
cd mobile
npm install
cp .env.example .env
npx expo start
```

The default backend URL is `http://localhost:3001`, which works for a simulator on the same computer. For a physical phone, set `EXPO_PUBLIC_API_URL` in `mobile/.env` to the computer’s LAN address, for example `http://192.168.1.20:3001`, or enter a reachable server URL from the Login or Settings screen. Keep the phone and computer on the same network and allow inbound connections to port 3001.

For a distributed build, deploy the Express/Socket.IO server to a public HTTPS host that supports WebSockets and file uploads, then set `EXPO_PUBLIC_API_URL` in the EAS build environment. Do not use localhost in a build installed on another device.

## Demo accounts

- `student@loopin.com` / `loopin123`
- `ananya@loopin.com` / `loopin123`

## Project layout

- `mobile/`: Expo app, screens, navigation, UI components, and client services
- `server/`: Express API, Socket.IO events, demo data, and image uploads
- `PROJECT_GUIDE.md`: architecture and implementation notes
- `HOW_TO_USE.md`: walkthrough for running and trying the app
