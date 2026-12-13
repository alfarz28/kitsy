import { NextResponse } from 'next/server';
import { guard } from '@/lib/api-guard';
import { db } from '@/lib/db';

export const GET = guard<{ id: string }>('read', 'projects', async (_req, { params }) => {
  const { id } = await params;
  const project = await db.project.findUnique({ where: { id } });
  return project ? NextResponse.json(project) : NextResponse.json({ title: 'Not Found', status: 404 }, { status: 404 });
});

export const DELETE = guard<{ id: string }>('delete', 'projects', async (_req, { params }) => {
  const { id } = await params;
  await db.project.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
});
