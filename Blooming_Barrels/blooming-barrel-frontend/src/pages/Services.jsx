import { Navigate } from 'react-router-dom';

/** Garden builds are booked from the design page. */
export default function Services() {
  return <Navigate to="/design" replace />;
}
