const http = require('http');
const fs = require('fs/promises');

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  if (req.url === '/parallel' && req.method === 'GET') {
    const start = Date.now();

    try {
      const files = ['a.txt', 'b.txt', 'c.txt'];
      
      const readPromises = files.map(file => fs.readFile(file, 'utf8'));
      const results = await Promise.all(readPromises);

      const elapsedMs = Date.now() - start;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        combined: results.map(text => text.replace(/\0|\r?\n|\r/g, "")).join(''),
        elapsedMs
      }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Parallel read failed' }));
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`Parallel server listening on port ${port}`);
});