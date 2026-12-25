import { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import AlertBanner from '../common/AlertBanner.jsx';
import { JOB_STATUSES, JOB_TYPES } from '../../utils/constants.js';
import { parseApiError, toDateInputValue } from '../../utils/formatters.js';
import { validateJobForm } from '../../utils/validators.js';

const buildInitialValues = (job) => ({
  companyName: job?.companyName || '',
  jobTitle: job?.jobTitle || '',
  location: job?.location || '',
  jobType: job?.jobType || 'Full-time',
  salary: job?.salary || '',
  applicationDate: toDateInputValue(job?.applicationDate),
  status: job?.status || 'Applied',
  jobDescription: job?.jobDescription || '',
  jobLink: job?.jobLink || '',
});

export default function JobFormModal({ isOpen, onClose, onSubmit, job }) {
  const isEditing = Boolean(job?.id);
  const [values, setValues] = useState(() => buildInitialValues(job));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValues(buildInitialValues(job));
      setErrors({});
      setFormError('');
      setIsSubmitting(false);
    }
  }, [isOpen, job]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const validationErrors = validateJobForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      companyName: values.companyName.trim(),
      jobTitle: values.jobTitle.trim(),
      location: values.location.trim(),
      jobType: values.jobType,
      salary: values.salary.trim(),
      applicationDate: values.applicationDate,
      status: values.status,
      jobDescription: values.jobDescription.trim(),
      jobLink: values.jobLink.trim(),
    };

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
    } catch (error) {
      const { message, fieldErrors } = parseApiError(
        error,
        `Failed to ${isEditing ? 'update' : 'create'} job application.`
      );
      setErrors(fieldErrors);
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onClose}
      title={isEditing ? 'Edit Job Application' : 'Add Job Application'}
      subtitle={
        isEditing
          ? 'Update application details and track stage progress.'
          : 'Log a new role you have applied to or are tracking.'
      }
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="job-application-form"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <span className="spinner spinner-sm spinner-light" aria-hidden="true" />
            )}
            {isSubmitting
              ? isEditing
                ? 'Saving…'
                : 'Adding…'
              : isEditing
                ? 'Save Changes'
                : 'Add Application'}
          </button>
        </>
      }
    >
      <form
        id="job-application-form"
        onSubmit={handleSubmit}
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <AlertBanner message={formError} />

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="job-companyName" className="form-label">
              Company Name<span className="required-mark">*</span>
            </label>
            <input
              id="job-companyName"
              name="companyName"
              type="text"
              className={`form-input ${errors.companyName ? 'has-error' : ''}`}
              placeholder="e.g., Acme Corp"
              value={values.companyName}
              onChange={handleChange}
              maxLength={150}
              required
              autoFocus
            />
            {errors.companyName && (
              <span className="form-error">{errors.companyName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="job-jobTitle" className="form-label">
              Job Title<span className="required-mark">*</span>
            </label>
            <input
              id="job-jobTitle"
              name="jobTitle"
              type="text"
              className={`form-input ${errors.jobTitle ? 'has-error' : ''}`}
              placeholder="e.g., Full Stack Developer"
              value={values.jobTitle}
              onChange={handleChange}
              maxLength={150}
              required
            />
            {errors.jobTitle && (
              <span className="form-error">{errors.jobTitle}</span>
            )}
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="job-location" className="form-label">
              Location
            </label>
            <input
              id="job-location"
              name="location"
              type="text"
              className={`form-input ${errors.location ? 'has-error' : ''}`}
              placeholder="e.g., Bengaluru / Remote"
              value={values.location}
              onChange={handleChange}
              maxLength={150}
            />
            {errors.location && (
              <span className="form-error">{errors.location}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="job-jobType" className="form-label">
              Job Type
            </label>
            <select
              id="job-jobType"
              name="jobType"
              className={`form-select ${errors.jobType ? 'has-error' : ''}`}
              value={values.jobType}
              onChange={handleChange}
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.jobType && (
              <span className="form-error">{errors.jobType}</span>
            )}
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="job-status" className="form-label">
              Status<span className="required-mark">*</span>
            </label>
            <select
              id="job-status"
              name="status"
              className={`form-select ${errors.status ? 'has-error' : ''}`}
              value={values.status}
              onChange={handleChange}
              required
            >
              {JOB_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && (
              <span className="form-error">{errors.status}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="job-applicationDate" className="form-label">
              Application Date<span className="required-mark">*</span>
            </label>
            <input
              id="job-applicationDate"
              name="applicationDate"
              type="date"
              className={`form-input ${errors.applicationDate ? 'has-error' : ''}`}
              value={values.applicationDate}
              onChange={handleChange}
              required
            />
            {errors.applicationDate && (
              <span className="form-error">{errors.applicationDate}</span>
            )}
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="job-salary" className="form-label">
              Salary / Compensation
            </label>
            <input
              id="job-salary"
              name="salary"
              type="text"
              className={`form-input ${errors.salary ? 'has-error' : ''}`}
              placeholder="e.g., $100,000 - $120,000"
              value={values.salary}
              onChange={handleChange}
              maxLength={100}
            />
            {errors.salary && (
              <span className="form-error">{errors.salary}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="job-jobLink" className="form-label">
              Job Posting URL
            </label>
            <input
              id="job-jobLink"
              name="jobLink"
              type="url"
              className={`form-input ${errors.jobLink ? 'has-error' : ''}`}
              placeholder="https://careers.company.com/role"
              value={values.jobLink}
              onChange={handleChange}
              maxLength={2048}
            />
            {errors.jobLink && (
              <span className="form-error">{errors.jobLink}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="job-jobDescription" className="form-label">
            Job Description / Notes
          </label>
          <textarea
            id="job-jobDescription"
            name="jobDescription"
            className={`form-textarea ${errors.jobDescription ? 'has-error' : ''}`}
            placeholder="Paste key responsibilities, tech stack, interview notes, or recruiter details…"
            value={values.jobDescription}
            onChange={handleChange}
            maxLength={5000}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
            {errors.jobDescription ? (
              <span className="form-error">{errors.jobDescription}</span>
            ) : (
              <span className="form-hint">Optional notes up to 5,000 characters.</span>
            )}
            <span className="form-hint tabular-nums">
              {values.jobDescription.length}/5000
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
