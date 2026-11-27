export function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function checkPasswordRules(password = '') {
  return {
    minLength: password.length >= 8 && password.length <= 128,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };
}

export function isPasswordStrong(password = '') {
  const rules = checkPasswordRules(password);
  return rules.minLength && rules.hasUpper && rules.hasLower && rules.hasNumber;
}

export function validateBlogForm({ title, summary, content, coverImage, tags }) {
  const errors = {};
  const trimmedTitle = (title || '').trim();
  const trimmedSummary = (summary || '').trim();
  const trimmedContent = (content || '').trim();
  const trimmedCover = (coverImage || '').trim();

  if (trimmedTitle.length < 5) {
    errors.title = 'Title must be at least 5 characters.';
  } else if (trimmedTitle.length > 150) {
    errors.title = 'Title cannot exceed 150 characters.';
  }

  if (trimmedSummary.length > 300) {
    errors.summary = 'Summary cannot exceed 300 characters.';
  }

  if (trimmedContent.length < 20) {
    errors.content = 'Content must be at least 20 characters.';
  }

  if (trimmedCover && !isValidHttpUrl(trimmedCover)) {
    errors.coverImage = 'Cover image must be a valid http/https URL.';
  }

  if (Array.isArray(tags) && tags.length > 10) {
    errors.tags = 'Maximum 10 tags allowed.';
  }

  return errors;
}
