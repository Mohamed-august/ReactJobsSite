import { NextResponse } from 'next/server';
import { deleteJob, getJobById, updateJob } from '@/lib/db';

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

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const job = await getJobById(id);
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    return NextResponse.json(job);
  } catch (error) {
    console.error('GET /api/jobs/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch job' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validationError = validateJobPayload(body);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const updated = await updateJob(id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/jobs/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const deleted = await deleteJob(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/jobs/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 });
  }
}
