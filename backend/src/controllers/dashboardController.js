import mongoose from 'mongoose';
import Job, { JOB_STATUSES } from '../models/Job.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const RECENT_APPLICATIONS_LIMIT = 5;

const roundOneDecimal = (value) => Math.round(value * 10) / 10;

export const formatDashboardStats = (facetResult = {}) => {
  const totalApplications = facetResult.total?.[0]?.count ?? 0;

  const countsByStatus = Object.fromEntries(
    JOB_STATUSES.map((status) => [status, 0])
  );

  for (const entry of facetResult.statusCounts ?? []) {
    if (Object.prototype.hasOwnProperty.call(countsByStatus, entry._id)) {
      countsByStatus[entry._id] = entry.count;
    }
  }

  const statusDistribution = JOB_STATUSES.map((status) => {
    const count = countsByStatus[status];
    const percentage =
      totalApplications > 0
        ? roundOneDecimal((count / totalApplications) * 100)
        : 0;

    return {
      status,
      count,
      percentage,
    };
  });

  const monthlyTrends = (facetResult.monthlyTrends ?? []).map((entry) => {
    const { year, month } = entry._id;
    const paddedMonth = String(month).padStart(2, '0');
    const monthName = MONTH_NAMES[month - 1] || paddedMonth;

    return {
      year,
      month,
      monthKey: `${year}-${paddedMonth}`,
      label: `${monthName} ${year}`,
      count: entry.count,
    };
  });

  const recentApplications = facetResult.recentApplications ?? [];

  return {
    summary: {
      totalApplications,
      applied: countsByStatus.Applied,
      interview: countsByStatus.Interview,
      offer: countsByStatus.Offer,
      rejected: countsByStatus.Rejected,
    },
    statusDistribution,
    monthlyTrends,
    recentApplications,
  };
};

export const getDashboardStats = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    throw new ApiError(401, 'Authentication required.');
  }

  const userId =
    req.user._id instanceof mongoose.Types.ObjectId
      ? req.user._id
      : new mongoose.Types.ObjectId(req.user._id);

  const [facetResult] = await Job.aggregate([
    { $match: { user: userId } },
    {
      $facet: {
        total: [{ $count: 'count' }],
        statusCounts: [
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
            },
          },
        ],
        monthlyTrends: [
          {
            $group: {
              _id: {
                year: { $year: '$applicationDate' },
                month: { $month: '$applicationDate' },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ],
        recentApplications: [
          { $sort: { applicationDate: -1, createdAt: -1 } },
          { $limit: RECENT_APPLICATIONS_LIMIT },
          {
            $project: {
              _id: 0,
              id: '$_id',
              companyName: 1,
              jobTitle: 1,
              location: 1,
              jobType: 1,
              salary: 1,
              applicationDate: 1,
              status: 1,
              jobLink: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          },
        ],
      },
    },
  ]);

  const stats = formatDashboardStats(facetResult);

  res.status(200).json({
    success: true,
    data: stats,
  });
});
