import { RoleType } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { verifyAuthToken } from '../lib/crypto.js';
import { prisma } from '../lib/prisma.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    fullName: string;
    emailVerified: boolean;
    roles: RoleType[];
    participantId?: string;
    judgeId?: string;
  };
}

async function resolveUserFromRequest(req: Request) {
  let token: string | undefined = req.cookies?.kec_token;
  const authHeader = req.headers.authorization;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }
  if (!token) return null;

  try {
    const decoded = verifyAuthToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        adminRoles: { select: { role: true } },
        participant: { select: { id: true } },
        judgeProfile: { select: { id: true } },
      },
    });
    if (!user || !user.isActive) return null;
    const roles: RoleType[] = user.adminRoles.map((r) => r.role);
    if (user.participant && !roles.includes(RoleType.PARTICIPANT)) {
      roles.push(RoleType.PARTICIPANT);
    }
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      emailVerified: user.emailVerified,
      roles,
      participantId: user.participant?.id,
      judgeId: user.judgeProfile?.id,
    };
  } catch {
    return null;
  }
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveUserFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  req.user = user;
  next();
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveUserFromRequest(req);
  if (user) req.user = user;
  next();
}

export function requireRoles(...allowed: RoleType[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (req.user.roles.includes(RoleType.SUPER_ADMIN)) {
      next();
      return;
    }
    const hasRole = allowed.some((r) => req.user!.roles.includes(r));
    if (!hasRole) {
      res.status(403).json({ error: 'Forbidden: insufficient permissions.' });
      return;
    }
    next();
  };
}
