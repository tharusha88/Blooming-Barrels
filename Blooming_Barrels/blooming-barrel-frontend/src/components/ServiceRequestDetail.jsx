import React, { useEffect, useState } from 'react';

export default function ServiceRequestDetail({ requestId, onAssignClick }) {
  const [request, setRequest] = useState(null);

  useEffect(() => {
    if (!requestId) return setRequest(null);
    fetch(`/api/service-requests?id=${requestId}`)
      .then(res => res.json())
      .then(data => setRequest((data.data && data.data[0]) || null));
  }, [requestId]);

  if (!requestId) return <div className="card">Select a service request to view details.</div>;
  if (!request) return <div className="card">Loading...</div>;
  return (
    <div className="card">
      <div className="card-header">Request Details</div>
      <div className="card-body">
        <div><b>Title:</b> {request.title}</div>
        <div><b>Description:</b> {request.description}</div>
        <div><b>Status:</b> {request.status}</div>
        <button onClick={onAssignClick}>Assign to Team Member</button>
      </div>
    </div>
  );
}
