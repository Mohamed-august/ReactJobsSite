import { NextResponse } from 'next/server';
import { createJob, getAllJobs } from '@/lib/db';

export const dynamic = 'force-dynamic';

function validateJobPayload(body) {
  if (!body || typeof body !== 'object') {
    return 'Invalid request body';
  }
  if (!body.title?.trim() || !body.location?.trim() || !body.salary?.trim()) {
    return 'Title, location, and salary are required';
  }
  if (!body.type?.trim()) {
    return 'Job type is required';
  }
  if (!body.company?.name?.trim() || !body.company?.contactEmail?.trim()) {
    return 'Company name and contact email are required';
  }
  return null;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? parseInt(limitParam, 10) : undefined;
    const jobs = await getAllJobs(Number.isFinite(limit) && limit > 0 ? limit : undefined);
    return NextResponse.json(jobs);
  } catch (error) {
    console.error('GET /api/jobs error:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const validationError = validateJobPayload(body);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const created = await createJob(body);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/jobs error:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}
