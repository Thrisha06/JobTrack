import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  Layers,
  Plus,
  RefreshCw,
  Send,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getDashboardStats } from '../services/dashboardService.js';
import {
  createJob,
  deleteJob,
  getJobById,
  updateJob,
} from '../services/jobService.js';
import StatCard from '../components/dashboard/StatCard.jsx';
import StatusDistributionChart from '../components/dashboard/StatusDistributionChart.jsx';
import MonthlyTrendsChart from '../components/dashboard/MonthlyTrendsChart.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import AlertBanner from '../components/common/AlertBanner.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import JobFormModal from '../components/jobs/JobFormModal.jsx';
import JobDetailModal from '../components/jobs/JobDetailModal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { formatDate, parseApiError } from '../utils/formatters.js';

function DashboardSkeleton() {
  return (
    <>
      <div className="stats-grid">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="stat-card" aria-hidden="true">
            <div className="skeleton" style={{ height: '14px', width: '58%' }} />
            <div className="skeleton" style={{ height: '30px', width: '40%' }} />
            <div className="skeleton" style={{ height: '12px', width: '65%' }} />
          </div>
        ))}
      </div>
      <div className="charts-grid">
        <div className="card">
          <div className="card-body">
            <div className="skeleton" style={{ height: '210px', width: '100%' }} />
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <div className="skeleton" style={{ height: '210px', width: '100%' }} />
          </div>
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [deletingJob, setDeletingJob] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      const { message } = parseApiError(err, 'Failed to load dashboard statistics.');
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleOpenDetail = async (job) => {
    setSelectedJob(job);
    try {
      const fullJob = await getJobById(job.id);
      setSelectedJob((current) => (current?.id === job.id ? fullJob : current));
    } catch {
      // Keep summary fields displayed if background detail refresh fails
    }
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
    await loadStats();
  };

  const handleConfirmDelete = async () => {
    if (!deletingJob) return;
    try {
      setIsDeleting(true);
      await deleteJob(deletingJob.id);
      showToast('Application deleted.');
      setDeletingJob(null);
      setSelectedJob(null);
      await loadStats();
    } catch (err) {
      const { message } = parseApiError(err, 'Failed to delete application.');
      showToast(message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const summary = stats?.summary || {
    totalApplications: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };
  const recent = stats?.recentApplications || [];
  const firstName = user?.name?.split(/\s+/)[0] || 'there';

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, {firstName}. Here&apos;s your job search overview.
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
            onClick={loadStats}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        }
      />

      {isLoading && !stats ? (
        <DashboardSkeleton />
      ) : (
        <>
          <section className="stats-grid" aria-label="Application summary statistics">
            <StatCard
              label="Total Applications"
              value={summary.totalApplications}
              meta="All tracked roles"
              icon={Layers}
              iconBg="#eff6ff"
              iconColor="#102444"
              to="/applications"
            />
            <StatCard
              label="Applied"
              value={summary.applied}
              meta="Awaiting response"
              icon={Send}
              iconBg="#eff6ff"
              iconColor="#1d4ed8"
              to="/applications?status=Applied"
            />
            <StatCard
              label="Interview"
              value={summary.interview}
              meta="Active conversations"
              icon={CalendarClock}
              iconBg="#fffbeb"
              iconColor="#b45309"
              to="/applications?status=Interview"
            />
            <StatCard
              label="Offer"
              value={summary.offer}
              meta="Offers received"
              icon={Award}
              iconBg="#ecfdf5"
              iconColor="#047857"
              to="/applications?status=Offer"
            />
            <StatCard
              label="Rejected"
              value={summary.rejected}
              meta="Closed applications"
              icon={XCircle}
              iconBg="#fef2f2"
              iconColor="#b91c1c"
              to="/applications?status=Rejected"
            />
          </section>

          <div className="charts-grid">
            <StatusDistributionChart
              distribution={stats?.statusDistribution || []}
              total={summary.totalApplications}
            />
            <MonthlyTrendsChart trends={stats?.monthlyTrends || []} />
          </div>

          <section className="card" aria-labelledby="recent-apps-title">
            <div className="card-header">
              <div>
                <h2 id="recent-apps-title" className="card-title">
                  Recent Job Applications
                </h2>
                <p className="card-subtitle">Your 5 most recent entries</p>
              </div>
              <Link to="/applications" className="btn btn-secondary btn-sm">
                View all
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {recent.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No applications yet"
                description="Start tracking your job search by adding your first application."
                action={
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setEditingJob(null);
                      setIsFormOpen(true);
                    }}
                  >
                    <Plus size={16} aria-hidden="true" />
                    Add your first application
                  </button>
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
                        <th>Applied Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.map((job) => (
                        <tr key={job.id}>
                          <td>
                            <button
                              type="button"
                              className="job-primary-btn"
                              onClick={() => handleOpenDetail(job)}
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
                          <td className="tabular-nums">
                            {formatDate(job.applicationDate)}
                          </td>
                          <td>
                            <StatusBadge status={job.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mobile-job-list">
                  {recent.map((job) => (
                    <article key={job.id} className="mobile-job-card">
                      <div className="mobile-job-card-header">
                        <button
                          type="button"
                          className="job-primary-btn"
                          onClick={() => handleOpenDetail(job)}
                        >
                          <span className="job-title-text">{job.jobTitle}</span>
                          <span className="job-company-text">{job.companyName}</span>
                        </button>
                        <StatusBadge status={job.status} />
                      </div>
                      <div className="mobile-job-meta">
                        <span>{job.location || 'Location not set'}</span>
                        <span>{job.jobType || 'Full-time'}</span>
                        <span className="tabular-nums">
                          Applied {formatDate(job.applicationDate)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}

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
