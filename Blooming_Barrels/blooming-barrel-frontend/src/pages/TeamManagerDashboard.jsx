import React, { useEffect, useState } from 'react';
import '../styles/TMdashboard.css';
import ServiceRequestList from '../components/ServiceRequestList.jsx';
import ServiceRequestDetail from '../components/ServiceRequestDetail.jsx';
import AssignModal from '../components/AssignModal.jsx';
import TeamMembersPanel from '../components/TeamMembersPanel.jsx';
import TaskProgress from '../components/TaskProgress.jsx';
import { TasksAPI } from '../api/TasksAPI.js';
import { clearAuth } from '../utils/jwt';
import { useNavigate } from 'react-router-dom';

export default function TeamManagerDashboard() {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();

  const loadTasksForRequest = async (requestId) => {
    const data = await TasksAPI.list({ service_request_id: requestId });
    setTasks(data || []);
    if (data && data.length) setSelectedTask(data[0]);
  };

  useEffect(() => {
    if (selectedRequest) {
      loadTasksForRequest(selectedRequest.id);
    } else {
      setTasks([]);
      setSelectedTask(null);
    }
  }, [selectedRequest]);

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <div style={{ position: 'absolute', top: 20, right: 30, zIndex: 1000 }}>
        <button
          onClick={handleLogout}
          style={{
            padding: '8px 18px',
            background: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>

      <div className="left-col">
        <ServiceRequestList
          onSelect={(sr) => setSelectedRequest(sr)}
          onAssignClick={(sr) => { setSelectedRequest(sr); setAssignOpen(true); }}
        />
      </div>

      <div className="center-col" style={{ display: 'grid', gap: 16 }}>
        <ServiceRequestDetail
          requestId={selectedRequest ? selectedRequest.id : null}
          onAssignClick={() => setAssignOpen(true)}
        />

        {tasks.length > 0 && (
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ fontWeight: 800 }}>Tasks</div>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {tasks.map((t) => (
                  <button
                    key={t.id}
                    className={`chip ${selectedTask && selectedTask.id === t.id ? 'active' : ''}`}
                    onClick={() => setSelectedTask(t)}
                  >
                    #{t.id} {t.status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <TaskProgress
          task={selectedTask}
          onApproved={() => selectedRequest && loadTasksForRequest(selectedRequest.id)}
        />
      </div>

      <div className="right-col" style={{ display: 'grid', gap: 16 }}>
        <TeamMembersPanel />
      </div>

      <AssignModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        serviceRequest={selectedRequest}
        onAssigned={() => selectedRequest && loadTasksForRequest(selectedRequest.id)}
      />
    </div>
  );
}


