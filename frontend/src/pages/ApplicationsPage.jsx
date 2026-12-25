import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import {
  createJob,
  deleteJob,
  getJobs,
  updateJob,
} from '../services/jobService.js';
import StatusBadge from '../components/common/StatusBadge.jsx';
import AlertBanner from '../components/common/AlertBanner.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import JobFormModal from '../components/jobs/JobFormModal.jsx';
import JobDetailModal from '../components/jobs/JobDetailModal.jsx';
import {
  DEFAULT_PAGE_LIMIT,
  JOB_STATUSES,
  JOB_TYPES,
  SORT_OPTIONS,
} from '../utils/constants.js';
import { formatDate, parseApiError } from '../utils/formatters.js';

const getInitialStatus = (searchParams) => {
  const param = searchParams.get('status');
  return param && JOB_STATUSES.includes(param) ? param : '';
};

export default function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(() =>
    getInitialStatus(searchParams)
  );
  const [jobTypeFilter, setJobTypeFilter] = useState(
    searchParams.get('jobType') || ''
  );
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(searchInput, 300);

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [deletingJob, setDeletingJob] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || jobTypeFilter || sortBy !== 'newest'
  );

  const loadJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      const data = await getJobs({
        search: debouncedSearch.trim(),
        status: statusFilter,
        jobType: jobTypeFilter,
        sort: sortBy,
        page,
        limit: DEFAULT_PAGE_LIMIT,
      });
      setJobs(data.jobs);
      setPagination(data.pagination);
    } catch (err) {
      const { message } = parseApiError(err, 'Failed to load job applications.');
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortBy, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    const nextParams = {};
    if (statusFilter) nextParams.status = statusFilter;
    if (jobTypeFilter) nextParams.jobType = jobTypeFilter;
    if (debouncedSearch.trim()) nextParams.search = debouncedSearch.trim();
    setSearchParams(nextParams, { replace: true });
  }, [statusFilter, jobTypeFilter, debouncedSearch, setSearchParams]);

  const handleResetFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setJobTypeFilter('');
    setSortBy('newest');
    setPage(1);
  };

  const handleFormSubmit = async (payload) => {
    if (editingJob) {
      await updateJob(editingJob.id, payload);
      showToast('Application updated successfully.');
    } else {
      await createJob(payload);
      showToast('Application added successfully.');
    }
    setIsFormOpen(false);
    setEditingJob(null);
    await loadJobs();
  };

  const handleConfirmDelete = async () => {
    if (!deletingJob) return;
    try {
      setIsDeleting(true);
      await deleteJob(deletingJob.id);
      showToast('Application deleted.');
      setDeletingJob(null);
      setSelectedJob(null);

      if (jobs.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadJobs();
      }
    } catch (err) {
      const { message } = parseApiError(err, 'Failed to delete application.');
      showToast(message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  const pageNumbers = [];
  const totalPages = pagination.totalPages || 0;
  for (let i = 1; i <= totalPages; i += 1) {
    if (
      i === 1 ||
      i === totalPages ||
      Math.abs(i - pagination.page) <= 1
    ) {
      pageNumbers.push(i);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Applications</h1>
          <p className="page-subtitle">
            Search, filter, update, and organize all your applications in one place.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingJob(null);
            setIsFormOpen(true);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          Add Application
        </button>
      </div>

      <AlertBanner
        message={error}
        action={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadJobs}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        }
      />

      <section className="card" aria-label="Job applications list">
        <div className="toolbar">
          <div className="toolbar-search">
            <label htmlFor="applications-search" className="sr-only">
              Search applications
            </label>
            <div className="input-with-icon">
              <Search size={16} className="input-icon-left" aria-hidden="true" />
              <input
                id="applications-search"
                type="search"
                className="form-input pad-left"
                placeholder="Search company, role, or location…"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="toolbar-select">
            <label htmlFor="filter-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="filter-status"
              className="form-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              {JOB_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="toolbar-select">
            <label htmlFor="filter-jobType" className="sr-only">
              Filter by job type
            </label>
            <select
              id="filter-jobType"
              className="form-select"
              value={jobTypeFilter}
              onChange={(e) => {
                setJobTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Job Types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="toolbar-select">
            <label htmlFor="sort-jobs" className="sr-only">
              Sort applications
            </label>
            <select
              id="sort-jobs"
              className="form-select"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleResetFilters}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        {isLoading ? (
          <LoadingState label="Loading job applications…" />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={
              hasActiveFilters
                ? 'No matching applications found'
                : 'No job applications yet'
            }
            description={
              hasActiveFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'Start tracking your opportunities by adding your first application.'
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleResetFilters}
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setEditingJob(null);
                    setIsFormOpen(true);
                  }}
                >
                  <Plus size={16} aria-hidden="true" />
                  Add Application
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrapper desktop-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Role &amp; Company</th>
                    <th>Location / Type</th>
                    <th>Salary</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <button
                          type="button"
                          className="job-primary-btn"
                          onClick={() => setSelectedJob(job)}
                        >
                          <span className="job-title-text">{job.jobTitle}</span>
                          <span className="job-company-text">{job.companyName}</span>
                        </button>
                      </td>
                      <td>
                        <div className="job-meta-stack">
                          <span>{job.location || '—'}</span>
                          <span className="job-meta-sub">
                            {job.jobType || 'Full-time'}
                          </span>
                        </div>
                      </td>
                      <td>{job.salary || '—'}</td>
                      <td className="tabular-nums">
                        {formatDate(job.applicationDate)}
                      </td>
                      <td>
                        <StatusBadge status={job.status} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setSelectedJob(job)}
                            aria-label={`View ${job.jobTitle} at ${job.companyName}`}
                            title="View details"
                          >
                            <Eye size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => {
                              setEditingJob(job);
                              setIsFormOpen(true);
                            }}
                            aria-label={`Edit ${job.jobTitle} at ${job.companyName}`}
                            title="Edit"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            onClick={() => setDeletingJob(job)}
                            aria-label={`Delete ${job.jobTitle} at ${job.companyName}`}
                            title="Delete"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mobile-job-list">
              {jobs.map((job) => (
                <article key={job.id} className="mobile-job-card">
                  <div className="mobile-job-card-header">
                    <button
                      type="button"
                      className="job-primary-btn"
                      onClick={() => setSelectedJob(job)}
                    >
                      <span className="job-title-text">{job.jobTitle}</span>
                      <span className="job-company-text">{job.companyName}</span>
                    </button>
                    <StatusBadge status={job.status} />
                  </div>
                  <div className="mobile-job-meta">
                    <span>{job.location || 'Location not set'}</span>
                    <span>{job.jobType || 'Full-time'}</span>
                    <span>{job.salary || 'Salary not set'}</span>
                    <span className="tabular-nums">
                      Applied {formatDate(job.applicationDate)}
                    </span>
                  </div>
                  <div className="mobile-job-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedJob(job)}
                    >
                      <Eye size={14} aria-hidden="true" />
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingJob(job);
                        setIsFormOpen(true);
                      }}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--danger-text)', marginLeft: 'auto' }}
                      onClick={() => setDeletingJob(job)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <nav className="pagination-bar" aria-label="Pagination">
              <span className="tabular-nums">
                Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
                <strong>{pagination.total}</strong>{' '}
                {pagination.total === 1 ? 'application' : 'applications'}
              </span>

              {totalPages > 1 && (
                <div className="pagination-controls">
                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.page <= 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>

                  {pageNumbers.map((num, idx) => {
                    const prev = pageNumbers[idx - 1];
                    const showEllipsis = prev && num - prev > 1;
                    return (
                      <span key={num} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        {showEllipsis && (
                          <span style={{ color: 'var(--text-muted)', padding: '0 0.15rem' }}>
                            …
                          </span>
                        )}
                        <button
                          type="button"
                          className={`page-btn tabular-nums ${
                            num === pagination.page ? 'active' : ''
                          }`}
                          onClick={() => setPage(num)}
                          aria-current={num === pagination.page ? 'page' : undefined}
                        >
                          {num}
                        </button>
                      </span>
                    );
                  })}

                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={pagination.page >= totalPages}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </nav>
          </>
        )}
      </section>

      <JobFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingJob(null);
        }}
        onSubmit={handleFormSubmit}
        job={editingJob}
      />

      <JobDetailModal
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        job={selectedJob}
        onEdit={(job) => {
          setSelectedJob(null);
          setEditingJob(job);
          setIsFormOpen(true);
        }}
        onDelete={(job) => {
          setDeletingJob(job);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingJob)}
        onClose={() => setDeletingJob(null)}
        onConfirm={handleConfirmDelete}
        title="Delete job application?"
        message={
          deletingJob
            ? `Are you sure you want to delete your application for "${deletingJob.jobTitle}" at ${deletingJob.companyName}? This action cannot be undone.`
            : ''
        }
        isSubmitting={isDeleting}
      />
    </>
  );
}
