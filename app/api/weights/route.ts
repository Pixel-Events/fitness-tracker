import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
export async function GET() { if (!(await isAuthenticated())) return NextResponse.json({}, { status: 401 }); return NextResponse.json(await prisma.weightEntry.findMany({ orderBy: { date: "desc" }, take: 100 })); }
export async function POST(request: Request) { if (!(await isAuthenticated())) return NextResponse.json({}, { status: 401 }); const b = await request.json(); return NextResponse.json(await prisma.weightEntry.create({ data: { weightKg: Number(b.weightKg), date: b.date ? new Date(b.date) : new Date() } })); }
export async function DELETE(request: Request) { if (!(await isAuthenticated())) return NextResponse.json({}, { status: 401 }); const { searchParams } = new URL(request.url); const id = searchParams.get("id"); if (id) await prisma.weightEntry.delete({ where: { id } }); return NextResponse.json({ ok: true }); }
