import React, { useEffect, useState } from 'react';

export default function AssignModal({ open, onClose, serviceRequest, onAssigned }) {
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      fetch('/api/team-members')
        .then(res => res.json())
        .then(data => setMembers(data.data || []));
      setSelectedMember(undefined);
      setError('');
    }
  }, [open]);

  const handleAssign = async () => {
    if (!selectedMember) return setError('Please select a team member.');
    setLoading(true);
    setError('');
  const res = await fetch('http://localhost:8000/api/assign-task', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_request_id: serviceRequest.id,
        team_member_id: selectedMember.id
      })
    });
    setLoading(false);
    if (res.ok) {
      onAssigned && onAssigned();
      onClose && onClose();
    } else {
      setError('Failed to assign.');
    }
  };

  if (!open) return null;
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Assign Service Request</h3>
        <div>Assigning: {serviceRequest ? serviceRequest.title : ''}</div>
        <div style={{ margin: '12px 0' }}>
          <b>Select Team Member:</b>
          <ul>
            {members.map(m => (
              <li key={m.id} style={{ margin: 4 }}>
                <label style={{ cursor: m.is_available ? 'pointer' : 'not-allowed', color: m.is_available ? 'black' : 'gray' }}>
                  <input
                    type="radio"
                    name="team_member"
                    value={m.id}
                    disabled={!m.is_available}
                    checked={!!selectedMember && selectedMember.id === m.id}
                    onChange={() => setSelectedMember(m)}
                  />
                  {m.first_name} {m.last_name} {m.is_available ? '(Available)' : '(Busy)'}
                </label>
              </li>
            ))}
          </ul>
        </div>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        <button onClick={handleAssign} disabled={loading}>{loading ? 'Assigning...' : 'Assign'}</button>
        <button onClick={onClose} style={{ marginLeft: 8 }}>Cancel</button>
      </div>
    </div>
  );
}
