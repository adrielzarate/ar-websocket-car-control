const https = require('https');
const fs = require('fs');
const { Server } = require('socket.io');

const options = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
};

const server = https.createServer(options);

const io = new Server(server, { cors: { origin: "*" } });

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('mensaje', (data) => {
        socket.broadcast.emit('mensaje', data);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

server.listen(3001, '0.0.0.0', () => console.log('Server HTTPS LAN listening in 3001'));