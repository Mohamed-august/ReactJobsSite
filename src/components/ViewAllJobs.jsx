import Link from 'next/link';

const ViewAllJobs = () => {
  return (
    <section className="m-auto max-w-lg my-10 px-6">
      <Link
        href="/jobs"
        className="block bg-black text-white text-center py-4 px-4 rounded-xl hover:bg-gray-700"
      >
        View All Jobs
      </Link>
    </section>
  );
};

export default ViewAllJobs;
