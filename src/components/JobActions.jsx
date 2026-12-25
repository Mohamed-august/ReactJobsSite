'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';

export default function JobActions({ jobId }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete job');
      }

      toast.success('Job deleted successfully!');
      router.push('/jobs');
      router.refresh();
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <div className="flex gap-4 mt-6">
      <button
        onClick={() => router.push(`/edit-job/${jobId}`)}
        className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-full"
      >
        Edit
      </button>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-bold py-2 px-4 rounded-full"
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
      <button
        onClick={() => router.push('/jobs')}
        className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-full"
      >
        Back to Jobs
      </button>
    </div>
  );
}
