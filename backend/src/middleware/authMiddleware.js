import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/token.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(
      401,
      'Authentication required. Please provide a valid Bearer token.'
    );
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new ApiError(
      401,
      'Authentication required. Please provide a valid Bearer token.'
    );
  }

  const decoded = verifyToken(token);

  if (!decoded.sub) {
    throw new ApiError(401, 'Invalid authentication token.');
  }

  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(
      401,
      'User associated with this token no longer exists.'
    );
  }

  req.user = user;
  next();
});
