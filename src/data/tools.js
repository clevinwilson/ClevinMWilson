import { icons, words } from './icons.js';

const bySlug = Object.fromEntries(icons.map((i) => [i.slug, i]));
const wordBySlug = Object.fromEntries(words.map((w) => [w.slug, w]));

/** The seven resume groups, in resume order. */
export const groups = [
  { title: 'Languages', items: ['javascript', 'typescript', 'python'] },
  {
    title: 'AI & Generative AI',
    items: ['langchain', 'qdrant', 'huggingface', 'bge-m3', 'rrf', 'rag', 'openvino', 'tesseract', 'pymupdf'],
    note: 'RAG, prompt engineering, LLM integration, document extraction, vector and hybrid search, semantic chunking, multi-query retrieval, reciprocal rank fusion, BGE reranking.',
  },
  { title: 'Frontend', items: ['react', 'nextjs', 'angular', 'reactnative', 'redux', 'tailwindcss'] },
  { title: 'Backend', items: ['nodejs', 'express', 'fastapi', 'socketio'] },
  { title: 'Databases', items: ['postgresql', 'mongodb', 'mysql', 'redis', 'firebase'] },
  { title: 'Cloud & DevOps', items: ['amazonwebservices', 'docker', 'nginx', 'git'] },
  { title: 'Tools & Libraries', items: ['electron', 'prisma', 'stripe', 'miro', 'threejs'] },
];

/** Flat list for the 3D cloud: every logo, then every word mark. */
export const cloudItems = [
  ...icons.map((i) => ({ ...i, kind: 'logo' })),
  ...words.map((w) => ({ ...w, kind: 'word', color: '#b388f5' })),
];

export function resolve(slug) {
  return bySlug[slug] ?? wordBySlug[slug] ?? null;
}

export { icons, words };

/**
 * Even distribution over a sphere. A naive random scatter clumps badly;
 * the golden-angle spiral does not.
 */
export function fibonacciSphere(count, radius = 1) {
  const points = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1 || 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    points.push([Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius]);
  }
  return points;
}
