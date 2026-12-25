'use client';

import Link from 'next/link';
import { FaMapMarker } from 'react-icons/fa';
import { useState } from 'react';

const JobListing = ({ job }) => {
  const [showFullDesc, setShowFullDesc] = useState(false);
  const companyDesc = job.company?.description || '';
  const jobDesc = job.description || '';
  const isLong = companyDesc.length > 100 || jobDesc.length > 100;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="text-gray-500 mb-2">{job.type}</div>

      <h2 className="text-xl font-bold mb-2">{job.title}</h2>

      <div className="text-gray-500 flex items-center mb-4">
        <FaMapMarker className="text-orange-700 mr-2" />
        <span className="text-orange-700">{job.location}</span>
      </div>

      <p className="text-gray-700 mb-2">
        {jobDesc.length > 100 && !showFullDesc
          ? jobDesc.substring(0, 100) + '...'
          : jobDesc}
      </p>

      {companyDesc && (
        <p className="text-gray-500 text-sm mb-4">
          <strong>Company:</strong>{' '}
          {companyDesc.length > 100 && !showFullDesc
            ? companyDesc.substring(0, 100) + '...'
            : companyDesc}
        </p>
      )}

      {isLong && (
        <button
          onClick={() => setShowFullDesc((prev) => !prev)}
          className="text-indigo-500 font-semibold hover:underline mb-4"
        >
          {showFullDesc ? 'View Less' : 'View More'}
        </button>
      )}

      <Link
        href={`/jobs/${job.id}`}
        className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-full block text-center"
      >
        View Details
      </Link>
    </div>
  );
};

export default JobListing;
