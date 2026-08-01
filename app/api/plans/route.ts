import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { defaultPlans } from "@/lib/defaultPlans";

async function ensureDefaults() {
  if (await prisma.trainingPlan.count()) return;
  for (const plan of defaultPlans) {
    await prisma.trainingPlan.create({
      data: {
        name: plan.name, dayLabel: plan.dayLabel, description: plan.description, order: plan.order,
        exercises: { create: plan.exercises.map((e, i) => ({ name: e[0], sets: e[1], reps: e[2], notes: e[3], restSec: e[4], order: i })) }
      }
    });
  }
}

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  await ensureDefaults();
  const plans = await prisma.trainingPlan.findMany({ where: { active: true }, include: { exercises: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } });
  return NextResponse.json(plans);
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const max = await prisma.trainingPlan.aggregate({ _max: { order: true } });
  const plan = await prisma.trainingPlan.create({ data: { name: body.name || "Neues Training", dayLabel: body.dayLabel || "Flexibel", description: body.description || "", order: (max._max.order ?? 0) + 1, exercises: { create: (body.exercises || []).map((e: any, i: number) => ({ name: e.name, sets: Number(e.sets) || 1, reps: e.reps || "", notes: e.notes || "", restSec: Number(e.restSec) || 60, order: i })) } }, include: { exercises: true } });
  return NextResponse.json(plan);
}
