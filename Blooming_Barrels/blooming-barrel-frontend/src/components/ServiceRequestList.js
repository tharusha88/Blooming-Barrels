import React, { useEffect, useState } from 'react';

export default function ServiceRequestList({ onSelect, onAssignClick }) {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetch('/api/service-requests')
      .then(res => res.json())
      .then(data => setRequests(data.data || []));
  }, []);

  return (
    <div className="card">
      <div className="card-header">Service Requests</div>
      <div className="card-body">
        <ul>
          {requests.map((r) => (
            <li key={r.id}>
              <button onClick={() => onSelect(r)}>{r.title} ({r.status})</button>
              <button onClick={() => onAssignClick(r)} style={{ marginLeft: 8 }}>Assign</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
