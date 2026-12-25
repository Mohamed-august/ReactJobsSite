import { notFound } from 'next/navigation';
import EditJobForm from '@/components/EditJobForm';
import { getJobById } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function EditJobPage({ params }) {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job) {
    notFound();
  }

  return <EditJobForm job={job} />;
}
