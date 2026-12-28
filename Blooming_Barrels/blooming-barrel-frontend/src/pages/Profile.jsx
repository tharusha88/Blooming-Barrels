import { formatDate } from '../utils/format';
import './Profile.css';

/** The signed-in person's details, to read. EditProfile changes them. */
export default function Profile({ user }) {
  const details = [
    ['First name', user.first_name],
    ['Last name', user.last_name],
    ['Email', user.email],
    ['Phone', user.phone],
    ['Date of birth', formatDate(user.date_of_birth)],
    ['Address', user.address],
  ];
  return (
    <dl className="account-details">
      {details.map(([label, value]) => (
        <div key={label} className="account-detail">
          <dt>{label}</dt>
          <dd className={value ? undefined : 'account-missing'}>{value || 'Not added'}</dd>
        </div>
      ))}
    </dl>
  );
}
