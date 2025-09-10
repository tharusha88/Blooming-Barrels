import React, { useEffect, useState } from 'react';

export default function TeamMembersPanel() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    fetch('/api/team-members')
      .then((res) => res.json())
      .then((data) => setMembers(data.data || []));
  }, []);

  return (
    <div className="card">
      <div className="card-header">Team Members</div>
      <div className="card-body">
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              <b>{m.name}</b> - {m.role}{' '}
              <span style={{ color: m.status === 'Active' ? 'green' : 'gray' }}>
                ({m.status})
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
