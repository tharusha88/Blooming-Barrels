import { formatDate } from '../../../utils/format';
import StatusTag from '../components/StatusTag';

/** Every booking, with the open one marked. */
export default function RequestList({ requests, selectedId, onSelect }) {
  return (
    <ul className="garden-requests" aria-label="Garden requests">
      {requests.map((request) => (
        <li key={request.id}>
          <button type="button" className="garden-request" aria-current={request.id === selectedId ? 'true' : undefined} onClick={() => onSelect(request.id)}>
            <span className="garden-request-title">{request.title}</span>
            <StatusTag status={request.status} />
            <span className="garden-request-date">{request.requested_by_name}{request.preferred_date && `, for ${formatDate(request.preferred_date)}`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
