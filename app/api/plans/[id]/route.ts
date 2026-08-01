import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";

export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params; const body = await request.json();
  await prisma.exercise.deleteMany({ where: { planId: id } });
  const plan = await prisma.trainingPlan.update({ where: { id }, data: { name: body.name, dayLabel: body.dayLabel, description: body.description || "", exercises: { create: (body.exercises || []).map((e: any, i: number) => ({ name: e.name, sets: Number(e.sets) || 1, reps: e.reps || "", notes: e.notes || "", restSec: Number(e.restSec) || 60, order: i })) } }, include: { exercises: { orderBy: { order: "asc" } } } });
  return NextResponse.json(plan);
}

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  await prisma.trainingPlan.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
