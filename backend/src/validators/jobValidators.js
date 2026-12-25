import { body, param, query } from 'express-validator';
import { JOB_STATUSES, JOB_TYPES } from '../models/Job.js';

const URL_OPTIONS = {
  protocols: ['http', 'https'],
  require_protocol: true,
};

const SORT_OPTIONS = [
  'newest',
  'oldest',
  'applicationDate_desc',
  'applicationDate_asc',
  'company_asc',
  'company_desc',
];

const UPDATABLE_FIELDS = [
  'companyName',
  'jobTitle',
  'location',
  'jobType',
  'salary',
  'applicationDate',
  'status',
  'jobDescription',
  'jobLink',
];

export const jobIdValidation = [
  param('id').isMongoId().withMessage('Invalid job application ID.'),
];

export const createJobValidation = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required.')
    .isLength({ max: 150 })
    .withMessage('Company name cannot exceed 150 characters.'),

  body('jobTitle')
    .trim()
    .notEmpty()
    .withMessage('Job title is required.')
    .isLength({ max: 150 })
    .withMessage('Job title cannot exceed 150 characters.'),

  body('location')
    .optional()
    .isString()
    .withMessage('Location must be text.')
    .trim()
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters.'),

  body('jobType')
    .optional()
    .isString()
    .withMessage('Job type must be text.')
    .trim()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}.`),

  body('salary')
    .optional()
    .isString()
    .withMessage('Salary must be text.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Salary cannot exceed 100 characters.'),

  body('applicationDate')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Application date must be a valid ISO 8601 date.')
    .toDate(),

  body('status')
    .optional()
    .isString()
    .withMessage('Status must be text.')
    .trim()
    .isIn(JOB_STATUSES)
    .withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}.`),

  body('jobDescription')
    .optional()
    .isString()
    .withMessage('Job description must be text.')
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Job description cannot exceed 5000 characters.'),

  body('jobLink')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Job link must be text.')
    .trim()
    .isLength({ max: 2048 })
    .withMessage('Job link cannot exceed 2048 characters.')
    .isURL(URL_OPTIONS)
    .withMessage('Job link must be a valid http:// or https:// URL.'),
];

export const updateJobValidation = [
  ...jobIdValidation,

  body().custom((value) => {
    if (!value || typeof value !== 'object') {
      throw new Error('Request body must be a JSON object.');
    }

    const hasUpdatableField = UPDATABLE_FIELDS.some((field) =>
      Object.prototype.hasOwnProperty.call(value, field)
    );

    if (!hasUpdatableField) {
      throw new Error('Provide at least one valid job field to update.');
    }

    return true;
  }),

  body('companyName')
    .optional()
    .isString()
    .withMessage('Company name must be text.')
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty.')
    .isLength({ max: 150 })
    .withMessage('Company name cannot exceed 150 characters.'),

  body('jobTitle')
    .optional()
    .isString()
    .withMessage('Job title must be text.')
    .trim()
    .notEmpty()
    .withMessage('Job title cannot be empty.')
    .isLength({ max: 150 })
    .withMessage('Job title cannot exceed 150 characters.'),

  body('location')
    .optional()
    .isString()
    .withMessage('Location must be text.')
    .trim()
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters.'),

  body('jobType')
    .optional()
    .isString()
    .withMessage('Job type must be text.')
    .trim()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}.`),

  body('salary')
    .optional()
    .isString()
    .withMessage('Salary must be text.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Salary cannot exceed 100 characters.'),

  body('applicationDate')
    .optional()
    .isISO8601()
    .withMessage('Application date must be a valid ISO 8601 date.')
    .toDate(),

  body('status')
    .optional()
    .isString()
    .withMessage('Status must be text.')
    .trim()
    .isIn(JOB_STATUSES)
    .withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}.`),

  body('jobDescription')
    .optional()
    .isString()
    .withMessage('Job description must be text.')
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Job description cannot exceed 5000 characters.'),

  body('jobLink')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Job link must be text.')
    .trim()
    .isLength({ max: 2048 })
    .withMessage('Job link cannot exceed 2048 characters.')
    .isURL(URL_OPTIONS)
    .withMessage('Job link must be a valid http:// or https:// URL.'),
];

export const getJobsQueryValidation = [
  query('status')
    .optional()
    .isString()
    .trim()
    .isIn(JOB_STATUSES)
    .withMessage(`Status filter must be one of: ${JOB_STATUSES.join(', ')}.`),

  query('jobType')
    .optional()
    .isString()
    .trim()
    .isIn(JOB_TYPES)
    .withMessage(`Job type filter must be one of: ${JOB_TYPES.join(', ')}.`),

  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters.'),

  query('sort')
    .optional()
    .isIn(SORT_OPTIONS)
    .withMessage(`Sort must be one of: ${SORT_OPTIONS.join(', ')}.`),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be an integer between 1 and 100.')
    .toInt(),
];
