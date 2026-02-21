const store = new Map();
const CAPTCHA_TTL_MS = 5 * 60 * 1000; // 5 min

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generate() {
  const a = randomInt(1, 15);
  const b = randomInt(1, 15);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  store.set(id, {
    answer: a + b,
    createdAt: Date.now()
  });
  return { id, question: `¿Cuánto es ${a} + ${b}?`, answer: a + b };
}

function verify(id, userAnswer) {
  const entry = store.get(id);
  if (!entry) return { valid: false, reason: 'captcha_expired' };
  if (Date.now() - entry.createdAt > CAPTCHA_TTL_MS) {
    store.delete(id);
    return { valid: false, reason: 'captcha_expired' };
  }
  const valid = Number(userAnswer) === entry.answer;
  store.delete(id);
  return { valid };
}

function cleanup() {
  const now = Date.now();
  for (const [id, entry] of store.entries()) {
    if (now - entry.createdAt > CAPTCHA_TTL_MS) store.delete(id);
  }
}
setInterval(cleanup, 60000);

module.exports = { generate, verify };
