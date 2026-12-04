import http from 'node:http';
import fs from 'node:fs';

const logPath = '/tmp/waitlist-log.json';
const hits = [];

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    send(res, 204, {});
    return;
  }
  if (req.method === 'POST' && req.url.startsWith('/waitlist')) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString('utf8');
    let body = {};
    try {
      body = JSON.parse(raw || '{}');
    } catch {
      body = { raw };
    }
    const email = String(body.email || '');
    const hit = { t: Date.now(), email, body };
    hits.push(hit);
    fs.writeFileSync(logPath, JSON.stringify(hits, null, 2));
    const delay = email.includes('slow@') ? 1500 : 40;
    const status = email.includes('fail@') ? 500 : email.includes('bad@') ? 400 : 200;
    setTimeout(() => {
      send(res, status, status === 400 ? { error: 'invalid_email' } : { ok: true });
    }, delay);
    return;
  }
  send(res, 404, { error: 'not_found' });
});

server.listen(3999, '127.0.0.1', () => {
  console.log('mock waitlist on http://127.0.0.1:3999/waitlist');
});
