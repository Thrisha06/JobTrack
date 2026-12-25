import { JOB_STATUSES, JOB_TYPES } from './constants.js';
import { isSafeHttpUrl } from './formatters.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getPasswordChecks = (password = '') => ({
  length: password.length >= 8 && password.length <= 128,
  lowercase: /[a-z]/.test(password),
  uppercase: /[A-Z]/.test(password),
  number: /\d/.test(password),
});

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
};

export const validateRegisterForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) {
    errors.name = 'Name is required.';
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const checks = getPasswordChecks(password);
  if (!password) {
    errors.password = 'Password is required.';
  } else if (!checks.length) {
    errors.password = 'Password must be between 8 and 128 characters.';
  } else if (!checks.lowercase || !checks.uppercase || !checks.number) {
    errors.password =
      'Password must include uppercase, lowercase, and at least one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
};

export const validateJobForm = (values) => {
  const errors = {};

  if (!values.companyName?.trim()) {
    errors.companyName = 'Company name is required.';
  } else if (values.companyName.trim().length > 150) {
    errors.companyName = 'Company name cannot exceed 150 characters.';
  }

  if (!values.jobTitle?.trim()) {
    errors.jobTitle = 'Job title is required.';
  } else if (values.jobTitle.trim().length > 150) {
    errors.jobTitle = 'Job title cannot exceed 150 characters.';
  }

  if (values.location && values.location.trim().length > 150) {
    errors.location = 'Location cannot exceed 150 characters.';
  }

  if (values.jobType && !JOB_TYPES.includes(values.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  if (values.salary && values.salary.trim().length > 100) {
    errors.salary = 'Salary cannot exceed 100 characters.';
  }

  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required.';
  }

  if (!JOB_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid status.';
  }

  if (values.jobDescription && values.jobDescription.length > 5000) {
    errors.jobDescription = 'Job description cannot exceed 5000 characters.';
  }

  if (values.jobLink?.trim() && !isSafeHttpUrl(values.jobLink)) {
    errors.jobLink = 'Job link must be a valid http:// or https:// URL.';
  }

  return errors;
};
