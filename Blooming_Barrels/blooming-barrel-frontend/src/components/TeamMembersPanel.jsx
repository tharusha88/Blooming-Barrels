import React, { useEffect, useState } from 'react';


export default function TeamMembersPanel() {
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/team-members')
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
        setMembers(data.data || []);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load team members.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="card">
      <div className="card-header">Team Members</div>
      <div className="card-body">
        {loading && <div>Loading...</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {!loading && !error && members.length === 0 && <div>No team members found.</div>}
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              <b>{m.first_name} {m.last_name}</b> {m.is_available ? <span style={{ color: 'green' }}>(Available)</span> : <span style={{ color: 'gray' }}>(Busy)</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
