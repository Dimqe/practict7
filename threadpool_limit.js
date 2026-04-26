const http = require('http');
const crypto = require('crypto');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  if (req.url === '/threadpool-limit' && req.method === 'GET') {
    const start = Date.now();
    const tasksCount = 8;
    let completedTasks = 0;

    for (let i = 0; i < tasksCount; i++) {
      crypto.pbkdf2('secret', 'salt', 100000, 64, 'sha512', () => {
        completedTasks++;

        if (completedTasks === tasksCount) {
          const durationMs = Date.now() - start;
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            tasks: tasksCount,
            durationMs
          }));
        }
      });
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`Threadpool test server listening on port ${port}`);
});