import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authService } from '../services/auth.service';
import { env } from '../config/env';
import { durationToMs } from '../utils/jwt';

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: 'lax' as const,
  maxAge,
  path: '/',
});

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie('access_token', accessToken, cookieOptions(durationToMs(env.jwt.accessExpiresIn)));
  res.cookie('refresh_token', refreshToken, cookieOptions(durationToMs(env.jwt.refreshExpiresIn)));
}

function clearAuthCookies(res: Response) {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
}

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(201).json({ user: result.user, accessToken: result.accessToken });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json({ user: result.user, accessToken: result.accessToken });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.refresh_token || req.body?.refreshToken;
    const result = await authService.refresh(token);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json({ user: result.user, accessToken: result.accessToken });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.refresh_token || req.body?.refreshToken;
    await authService.logout(token);
    clearAuthCookies(res);
    res.status(200).json({ message: 'Logged out successfully' });
  }),
};
