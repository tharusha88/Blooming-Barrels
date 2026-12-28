import { useState } from 'react';
import './Photo.css';

/** An image that shows a plain panel instead of a broken icon when the file is missing. */
export default function Photo({ src, alt = '', className = '', ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return <div className={`photo photo--none ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} />;
  return <img className={`photo ${className}`} src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} {...rest} />;
}
