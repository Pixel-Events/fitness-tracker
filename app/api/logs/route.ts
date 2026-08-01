import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const logs = await prisma.workoutLog.findMany({ include: { plan: true, items: true }, orderBy: { performedAt: "desc" }, take: 50 });
  return NextResponse.json(logs);
}
export async function POST(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const log = await prisma.workoutLog.create({ data: { planId: body.planId, durationMin: body.durationMin ? Number(body.durationMin) : null, notes: body.notes || null, items: { create: (body.items || []).map((i: any) => ({ exerciseName: i.exerciseName, completed: Boolean(i.completed), setsDone: i.setsDone ? Number(i.setsDone) : null, repsDone: i.repsDone || null, loadKg: i.loadKg === "" || i.loadKg == null ? null : Number(i.loadKg) })) } }, include: { items: true, plan: true } });
  return NextResponse.json(log);
}
