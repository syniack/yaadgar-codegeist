// Dependency-free TF-IDF cosine similarity with a lexical precision gate.
// Ported conceptually from Yaadgar (ContextCon): raw semantic scores overlap
// between right and wrong matches, so reuse requires a precision gate.

const STOP = new Set(('the a an and or to of in on for with is are was were be been ' +
  'it this that i we you they he she my our your their me us them when after before ' +
  'not no yes can cannot cant wont dont doesnt didnt have has had do does did').split(' '));

export function tokenize(text = '') {
  return String(text).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/).map(t => t.replace(/^-+|-+$/g, ''))
    .filter(t => t.length > 2 && !STOP.has(t));
}

function termFreq(tokens) {
  const tf = new Map();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  return tf;
}

export function rankMatches(query, records, { limit = 3, gate = 0.16 } = {}) {
  const qTokens = tokenize(`${query.summary || ''} ${query.description || ''} ${(query.labels || []).join(' ')}`);
  if (!qTokens.length || !records.length) return [];
  const docs = records.map(r => tokenize(`${r.summary} ${r.description || ''} ${(r.labels || []).join(' ')}`));
  const df = new Map();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) || 0) + 1);
  const idf = t => Math.log((records.length + 1) / ((df.get(t) || 0) + 1)) + 1;
  const vec = tokens => {
    const v = new Map();
    for (const [t, c] of termFreq(tokens)) v.set(t, (1 + Math.log(c)) * idf(t));
    return v;
  };
  const qv = vec(qTokens);
  const qNorm = Math.sqrt([...qv.values()].reduce((s, x) => s + x * x, 0)) || 1;
  return records.map((r, i) => {
    const dv = vec(docs[i]);
    const dNorm = Math.sqrt([...dv.values()].reduce((s, x) => s + x * x, 0)) || 1;
    let dot = 0; const shared = [];
    for (const [t, w] of qv) if (dv.has(t)) { dot += w * dv.get(t); shared.push(t); }
    const score = dot / (qNorm * dNorm);
    // Precision gate: share of distinctive query terms present in the record.
    const coverage = shared.length / new Set(qTokens).size;
    return { ...r, score: +score.toFixed(3), coverage: +coverage.toFixed(3),
             sharedTerms: shared.slice(0, 8), reusable: score >= gate && coverage >= 0.25 };
  }).filter(m => m.score >= 0.12)
    .sort((a, b) => b.score - a.score).slice(0, limit);
}

export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  return (node.content || []).map(adfToText).join(' ');
}
