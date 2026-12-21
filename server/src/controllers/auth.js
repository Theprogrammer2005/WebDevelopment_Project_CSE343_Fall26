import bcrypt from 'bcryptjs';
import { createToken } from '../middleware/auth.js';
import User from '../models/User.js';
import { httpError } from '../utils/httpError.js';

function session(user) {
  const { _id, name, email, role } = user;
  return { token: createToken(user), user: { _id, name, email, role } };
}

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, password, role } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8) {
    throw httpError(400, 'Use a password of at least 8 characters.');
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, role, passwordHash });
    res.status(201).json(session(user));
  } catch (err) {
    if (err.code === 11000) throw httpError(409, 'This email already has an account. Sign in.');
    throw err;
  }
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password, role } = req.body ?? {};
  const user = await User.findOne({
    email: String(email ?? '')
      .trim()
      .toLowerCase(),
  }).select('+passwordHash');
  const correct = user && (await bcrypt.compare(String(password ?? ''), user.passwordHash));
  if (!correct) throw httpError(401, 'Wrong email or password.');
  if (user.role !== role) {
    throw httpError(403, `This is an ${user.role} account. Sign in on the ${user.role} site.`);
  }
  res.json(session(user));
}
