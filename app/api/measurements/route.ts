import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
export async function GET() { if (!(await isAuthenticated())) return NextResponse.json({}, { status: 401 }); return NextResponse.json(await prisma.bodyMeasurement.findMany({ orderBy: { date: "desc" }, take: 100 })); }
export async function POST(request: Request) { if (!(await isAuthenticated())) return NextResponse.json({}, { status: 401 }); const b = await request.json(); return NextResponse.json(await prisma.bodyMeasurement.create({ data: { date: b.date ? new Date(b.date) : new Date(), waistCm: b.waistCm === "" ? null : Number(b.waistCm), steps: b.steps === "" ? null : Number(b.steps), note: b.note || null } })); }
