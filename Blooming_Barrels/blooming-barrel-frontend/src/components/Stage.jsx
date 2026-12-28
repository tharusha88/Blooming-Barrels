import { useState } from 'react';
import './Stage.css';

/** A dark scene lit by a photo's own colours. When the photo changes, the light fades from one to the next. */
export default function Stage({ photo, className = '', children, ...rest }) {
  const [layers, setLayers] = useState([{ id: 0, photo }]);
  const front = layers[layers.length - 1];
  if (front.photo !== photo) setLayers([front, { id: front.id + 1, photo }]);

  return (
    <section className={`stage ${className}`} data-top {...rest}>
      <div className="stage-light" aria-hidden="true">
        {layers.map((layer) => layer.photo && <img key={layer.id} src={layer.photo} alt="" />)}
      </div>
      {children}
    </section>
  );
}
