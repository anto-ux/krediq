import { Link } from 'react-router-dom';

export function Layout({ title, wide, children }) {
  return (
    <>
      <header className="topbar">
        <Link to="/">Supplier onboarding</Link>
        <Link to="/admin/onboardings">Admin list</Link>
      </header>
      <main className={wide ? 'card wide' : 'card'}>
        {title && <h1>{title}</h1>}
        {children}
      </main>
    </>
  );
}

export function Stepper({ current }) {
  return (
    <ol className="stepper" aria-label="Progress">
      {['Company', 'Contact', 'Bank account', 'Review'].map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'now' : '';
        return (
          <li key={label} className={state} aria-current={n === current ? 'step' : undefined}>
            <span>{n < current ? '✓' : n}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}

export function TextField({ label, name, value, onChange, onBlur, error, disabled, options, type = 'text', multiline }) {
  const id = 'f-' + name;
  const common = { id, name, value, onChange, onBlur, disabled, 'aria-invalid': Boolean(error), 'aria-describedby': error ? id + '-err' : undefined };
  let input;
  if (options) {
    input = (
      <select {...common}>
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    );
  } else if (multiline) {
    input = <textarea rows="3" {...common} />;
  } else {
    input = <input type={type} {...common} />;
  }
  return (
    <div className={'field' + (multiline ? ' full' : '')}>
      <label htmlFor={id}>{label} <span className="req">*</span></label>
      {input}
      {error && <div id={id + '-err'} className="err">{error}</div>}
    </div>
  );
}

export function Button({ variant = 'primary', loading, disabled, children, type = 'button', ...rest }) {
  return (
    <button type={type} className={'btn ' + variant} disabled={disabled || loading} {...rest}>
      {loading ? 'Saving…' : children}
    </button>
  );
}

export function StatusBadge({ status }) {
  return <span className={'chip ' + status}>{status}</span>;
}

export function Timeline({ history = [] }) {
  return (
    <ol className="timeline">
      {history.map((h, i) => (
        <li key={i}>
          <b>{h.from ? `${h.from} → ${h.to}` : `Created as ${h.to}`}</b>
          <div className="mute">by {h.by} · {new Date(h.at).toLocaleString()}</div>
          {h.reason && <div className="reason">Reason: {h.reason}</div>}
        </li>
      ))}
    </ol>
  );
}

export function Modal({ open, title, onConfirm, onClose, confirmLabel = 'Confirm', loading, children }) {
  if (!open) return null;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal">
        <h2>{title}</h2>
        {children}
        <div className="actions">
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function Alert({ type = 'error', message }) {
  if (!message) return null;
  return <div className={'alert ' + type} role="alert">{message}</div>;
}
