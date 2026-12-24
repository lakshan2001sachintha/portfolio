import { useState } from 'react';
import { FiArrowRight, FiEye, FiEyeOff } from 'react-icons/fi';
import { api } from './api';

function SignIn({ onDone, focus = false }) {
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [visible, setVisible] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); setBusy(true); setError('');
    try { await api('POST', 'login', { email: data.get('email'), password: data.get('password') }); onDone(); } catch (e) { setError(e.message); setBusy(false); form.password.select(); }
  };
  return (
    <form className="signin" onSubmit={submit}>
      <label className="field"><span className="field__label">Email</span><input name="email" type="email" autoComplete="username" required autoFocus={focus} /></label>
      <label className="field"><span className="field__label">Password</span>
        <span className="secret"><input name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required aria-describedby="signin-error" /><button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <FiEyeOff /> : <FiEye />}</button></span>
      </label>
      <p id="signin-error" className="signin__error" role="alert">{error}</p>
      <button className="btn btn--fire" disabled={busy}>{busy ? 'Checking…' : 'Sign in'} {!busy && <FiArrowRight aria-hidden="true" />}</button>
    </form>
  );
}
export default SignIn;
