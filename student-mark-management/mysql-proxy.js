// Transparent TCP proxy from port 3306 to MySQL 8.4 on port 3307
const net = require('net');

const PROXY_PORT = 3306;
const TARGET_PORT = 3307;
const TARGET_HOST = '127.0.0.1';

const server = net.createServer((socket) => {
  const target = net.connect(TARGET_PORT, TARGET_HOST, () => {
    socket.pipe(target);
    target.pipe(socket);
  });

  target.on('error', (err) => {
    socket.destroy();
  });

  socket.on('error', (err) => {
    target.destroy();
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PROXY_PORT} is already in use by native MySQL.`);
  } else {
    console.error('Proxy server error:', err.message);
  }
});

server.listen(PROXY_PORT, '127.0.0.1', () => {
  console.log(`[MySQL Proxy] Transparently forwarding localhost:${PROXY_PORT} -> localhost:${TARGET_PORT}`);
});
