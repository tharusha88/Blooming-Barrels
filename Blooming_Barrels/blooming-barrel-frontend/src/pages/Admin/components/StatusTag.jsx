import { toLabel } from '../../../utils/labels';
import './StatusTag.css';

const TONES = {
  good: ['published', 'active', 'available', 'approved', 'completed', 'done', 'delivered', 'visible'],
  waiting: ['draft', 'queued', 'pending', 'confirmed', 'shipped', 'assigned', 'in_progress', 'busy'],
};
const toneOf = (status) => Object.keys(TONES).find((tone) => TONES[tone].includes(status)) || 'off';

/** A status in words, with a mark that differs in shape as well as colour. */
export default function StatusTag({ status, label }) {
  const name = String(status || 'unknown').toLowerCase();
  return <span className={`admin-status admin-status--${toneOf(name)}`}>{label || toLabel(name)}</span>;
}
