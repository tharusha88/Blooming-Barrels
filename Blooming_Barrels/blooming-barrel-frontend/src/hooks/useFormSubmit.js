import { useState } from 'react';

// Spaces around an answer are slips, except in a password, where they count.
const tidy = (name, value) => (typeof value === 'string' && !name.includes('password') ? value.trim() : value);

/**
 * Handles one form. `send(values, formData)` resolves to { success } or { success: false, error };
 * return the second shape yourself to stop on a check that failed. `onDone(result, values)` runs after a save.
 */
export default function useFormSubmit(send, onDone) {
  const [state, setState] = useState({ saving: false, error: null });

  const onSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    const values = Object.fromEntries([...data].map(([name, value]) => [name, tidy(name, value)]));
    setState({ saving: true, error: null });
    const result = await send(values, data);
    setState({ saving: false, error: result.success ? null : result.error });
    if (result.success) onDone(result, values);
  };

  return { ...state, onSubmit };
}
