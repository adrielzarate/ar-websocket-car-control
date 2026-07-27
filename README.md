# AR WebSocket Car Control

Control a virtual car in Augmented Reality using your phone as a remote control. The car appears in your real environment through a Meta Quest 3 headset, while your phone's buttons and gyroscope steer it.

![AR Car Control Demo](car.gif)

## Architecture

```
Phone App (Controller) → WebSocket Server → Car Controller App (AR/Quest 3)
```

The phone sends `{ throttle, steer }` commands at ~60fps via WebSocket. The server broadcasts them to all connected clients. The AR app receives the commands and applies simple physics to move a 3D car model.

## Requirements

- **Node.js** 18+ and npm
- **Meta Quest 3** headset (for AR experience)
- **A smartphone** with a modern browser (for the controller)
- **SSL certificates** (`key.pem` and `cert.pem`) for HTTPS (required for gyroscope access on iOS and WebXR on Quest)
- Both devices must be on the **same local network**

## Project Structure

```
ar-websocket-car-control/
├── server/                  # WebSocket relay server
├── controller-app/               # Phone controller web app
├── car-app/      # AR app for Meta Quest 3
└── README.md
```

## Installation

Clone the repository and install dependencies for each component:

```bash
# Clone the repo
git clone <repository-url>
cd ar-websocket-car-control

# Install server dependencies
cd server
npm install

# Install phone app dependencies
cd ../controller-app
npm install

# Install car controller app dependencies
cd ../car-app
npm install
```

## SSL Certificates

HTTPS is required for all three components. You need SSL certificates in the `server/` directory:

```bash
cd server

# Generate self-signed certificates (for development only)
openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes
```

For the **controller-app**, update the certificate paths in `controller-app/vite.config.js`:

```js
server: {
  https: {
    key: fs.readFileSync('/path/to/your/key.pem'),
    cert: fs.readFileSync('/path/to/your/cert.pem'),
  },
  host: '0.0.0.0',
  port: 5173,
}
```

The **car-app** uses `vite-plugin-mkcert` which generates certificates automatically.

## Running the Apps

You must update the server IP address in both client apps to match your local network.

### 1. Server

```bash
cd server
node index.js
```

The server runs on `https://0.0.0.0:3001`.

### 2. Phone App (Controller)

```bash
cd controller-app
npm run dev
```

The app runs on `https://0.0.0.0:5173`. Open this URL on your phone's browser.

**Controls:**
- **Throttle**: Tap the forward/backward buttons
- **Steer**: Rotate your phone (gyroscope)

### 3. Car Controller App (AR)

```bash
cd car-app
npm run dev
```

The app runs on `https://0.0.0.0:8081`. Open this URL on your Meta Quest 3 browser to start the AR session.

**Features:**
- Displays a 3D car model in your real environment
- Responds to throttle and steering commands from the phone
- Simple physics: acceleration, friction, max speed, proportional turning

## Configuration

### Server IP

Both client apps connect to a hardcoded IP address. Update these files to match your network:

- `controller-app/src/main.js` — look for the Socket.IO connection URL
- `car-app/src/index.js` — look for the Socket.IO connection URL

Replace `192.168.1.121` with your server's local IP address.

### Physics Parameters

Adjust car behavior in `car-app/src/index.js`:

| Parameter   | Default | Description                  |
| ----------- | ------- | ---------------------------- |
| `maxSpeed`  | 0.06    | Maximum movement speed       |
| `accel`     | 0.00006 | Acceleration per frame       |
| `maxTurn`   | 0.001   | Maximum turning rate         |
| `friction`  | 0.90    | Speed decay factor per frame |

## Technologies

- **Server**: Node.js, Socket.IO
- **Phone App**: Vite, Socket.IO Client
- **Car Controller App**: Vite, Three.js, IWSDK (WebXR), Socket.IO Client

## License

ISC
