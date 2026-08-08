import type { SessionOptions } from "iron-session";

export type AdminSessionData = {
  adminId?: string;
  email?: string;
  name?: string;
  isLoggedIn: boolean;
};

export const sessionOptions: SessionOptions = {
  password:
    process.env.SESSION_SECRET ||
    "milan-nursery-dev-session-secret-min-32-chars!!",
  cookieName: "milan_admin_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  },
};
