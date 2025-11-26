import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import connectDB from '@/db';
import { User } from '@/db/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-production';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function getUserByEmail(email: string) {
  await connectDB();
  return await User.findOne({ email: email.toLowerCase() });
}

export async function getUserById(id: string) {
  await connectDB();
  return await User.findById(id);
}

