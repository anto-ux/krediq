import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Layout, StatusBadge, Stepper, TextField } from '../components';
import { api } from '../api';
import { PATHS, STEPS, checkField } from '../formConfig';

const blankOf = (cfg) => Object.fromEntries(cfg.fields.map((f) => [f.name, '']));

// One screen for steps 1-3. `step` picks the fields; with no :id in the URL (step 1) it creates the DRAFT.
export default function StepForm({ step }) {
  const cfg = STEPS[step - 1];
  const { id } = useParams();
  const nav = useNavigate();

  const [rec, setRec] = useState(null);
  const [vals, setVals] = useState(() => blankOf(cfg));
  const [errs, setErrs] = useState({});
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState('');

  const saved = (rec && rec[cfg.key]) || {};
  const locked = rec && rec.status !== 'DRAFT';

  useEffect(() => {
    if (!id) return;
    let live = true;
    const c = STEPS[step - 1];
    api.get(id)
      .then((r) => {
        if (!live) return;
        setRec(r);
        setVals({ ...blankOf(c), ...r[c.key] });
      })
      .catch((e) => live && setAlert(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [id, step]);

  const change = (e) => setVals((v) => ({ ...v, [e.target.name]: e.target.value }));
  const blur = (e) => {
    const f = cfg.fields.find((x) => x.name === e.target.name);
    setErrs((er) => ({ ...er, [f.name]: checkField(f, e.target.value, saved[f.name]) }));
  };

  const next = async (e) => {
    e.preventDefault();
    const found = {};
    cfg.fields.forEach((f) => {
      const msg = checkField(f, vals[f.name], saved[f.name]);
      if (msg) found[f.name] = msg;
    });
    setErrs(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setAlert('');
    try {
      const r = id ? await api.save(id, step, vals) : await api.create(vals);
      localStorage.setItem('onboardingId', r.id);
      nav(`/onboarding/${r.id}/${PATHS[step]}`);
    } catch (err) {
      if (err.field && cfg.fields.some((f) => f.name === err.field)) setErrs({ [err.field]: err.message });
      setAlert(err.message); // the form keeps what was typed
      setSaving(false);
    }
  };

  return (
    <Layout title={cfg.title}>
      <div className="head">
        <Stepper current={step} />
        <StatusBadge status={(rec && rec.status) || 'DRAFT'} />
      </div>
      <Alert message={alert} />
      {locked && (
        <div className="note">
          {rec.status === 'PENDING_APPROVAL'
            ? 'Submitted — waiting for approval'
            : `This record is ${rec.status}, so it can't be edited here.`}{' '}
          <Link to={`/onboarding/${id}/status`}>View status</Link>
        </div>
      )}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <form onSubmit={next} noValidate>
          <div className="grid">
            {cfg.fields.map((f) => (
              <TextField
                key={f.name}
                label={f.label}
                name={f.name}
                type={f.type}
                options={f.options}
                multiline={f.multiline}
                value={vals[f.name]}
                onChange={change}
                onBlur={blur}
                error={errs[f.name]}
                disabled={locked || saving}
              />
            ))}
          </div>
          <div className="actions">
            {step > 1 ? (
              <Button variant="secondary" onClick={() => nav(`/onboarding/${id}/${PATHS[step - 2]}`)} disabled={saving}>
                Back
              </Button>
            ) : (
              <span />
            )}
            {!locked && (
              <Button type="submit" loading={saving}>
                Next
              </Button>
            )}
          </div>
        </form>
      )}
    </Layout>
  );
}
