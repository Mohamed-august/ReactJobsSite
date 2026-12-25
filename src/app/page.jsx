import Hero from '@/components/Hero';
import HomeCards from '@/components/HomeCards';
import JobListings from '@/components/JobListings';
import ViewAllJobs from '@/components/ViewAllJobs';
import { getAllJobs } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const jobs = await getAllJobs(3);

  return (
    <>
      <Hero />
      <HomeCards />
      <JobListings jobs={jobs} isHome={true} />
      <ViewAllJobs />
    </>
  );
}
