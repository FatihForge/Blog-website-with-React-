// Curated image collection
const blogImages = [
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
];

const categories = [
  { name: 'Technology', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { name: 'Web Dev', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { name: 'React & JS', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  { name: 'Design & UI', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { name: 'Cloud & AI', color: 'bg-rose-100 text-rose-700 border-rose-200' },
  { name: 'Career Tips', color: 'bg-amber-100 text-amber-700 border-amber-200' },
];

const authors = [
  { name: 'Alex Johnson', role: 'Staff Frontend Engineer', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
  { name: 'Sophia Chen', role: 'Full Stack Architect', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80' },
  { name: 'Marcus Miller', role: 'UI/UX Specialist', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80' },
  { name: 'Elena Rostova', role: 'DevOps & Cloud Lead', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80' },
  { name: 'David Kim', role: 'Open Source Contributor', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
];

/**
 * Returns deterministic visual metadata for a given post id.
 */
export function getPostMeta(id) {
  const imgIndex = (id - 1) % blogImages.length;
  const catIndex = (id - 1) % categories.length;
  const authorIndex = (id - 1) % authors.length;
  const readTime = `${Math.max(3, (id % 5) + 3)} min read`;
  const day = (id % 28) + 1;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[(id - 1) % 12];
  const date = `${month} ${day < 10 ? '0' + day : day}, 2026`;

  return {
    image: blogImages[imgIndex],
    category: categories[catIndex],
    author: authors[authorIndex],
    readTime,
    date,
  };
}

/**
 * Capitalize the first letter of a string.
 */
export function capitalizeFirstLetter(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Formats the raw API body text into paragraphs directly from the API response.
 * JSONPlaceholder body sentences are separated by newlines (\n).
 */
export function formatBodyParagraphs(body) {
  if (!body) return [];

  return body
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
    .map(capitalizeFirstLetter);
}
