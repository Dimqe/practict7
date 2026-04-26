const http = require('http');
const fs = require('fs/promises');

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  if (req.url === '/sequential' && req.method === 'GET') {
    const start = Date.now();

    try {
      const a = await fs.readFile('a.txt', 'utf8');
      const b = await fs.readFile('b.txt', 'utf8');
      const c = await fs.readFile('c.txt', 'utf8');

      const elapsedMs = Date.now() - start;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        combined: (a + b + c).replace(/\r?\n|\r/g, "").trim(), 
        elapsedMs
      }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'File read failed' }));
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});