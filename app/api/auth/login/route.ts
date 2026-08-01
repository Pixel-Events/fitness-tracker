import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const { email, password } = await request.json();
  const expectedEmail = process.env.APP_EMAIL;
  const passwordHash = process.env.APP_PASSWORD_HASH;
  const plainPassword = process.env.APP_PASSWORD;
  const okPassword = passwordHash ? await bcrypt.compare(password || "", passwordHash) : Boolean(plainPassword && password === plainPassword);
  if (!expectedEmail || email?.toLowerCase() !== expectedEmail.toLowerCase() || !okPassword) {
    return NextResponse.json({ message: "E-Mail oder Passwort ist nicht korrekt." }, { status: 401 });
  }
  const token = await createSession();
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}
