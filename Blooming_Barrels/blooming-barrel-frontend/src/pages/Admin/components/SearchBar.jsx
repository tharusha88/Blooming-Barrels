import { useEffect, useId, useRef } from 'react';
import './SearchBar.css';

/** Search as you type. `onSearch` runs once typing pauses for `delay` milliseconds. */
export default function SearchBar({ label, onSearch, delay = 0 }) {
  const id = useId();
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onChange = (event) => {
    const words = event.target.value.trim();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(words), delay);
  };

  return (
    <div className="bb-field admin-search">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" className="bb-input" autoComplete="off" onChange={onChange} />
    </div>
  );
}
