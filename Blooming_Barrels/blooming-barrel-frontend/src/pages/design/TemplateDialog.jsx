import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { toast } from 'react-toastify';
import Photo from '../../components/Photo';
import { useAuth } from '../../context/useAuth';
import { bookService } from '../../utils/api';

const today = () => new Date().toLocaleDateString('en-CA');

export default function TemplateDialog({ layout, onClose }) {
  const dialog = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isLoggedIn } = useAuth();
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const startBooking = () => {
    if (isLoggedIn) { setBooking(true); return; }
    toast.info('Sign in to request a garden build.');
    navigate('/login', { state: { from: pathname } });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const location = form.get('location').trim();
    if (!location) { setError('Enter the address of the garden.'); return; }
    setSending(true);
    const result = await bookService({
      template_id: layout.id,
      title: layout.title,
      description: form.get('notes').trim() || layout.description,
      location,
      preferred_date: form.get('date') || null,
      priority: 'normal',
    });
    setSending(false);
    if (!result.success) { setError(result.error); return; }
    toast.success('Request sent. The gardening team will pick it up.');
    onClose();
  };

  const file = layout.pdf || layout.photo;
  return (
    <dialog
      ref={dialog} className="plan-dialog" aria-labelledby="plan-title" onCancel={onClose}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
    >
      <button type="button" className="plan-close" aria-label="Close" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      <div className="plan-inner">
        <div className="plan-frame"><Photo src={layout.photo} srcSet={layout.photoSizes} sizes="(min-width: 72rem) 70rem, 100vw" alt={layout.title} /></div>
        <div className="plan-copy">
          <h2 id="plan-title" className="plan-title">{layout.title}</h2>
          {booking ? (
            <form className="plan-form" onSubmit={onSubmit} noValidate>
              <div className="bb-field">
                <label htmlFor="plan-location">Garden address</label>
                <input id="plan-location" name="location" autoFocus className="bb-input" defaultValue={user?.address || ''} autoComplete="street-address" onChange={() => setError('')} />
              </div>
              <div className="bb-field">
                <label htmlFor="plan-date">Preferred start date (optional)</label>
                <input id="plan-date" name="date" type="date" min={today()} className="bb-input" />
              </div>
              <div className="bb-field">
                <label htmlFor="plan-notes">Anything the team should know (optional)</label>
                <textarea id="plan-notes" name="notes" rows={3} className="bb-input" />
              </div>
              {error && <p className="bb-error" role="alert">{error}</p>}
              <div className="plan-actions">
                <button type="submit" className="bb-btn" disabled={sending}>{sending ? 'Sending request' : 'Send request'}</button>
                <button type="button" className="bb-btn bb-btn--quiet" onClick={() => setBooking(false)}>Back</button>
              </div>
            </form>
          ) : (
            <>
              <p className="plan-text">{layout.description}</p>
              <dl className="plan-facts">
                {layout.facts.flatMap(([label, value]) => [<dt key={label}>{label}</dt>, <dd key={`${label}-value`}>{value}</dd>])}
              </dl>
              <div className="plan-actions">
                <button type="button" className="bb-btn" onClick={startBooking}>Request this build</button>
                {file && <a className="bb-btn bb-btn--quiet" href={file} download>{layout.pdf ? 'Download the plan' : 'Download the picture'}</a>}
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
