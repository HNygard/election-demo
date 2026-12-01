// Normalise one submitted answer. Phrases stay as one item ("better code review").
export function normalise(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (s.length < 2 || s.length > 40) return null;
  return s;
}

export class Cloud {
  constructor(question) {
    this.question = question;
    this.counts = new Map();
    this.total = 0;
  }
  add(raw) {
    const w = normalise(raw);
    if (!w) return false;
    this.counts.set(w, (this.counts.get(w) || 0) + 1);
    this.total++;
    return true;
  }
  snapshot() {
    const words = [...this.counts].map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text));
    return { question: this.question, total: this.total, words };
  }
}
