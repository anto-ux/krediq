import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Layout, StatusBadge, Stepper } from '../components';
import { api } from '../api';
import { STEPS } from '../formConfig';

export default function Review() {
  const { id } = useParams();
  const nav = useNavigate();
  const [rec, setRec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState('');

  useEffect(() => {
    let live = true;
    api.get(id)
      .then((r) => live && setRec(r))
      .catch((e) => live && setAlert(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [id]);

  const submit = async () => {
    setSaving(true);
    setAlert('');
    try {
      await api.submit(id);
      nav(`/onboarding/${id}/status`);
    } catch (e) {
      setAlert(e.message);
      setSaving(false);
    }
  };

  const draft = rec && rec.status === 'DRAFT';

  return (
    <Layout title="Review and submit">
      <div className="head">
        <Stepper current={4} />
        <StatusBadge status={(rec && rec.status) || 'DRAFT'} />
      </div>
      <Alert message={alert} />
      {loading && <p>Loading…</p>}
      {rec && (
        <>
          {!draft && (
            <div className="note">
              {rec.status === 'PENDING_APPROVAL' ? 'Submitted — waiting for approval' : `This record is ${rec.status}.`}{' '}
              <Link to={`/onboarding/${id}/status`}>View status</Link>
            </div>
          )}
          {STEPS.map((s) => (
            <section key={s.key}>
              <h3>
                {s.title} {draft && <Link to={`/onboarding/${id}/${s.slug}`}>Edit</Link>}
              </h3>
              <dl>
                {s.fields.map((f) => (
                  <div key={f.name}>
                    <dt>{f.label}</dt>
                    <dd>{(rec[s.key] && rec[s.key][f.name]) || '—'}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <div className="actions">
            <Button variant="secondary" onClick={() => nav(`/onboarding/${id}/bank`)} disabled={saving}>
              Back
            </Button>
            {draft && <Button onClick={submit} loading={saving}>Submit</Button>}
          </div>
        </>
      )}
    </Layout>
  );
}
