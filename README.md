# 📱→🖥️ Gyro Visualizer

Stream your phone's gyroscope to a 3D visualizer on your PC — no app install needed.

## How it works

```
Phone browser → WebSocket → Node.js server → PC browser (Three.js 3D cube)
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
node server.js
```

You'll see output like:
```
✅ Server running!

🖥️  Open VISUALIZER on your PC:
   http://localhost:3000/visualizer.html

📱 Open PHONE PAGE on your phone:
   http://192.168.x.x:3000/phone.html
```

### 3. Open the pages
- **PC**: Open `http://localhost:3000/visualizer.html` in your browser
- **Phone**: Open `http://192.168.x.x:3000/phone.html` on your phone (same Wi-Fi!)

### 4. Start streaming
Tap **"Start Streaming"** on your phone. The 3D cube on your PC will mirror your phone's orientation instantly.

## Notes

- **iOS**: You must tap the button — iOS requires a user gesture before granting gyro access
- **Android**: Works automatically in Chrome
- **Same Wi-Fi required**: Both devices must be on the same local network
- **HTTPS**: If your browser blocks DeviceOrientation on HTTP, try using Chrome on Android (it works on HTTP locally)

## Files

```
gyro-visualizer/
├── server.js              # Node.js WebSocket relay server
├── public/
│   ├── phone.html         # Open on your phone
│   └── visualizer.html    # Open on your PC
└── package.json
```
