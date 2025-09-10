import React, { useEffect, useState } from 'react';


export default function ServiceRequestList({ onSelect, onAssignClick }) {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/service-requests')
      .then(res => res.text())
      .then(text => {
        try {
          return text ? JSON.parse(text) : { data: [] };
        } catch (e) {
          setError('Failed to parse server response.');
          return { data: [] };
        }
      })
      .then(data => {
        setRequests(data.data || []);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load service requests.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="card">
      <div className="card-header">Service Requests</div>
      <div className="card-body">
        {loading && <div>Loading...</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {!loading && !error && requests.length === 0 && <div>No service requests found.</div>}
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
