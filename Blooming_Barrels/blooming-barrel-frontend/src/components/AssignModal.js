import React from 'react';

export default function AssignModal({ open, onClose, serviceRequest, onAssigned }) {
  if (!open) return null;
  // TODO: Replace with real assignment logic
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Assign Service Request</h3>
        <div>Assigning: {serviceRequest ? serviceRequest.title : ''}</div>
        <button onClick={() => { onAssigned(); onClose(); }}>Assign (Demo)</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
