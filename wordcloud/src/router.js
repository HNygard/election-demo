import express from 'express';
import QRCode from 'qrcode';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Cloud } from './words.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// Mount with: app.use('/wordcloud', createWordcloudRouter())
// Mount it BEFORE request logging and the voter-data middleware, so answers, IPs and
// user agents are never logged or collected for this part of the site.
export function createWordcloudRouter({
  question = process.env.WORDCLOUD_QUESTION || 'What are your wishes for AI in development? What are you missing?',
  publicUrl = process.env.WORDCLOUD_PUBLIC_URL,           // e.g. https://election.hnygard.no/wordcloud/
} = {}) {
  const cloud = new Cloud(question);
  const router = express.Router();
  router.use(express.json({ limit: '2kb' }));

  // Live updates (server-sent events), at most one push per 250 ms.
  const clients = new Set();
  let pending = false;
  function broadcast() {
    if (pending) return;
    pending = true;
    setTimeout(() => {
      pending = false;
      const data = `data: ${JSON.stringify(cloud.snapshot())}\n\n`;
      for (const res of clients) res.write(data);
    }, 250);
  }

  router.get('/api/state', (req, res) => res.json(cloud.snapshot()));

  router.get('/api/stream', (req, res) => {
    res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write(`data: ${JSON.stringify(cloud.snapshot())}\n\n`);
    clients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    req.on('close', () => { clearInterval(ping); clients.delete(res); });
  });

  router.post('/api/submit', (req, res) => {
    const words = Array.isArray(req.body?.words) ? req.body.words.slice(0, 5) : [req.body?.word];
    let added = 0;
    for (const w of words) if (cloud.add(w)) added++;
    if (!added) return res.status(400).json({ ok: false, error: 'Write 2-40 characters' });
    broadcast();
    res.json({ ok: true, added });
  });

  // Address shown on the screen page and in the QR code.
  const joinUrl = req => publicUrl
    || `${req.get('x-forwarded-proto') || req.protocol}://${req.get('x-forwarded-host') || req.get('host')}${req.baseUrl}/`;
  router.get('/api/qr.svg', async (req, res) => {
    res.type('image/svg+xml').send(await QRCode.toString(joinUrl(req), { type: 'svg', margin: 1, color: { dark: '#ffffff', light: '#00000000' } }));
  });
  router.get('/api/join-url', (req, res) => res.json({ url: joinUrl(req) }));

  router.use(express.static(path.join(here, '..', 'public')));
  return router;
}
