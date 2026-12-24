import jwt from 'jsonwebtoken';
import ApiError from './ApiError.js';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.trim().length < 16) {
    throw new ApiError(
      500,
      'Server authentication is not properly configured.'
    );
  }

  return secret;
};

export const signToken = (userId) => {
  return jwt.sign({ sub: userId.toString() }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
