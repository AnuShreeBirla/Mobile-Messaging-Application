# How to use LoopIn

## Start the app

Open two terminals in the project folder.

In the first terminal:

```sh
cd server
npm install
npm start
```

The server listens on port 3001. Check it at `http://localhost:3001/api/health`.

In the second terminal:

```sh
cd mobile
npm install
cp .env.example .env
npx expo start
```

Open Expo Go and scan the QR code, or press `a` / `i` to launch an emulator. For a physical phone, set `EXPO_PUBLIC_API_URL` in `mobile/.env` to your computer's LAN address, such as `http://192.168.1.20:3001`. The phone and computer need to be on the same network.

## Sign in

Use either account:

- `student@loopin.com` / `loopin123`
- `ananya@loopin.com` / `loopin123`

## Try the features

- Open a chat to read and send live messages.
- Type a message and leave the chat; the draft will be restored when you return.
- Turn off the backend, try sending a message, restart the backend, then tap the failed message to retry.
- Tap **Photo** in a chat to choose, preview, and send an image.
- Open **Settings** to change the server address, turn notifications on or off, or log out.
- Send a message from another account while the app is in the background, then tap its local notification to open the conversation.

The sample server keeps chat data in memory, so messages sent during a run are cleared when the server restarts. Notification alerts are local device notifications; remote push notifications are not configured.
