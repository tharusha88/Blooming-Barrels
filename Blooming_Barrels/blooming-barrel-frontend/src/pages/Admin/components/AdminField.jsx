import { useId } from 'react';
import './AdminField.css';

/** A labelled input. `as` can be 'textarea' or 'select'; other props go to the control. */
export default function AdminField({ label, hint, as = 'input', full = false, ...control }) {
  const id = useId();
  const Control = as;
  return (
    <div className={`bb-field ${full ? 'admin-field--full' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Control id={id} className="bb-input" aria-describedby={hint ? `${id}-hint` : undefined} {...control} />
      {hint && <p id={`${id}-hint`} className="admin-hint">{hint}</p>}
    </div>
  );
}
