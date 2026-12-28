import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { login, register } from '../utils/api';
import { dashboardPath } from '../utils/roles';
import { SIGN_IN_FIELDS, SIGN_UP_FIELDS, findErrors } from './loginFields';
import './Login.css';

export default function Login({ startWithSignUp = false }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user, signIn } = useAuth();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [sending, setSending] = useState(false);
  const fields = startWithSignUp ? SIGN_UP_FIELDS : SIGN_IN_FIELDS;
  const after = (person) => state?.from || dashboardPath(person) || '/shop';

  if (user) return <Navigate to={after(user)} replace />;

  const onChange = ({ target }) => {
    setForm((before) => ({ ...before, [target.name]: target.value }));
    setErrors((before) => ({ ...before, [target.name]: undefined, submit: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = findErrors(fields, form);
    setErrors(found);
    const first = fields.find(({ name }) => found[name]);
    if (first) { event.currentTarget.elements[first.name].focus(); return; }

    setSending(true);
    const result = startWithSignUp
      ? await register({
        first_name: form.firstName.trim(), last_name: form.lastName.trim(), email: form.email.trim(), password: form.password,
        phone: form.phone, address: form.address.trim(), date_of_birth: form.dob,
      })
      : await login(form.email.trim(), form.password);
    setSending(false);
    if (!result.success) { setErrors({ submit: result.error }); return; }
    signIn(result.user, result.token);
    navigate(after(result.user), { replace: true });
  };

  return (
    <div className="door">
      <title>{startWithSignUp ? 'Create an account | Blooming Barrels' : 'Sign in | Blooming Barrels'}</title>
      <img className="door-photo" src="/images/garden/rooftop-dusk.webp" alt="" />
      <div className="door-panel">
        <h1 className="door-title">{startWithSignUp ? 'Create an account' : 'Welcome back'}</h1>
        <form className="door-form" onSubmit={onSubmit} noValidate>
          {fields.map(({ name, label, type = 'text', half, ...rest }) => {
            const isPassword = type === 'password';
            const Tag = rest.rows ? 'textarea' : 'input';
            return (
              <div key={name} className={`bb-field ${half ? 'door-half' : ''}`}>
                <label htmlFor={`door-${name}`}>{label}</label>
                <div className="door-input">
                  <Tag
                    id={`door-${name}`} name={name} className="bb-input" value={form[name] || ''} onChange={onChange}
                    {...(rest.rows ? {} : { type: isPassword && showPassword ? 'text' : type })}
                    autoComplete={rest.autoComplete} rows={rest.rows}
                    aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `door-${name}-error` : undefined}
                  />
                  {isPassword && (
                    <button type="button" className="door-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                    </button>
                  )}
                </div>
                {errors[name] && <p id={`door-${name}-error`} className="bb-error">{errors[name]}</p>}
              </div>
            );
          })}
          {errors.submit && <p className="bb-error" role="alert">{errors.submit}</p>}
          <button type="submit" className="bb-btn" disabled={sending}>
            {startWithSignUp ? (sending ? 'Creating account' : 'Create account') : (sending ? 'Signing in' : 'Sign in')}
          </button>
        </form>
        <p className="door-switch">
          {startWithSignUp ? 'Already have an account? ' : 'New here? '}
          <Link to={startWithSignUp ? '/login' : '/signup'} state={state}>{startWithSignUp ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </div>
  );
}
