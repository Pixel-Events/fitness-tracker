import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "fitstart_session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "change-me-in-production");

export async function createSession() {
  return new SignJWT({ scope: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
}

export async function isAuthenticated() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, secret());
    return true;
  } catch {
    return false;
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(COOKIE, "", { httpOnly: true, expires: new Date(0), path: "/" });
}
