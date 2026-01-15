import jwt, { SignOptions } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET as string;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined');
}

type ExpiresIn = SignOptions['expiresIn'];

export function signToken(payload: object, expiresIn: ExpiresIn) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}
