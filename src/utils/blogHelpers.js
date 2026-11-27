export const FALLBACK_COVER_IMAGE =
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80';

const categoryPalette = [
  'bg-blue-50 text-blue-700 border-blue-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-cyan-50 text-cyan-700 border-cyan-200',
  'bg-purple-50 text-purple-700 border-purple-200',
  'bg-rose-50 text-rose-700 border-rose-200',
  'bg-amber-50 text-amber-700 border-amber-200',
];

export function getCategoryBadgeClass(seed = '') {
  if (!seed) return 'bg-slate-100 text-slate-700 border-slate-200';
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) {
    sum += seed.charCodeAt(i);
  }
  return categoryPalette[sum % categoryPalette.length];
}

export function getAvatarFallbackUrl(name = 'User') {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name || 'User'
  )}&background=4f46e5&color=fff&bold=true`;
}

export function formatDate(isoDate) {
  if (!isoDate) return 'Draft';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatReadTime(minutes) {
  const mins = Math.max(1, Number(minutes) || 1);
  return `${mins} min read`;
}

/**
 * Converts a flat array of comments (potentially with parentComment ObjectIds)
 * into a nested tree structure. Orphaned replies (e.g. from pagination boundaries)
 * are safely promoted to root so no comment is lost.
 */
export function buildCommentTree(comments = []) {
  const map = new Map();
  const roots = [];

  for (const comment of comments) {
    map.set(comment._id, { ...comment, replies: [] });
  }

  for (const comment of comments) {
    const node = map.get(comment._id);
    if (comment.parentComment && map.has(comment.parentComment)) {
      map.get(comment.parentComment).replies.push(node);
    } else {
      roots.push(node);
    }
  }

  // Sort replies chronologically (oldest first) so conversations read top-down
  for (const node of map.values()) {
    if (node.replies.length > 1) {
      node.replies.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
  }

  return roots;
}

export function getId(entity) {
  if (!entity) return '';
  return entity._id || entity.id || '';
}
