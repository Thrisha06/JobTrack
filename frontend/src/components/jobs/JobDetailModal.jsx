import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { formatDate, isSafeHttpUrl } from '../../utils/formatters.js';

export default function JobDetailModal({ isOpen, onClose, job, onEdit, onDelete }) {
  if (!job) return null;

  const hasSafeLink = isSafeHttpUrl(job.jobLink);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={job.jobTitle}
      subtitle={job.companyName}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onDelete?.(job)}
            style={{ marginRight: 'auto', color: 'var(--danger-text)' }}
          >
            <Trash2 size={15} aria-hidden="true" />
            Delete
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onEdit?.(job)}
          >
            <Pencil size={15} aria-hidden="true" />
            Edit
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <StatusBadge status={job.status} />
        {hasSafeLink && (
          <a
            href={job.jobLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            Open Job Posting
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="detail-grid">
        <div>
          <div className="detail-item-label">Location</div>
          <div className="detail-item-value">{job.location || 'Not specified'}</div>
        </div>
        <div>
          <div className="detail-item-label">Job Type</div>
          <div className="detail-item-value">{job.jobType || 'Full-time'}</div>
        </div>
        <div>
          <div className="detail-item-label">Salary</div>
          <div className="detail-item-value">{job.salary || 'Not specified'}</div>
        </div>
        <div>
          <div className="detail-item-label">Application Date</div>
          <div className="detail-item-value tabular-nums">
            {formatDate(job.applicationDate)}
          </div>
        </div>
      </div>

      <div>
        <div className="detail-item-label" style={{ marginBottom: '0.4rem' }}>
          Job Description / Notes
        </div>
        {job.jobDescription ? (
          <p className="detail-description">{job.jobDescription}</p>
        ) : (
          <p className="detail-description" style={{ color: 'var(--text-muted)' }}>
            No description or notes added for this application.
          </p>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <span>Added {formatDate(job.createdAt)}</span>
        <span>Last updated {formatDate(job.updatedAt)}</span>
      </div>
    </Modal>
  );
}
