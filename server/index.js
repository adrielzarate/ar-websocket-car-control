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
    console.log('Cliente conectado:', socket.id);

    socket.on('mensaje', (data) => {
        socket.broadcast.emit('mensaje', data);
    });

    socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
    });
});

server.listen(3001, '0.0.0.0', () => console.log('Servidor HTTPS LAN escuchando en 3001'));