// Smoke test against a running server: node wordcloud/src/smoke.mjs http://localhost:3000/wordcloud
// Adds a few test answers. Restart the server afterwards to clear them.
const base = process.argv[2] || 'http://localhost:3000/wordcloud';
const post = (p, body) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

for (const w of ['better code review', 'Tests', 'tests', 'docs', 'tests', 'faster builds', '<script>alert(1)</script>', 'context', 'better code review', 'x']) {
  const r = await post('/api/submit', { word: w });
  console.log(r.status, JSON.stringify(w));
}
console.log(JSON.stringify(await (await fetch(base + '/api/state')).json()));
