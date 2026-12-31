import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const books = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  title: `Book number ${i + 1}`,
  author: i % 2 ? 'Ada Page' : 'Sam Reader',
  isRead: i % 3 === 0,
}));
const tokens = new Set();
const listeners = new Set();

const announce = () => {
  for (const listener of listeners) listener.write('data: books-changed\n\n');
};

const readBody = async (req) => {
  let text = '';
  for await (const chunk of req) text += chunk;
  return text ? JSON.parse(text) : {};
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = `${req.method} ${url.pathname}`;
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:8081');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();

  if (route === 'POST /api/sessions') {
    const { userName, password } = await readBody(req);
    if (userName !== 'demo' || password !== 'demo') return send(401, { message: 'Wrong name or password.' });
    const token = randomUUID();
    tokens.add(token);
    return send(201, { token });
  }

  const token = req.headers.authorization?.replace('Bearer ', '') ?? url.searchParams.get('token');
  if (!tokens.has(token)) return send(401, { message: 'Sign in first.' });

  if (route === 'DELETE /api/sessions/current') {
    tokens.delete(token);
    return send(200, true);
  }

  if (route === 'GET /api/live') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    res.write(': connected\n\n');
    listeners.add(res);
    return req.on('close', () => listeners.delete(res));
  }

  if (route === 'GET /api/books') {
    const status = url.searchParams.get('status');
    const start = Number(url.searchParams.get('cursor') ?? 0);
    const matching = books.filter((b) => !status || b.isRead === (status === 'read'));
    const next = start + 10;
    return send(200, {
      items: matching.slice(start, next),
      nextCursor: next < matching.length ? String(next) : null,
    });
  }

  if (route === 'POST /api/books') {
    const { title, author } = await readBody(req);
    if (!title?.trim() || !author?.trim()) return send(400, { message: 'A book needs a title and an author.' });
    const book = { id: books.length + 1, title, author, isRead: false };
    books.unshift(book);
    announce();
    return send(201, book);
  }

  const id = Number(url.pathname.match(/^\/api\/books\/(\d+)$/)?.[1]);
  const book = books.find((b) => b.id === id);
  if (!book) return send(404, { message: 'Not found.' });
  if (req.method === 'GET') return send(200, book);
  if (req.method === 'PUT') {
    book.isRead = (await readBody(req)).isRead === true;
    announce();
    return send(200, book);
  }
  return send(405, { message: 'Not allowed.' });
}).listen(4000, '127.0.0.1', () => console.log('Shelf server on http://localhost:4000'));