import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({}, { status: 401 });
  const [weights, logs, measurements] = await Promise.all([
    prisma.weightEntry.findMany({ orderBy: { date: "desc" }, take: 30 }),
    prisma.workoutLog.findMany({ include: { plan: true, items: true }, orderBy: { performedAt: "desc" }, take: 30 }),
    prisma.bodyMeasurement.findMany({ orderBy: { date: "desc" }, take: 30 })
  ]);
  const now = new Date(); const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7)); monday.setHours(0,0,0,0);
  const weekLogs = logs.filter(l => l.performedAt >= monday);
  return NextResponse.json({ weights, logs, measurements, weekLogs: weekLogs.length });
}
