import { notFound } from 'next/navigation';
import JobActions from '@/components/JobActions';
import { getJobById } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function JobPage({ params }) {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job) {
    notFound();
  }

  return (
    <section className="bg-indigo-50 min-h-screen">
      <div className="container m-auto py-10 px-4">
        <div className="bg-white shadow-md rounded-md p-6">
          <h1 className="text-3xl font-bold mb-4">{job.title}</h1>
          <p className="text-gray-700 mb-2">
            <span className="font-semibold">Type:</span> {job.type}
          </p>
          <p className="text-gray-700 mb-2">
            <span className="font-semibold">Salary:</span> {job.salary}
          </p>
          <p className="text-gray-700 mb-4">
            <span className="font-semibold">Location:</span> {job.location}
          </p>

          <h2 className="text-xl font-semibold mb-2">Description</h2>
          <p className="mb-4">{job.description}</p>

          <h2 className="text-xl font-semibold mb-2">Company</h2>
          <p className="mb-1 font-semibold">{job.company.name}</p>
          <p className="mb-1">{job.company.description}</p>
          <p className="mb-1 text-sm text-gray-600">{job.company.contactEmail}</p>
          {job.company.contactPhone && (
            <p className="mb-4 text-sm text-gray-600">{job.company.contactPhone}</p>
          )}

          <JobActions jobId={job.id} />
        </div>
      </div>
    </section>
  );
}
