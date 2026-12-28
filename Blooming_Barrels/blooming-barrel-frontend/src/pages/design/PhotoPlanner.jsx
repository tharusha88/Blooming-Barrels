import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { getAiTemplateSuggestions, uploadGardenPhoto } from '../../utils/api';
import TemplateGrid from './TemplateGrid';
import { toLayout } from './layouts';

const TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_MB = 5;

export default function PhotoPlanner({ onPick }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [notes, setNotes] = useState('');
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [layouts, setLayouts] = useState(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const choose = (next) => {
    if (!next) return;
    if (!TYPES.includes(next.type)) { setError('Choose a JPG, PNG, GIF or WebP photo.'); return; }
    if (next.size > MAX_MB * 1024 * 1024) { setError(`That photo is ${(next.size / 1048576).toFixed(1)} MB. Choose one under ${MAX_MB} MB.`); return; }
    setError('');
    setLayouts(null);
    setFile(next);
    setPreview(URL.createObjectURL(next));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!file) { setError('Add a photo of your space first.'); return; }
    setBusy(true);
    setError('');
    const form = new FormData();
    form.append('image', file);
    if (notes.trim()) form.append('notes', notes.trim());
    const upload = await uploadGardenPhoto(form);
    const result = upload.success ? await getAiTemplateSuggestions(notes.trim(), String(upload.upload?.id ?? '')) : upload;
    setBusy(false);
    if (result.success) setLayouts(result.templates.map(toLayout));
    else setError(result.error);
  };

  return (
    <section className="planner" aria-labelledby="planner-title">
      <div className="bb-wrap planner-inner">
        <div>
          <h2 id="planner-title" className="planner-title">Start from a photo of your space.</h2>
          <p className="planner-text">Add a picture and tell us what you want. We will suggest layouts that could fit.</p>
          <form id="planner-form" className="planner-form" onSubmit={onSubmit}>
            <div className="bb-field">
              <label htmlFor="planner-notes">What do you want from it? (optional)</label>
              <textarea id="planner-notes" className="bb-input" rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Low maintenance, native plants, somewhere to sit" />
            </div>
            {error && <p className="bb-error" role="alert">{error}</p>}
            <button type="submit" className="bb-btn" disabled={busy}>{busy ? 'Looking for layouts' : 'Suggest layouts'}</button>
          </form>
        </div>
        <label
          className="planner-drop" data-over={over}
          onDragOver={(event) => { event.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => { event.preventDefault(); setOver(false); choose(event.dataTransfer.files?.[0]); }}
        >
          <input
            type="file" className="visually-hidden" accept={TYPES.join(',')} aria-label="Photo of your space"
            onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ''; }}
          />
          {preview ? (
            <><img src={preview} alt="Your space" /><span className="planner-change">Change photo</span></>
          ) : (
            <span className="planner-drop-copy">
              <ImagePlus size={40} aria-hidden="true" />
              <strong>Drop a photo here, or choose one</strong>
              <span>JPG, PNG, GIF or WebP, up to {MAX_MB} MB</span>
            </span>
          )}
        </label>
        {layouts && (
          <div className="planner-results" role="status">
            <h3 className="planner-results-title">{layouts.length ? 'Layouts that could suit your space' : 'No close match yet'}</h3>
            {layouts.length ? <TemplateGrid layouts={layouts} onPick={onPick} /> : <p className="planner-text">Describe the space in a few more words, or browse the layouts above.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
