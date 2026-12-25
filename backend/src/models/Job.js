import mongoose from 'mongoose';

export const JOB_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance',
  'Remote',
];

const HTTP_URL_REGEX = /^https?:\/\/.+/i;

const jobSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      minlength: [1, 'Company name is required.'],
      maxlength: [150, 'Company name cannot exceed 150 characters.'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required.'],
      trim: true,
      minlength: [1, 'Job title is required.'],
      maxlength: [150, 'Job title cannot exceed 150 characters.'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters.'],
      default: '',
    },
    jobType: {
      type: String,
      trim: true,
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}.`,
      },
      default: 'Full-time',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [100, 'Salary cannot exceed 100 characters.'],
      default: '',
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required.'],
      default: Date.now,
    },
    status: {
      type: String,
      required: [true, 'Application status is required.'],
      trim: true,
      enum: {
        values: JOB_STATUSES,
        message: `Status must be one of: ${JOB_STATUSES.join(', ')}.`,
      },
      default: 'Applied',
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters.'],
      default: '',
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: [2048, 'Job link cannot exceed 2048 characters.'],
      default: '',
      validate: {
        validator: (value) => !value || HTTP_URL_REGEX.test(value),
        message: 'Job link must be a valid http:// or https:// URL.',
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required.'],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

jobSchema.index({ user: 1, createdAt: -1 });
jobSchema.index({ user: 1, status: 1 });

const Job = mongoose.model('Job', jobSchema);

export default Job;
