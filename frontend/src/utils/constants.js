export const TOKEN_STORAGE_KEY = 'jobtrack_token';

export const JOB_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance',
  'Remote',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Added' },
  { value: 'oldest', label: 'Oldest Added' },
  { value: 'applicationDate_desc', label: 'Application Date (Newest)' },
  { value: 'applicationDate_asc', label: 'Application Date (Oldest)' },
  { value: 'company_asc', label: 'Company (A–Z)' },
  { value: 'company_desc', label: 'Company (Z–A)' },
];

export const STATUS_COLORS = {
  Applied: {
    color: '#2563eb',
    bg: '#eff6ff',
    text: '#1d4ed8',
    border: '#bfdbfe',
  },
  Interview: {
    color: '#d97706',
    bg: '#fffbeb',
    text: '#b45309',
    border: '#fde68a',
  },
  Offer: {
    color: '#059669',
    bg: '#ecfdf5',
    text: '#047857',
    border: '#a7f3d0',
  },
  Rejected: {
    color: '#dc2626',
    bg: '#fef2f2',
    text: '#b91c1c',
    border: '#fecaca',
  },
};

export const DEFAULT_PAGE_LIMIT = 10;
