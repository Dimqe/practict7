const http = require('http');
const fs = require('fs/promises');

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  if (req.url === '/error-handling' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      let fileNames;
      try {
        fileNames = JSON.parse(body);
        
        if (!Array.isArray(fileNames)) {
          throw new Error('Not an array');
        }
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid JSON or not an array' }));
      }

      const results = await Promise.allSettled(
        fileNames.map(file => fs.readFile(file, 'utf8'))
      );

      const successes = [];
      const failures = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          successes.push(result.value.replace(/\0|\r?\n|\r/g, ""));
        } else {
          failures.push(fileNames[index]);
        }
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        successes,
        failures,
        total: fileNames.length
      }));
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`Error-handling server listening on port ${port}`);
});