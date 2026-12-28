import { useId, useState } from 'react';
import { uploadPicture } from '../../../api/adminAPI';
import Photo from '../../../components/Photo';
import AdminNotice from './AdminNotice';
import './AdminTable.css'; // For the small buttons.
import './PictureField.css';

const LARGEST = 5 * 1024 * 1024;

/** Chooses, replaces or removes one picture. The form reads its address from a hidden input called `name`. */
export default function PictureField({ label, name, value, wide = false, onBusy }) {
  const id = useId();
  const [picture, setPicture] = useState(value || '');
  const [state, setState] = useState({ busy: false, error: null });

  const onChoose = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // So the same file can be chosen again after a failure.
    if (!file) return;
    if (file.size > LARGEST) {
      setState({ busy: false, error: 'That photo is larger than 5 MB. Choose a smaller one.' });
      return;
    }
    setState({ busy: true, error: null });
    onBusy(true);
    const result = await uploadPicture(file);
    onBusy(false);
    setState({ busy: false, error: result.success ? null : result.error });
    if (result.success) setPicture(result.data.image);
  };

  return (
    <div className="picture-field" role="group" aria-labelledby={`${id}-label`}>
      <input type="hidden" name={name} value={picture} />
      <div className={`picture-frame ${wide ? 'picture-frame--wide' : ''}`}>
        {picture ? <Photo src={picture} alt="The picture customers will see" /> : <span>No photo yet</span>}
      </div>
      <div className="picture-copy">
        <p id={`${id}-label`} className="bb-label">{label}</p>
        <p className="admin-hint" role="status">{state.busy ? 'Uploading the photo' : 'JPG, PNG, GIF or WebP, up to 5 MB.'}</p>
        {state.error && <AdminNotice tone="error">{state.error}</AdminNotice>}
        <div className="admin-form-actions">
          <input id={id} type="file" className="visually-hidden picture-input" accept="image/jpeg,image/png,image/gif,image/webp" disabled={state.busy} onChange={onChoose} />
          <label htmlFor={id} className="admin-act">{picture ? 'Change photo' : 'Choose photo'}</label>
          {picture && <button type="button" className="admin-act" disabled={state.busy} onClick={() => setPicture('')}>Remove photo</button>}
        </div>
      </div>
    </div>
  );
}
