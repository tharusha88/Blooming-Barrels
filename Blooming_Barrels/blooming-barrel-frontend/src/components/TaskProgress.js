import React, { useEffect, useState } from 'react';

export default function TaskProgress({ task, onApproved }) {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    if (!task) return setProgress(null);
    fetch(`/api/tasks?service_request_id=${task.service_request_id}`)
      .then(res => res.json())
      .then(data => {
        const found = (data.data || []).find(t => t.id === task.id);
        setProgress(found || null);
      });
  }, [task]);

  if (!task) return <div className="card">Select a task to view progress.</div>;
  if (!progress) return <div className="card">Loading...</div>;
  return (
    <div className="card">
      <div className="card-header">Task Progress</div>
      <div className="card-body">
        <div><b>Status:</b> {progress.status}</div>
        <div><b>Progress:</b> {progress.percent || 0}%</div>
        <div><b>Report:</b> {progress.report || 'No report.'}</div>
        <button onClick={onApproved}>Approve Completion</button>
      </div>
    </div>
  );
}
