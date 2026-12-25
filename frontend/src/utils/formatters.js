export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

export const toDateInputValue = (value) => {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const isSafeHttpUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const INTERNAL_KEYWORDS = ['Mongo', 'TLS', 'connect', 'socket',
  'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'stack trace'];

const containsInternalKeyword = (value = '') => INTERNAL_KEYWORDS.some((kw) =>
  String(value).toLowerCase().includes(kw.toLowerCase())
);

export const parseApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return { message: fallback, fieldErrors: {} };

  const data = error.response?.data;
  const status = error.response?.status ?? error.status;
  const fieldErrors = {};

  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && !fieldErrors[item.field]) {
        const itemMessage = typeof item.message === 'string' ? item.message : '';
        if (itemMessage && !containsInternalKeyword(itemMessage)) {
          fieldErrors[item.field] = itemMessage;
        }
      }
    }
  }

  let message;

  // Network-level failures (no response, ECONNREFUSED, ETIMEDOUT, ENOTFOUND)
  if (!error.response && (error.code === 'ERR_NETWORK' ||
    error.code === 'ECONNREFUSED' ||
    error.code === 'ETIMEDOUT' ||
    error.code === 'ENOTFOUND')) {
    message = 'Unable to reach the server. Please verify the backend API is running.';
  }

  // HTTP 5xx responses
  if (!message && status && status >= 500) {
    message = status === 503
      ? 'The service is temporarily unavailable. Please try again later.'
      : 'Something went wrong on the server. Please try again later.';
  }

  if (!message) {
    const rawMessage =
      typeof data?.message === 'string' ? data?.message :
      typeof error.message === 'string' ? error.message :
      fallback;

    // Mask raw internal messages so they never appear in the UI
    message = containsInternalKeyword(rawMessage) ? fallback : rawMessage;
  }

  return { message, fieldErrors };
};
