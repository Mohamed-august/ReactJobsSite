import JobListings from '@/components/JobListings';
import { getAllJobs } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function JobsPage() {
  const jobs = await getAllJobs();

  return (
    <section className="bg-blue-50 px-4 py-10 min-h-screen">
      <div className="container m-auto">
        <h2 className="text-3xl font-bold mb-6">All Jobs</h2>
        <JobListings jobs={jobs} />
      </div>
    </section>
  );
}
