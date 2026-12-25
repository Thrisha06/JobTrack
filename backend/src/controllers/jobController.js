import Job from '../models/Job.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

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

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  applicationDate_desc: { applicationDate: -1, createdAt: -1 },
  applicationDate_asc: { applicationDate: 1, createdAt: -1 },
  company_asc: { companyName: 1, createdAt: -1 },
  company_desc: { companyName: -1, createdAt: -1 },
};

const pickAllowedFields = (body) => {
  const result = {};

  for (const field of UPDATABLE_FIELDS) {
    if (
      Object.prototype.hasOwnProperty.call(body, field) &&
      body[field] !== undefined &&
      body[field] !== null
    ) {
      result[field] = body[field];
    }
  }

  return result;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createJob = asyncHandler(async (req, res) => {
  const payload = pickAllowedFields(req.body);

  const job = await Job.create({
    ...payload,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Job application created successfully.',
    data: {
      job: job.toJSON(),
    },
  });
});

export const getJobs = asyncHandler(async (req, res) => {
  const { status, jobType, search, sort = 'newest' } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = { user: req.user._id };

  if (status) {
    filter.status = status;
  }

  if (jobType) {
    filter.jobType = jobType;
  }

  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { companyName: safePattern },
      { jobTitle: safePattern },
      { location: safePattern },
    ];
  }

  const sortOrder = SORT_MAP[sort] || SORT_MAP.newest;

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort(sortOrder).skip(skip).limit(limit),
    Job.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      jobs: jobs.map((job) => job.toJSON()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!job) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.status(200).json({
    success: true,
    data: {
      job: job.toJSON(),
    },
  });
});

export const updateJob = asyncHandler(async (req, res) => {
  const updates = pickAllowedFields(req.body);

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide at least one valid job field to update.');
  }

  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!job) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Job application updated successfully.',
    data: {
      job: job.toJSON(),
    },
  });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!job) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Job application deleted successfully.',
    data: {
      id: job._id,
    },
  });
});
