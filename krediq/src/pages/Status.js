import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Layout, StatusBadge, Timeline } from '../components';
import { api } from '../api';
import { resumePath } from '../formConfig';

export default function Status() {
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

  const reopen = async () => {
    setSaving(true);
    setAlert('');
    try {
      nav(resumePath(await api.reopen(id)));
    } catch (e) {
      setAlert(e.message);
      setSaving(false);
    }
  };

  return (
    <Layout title={rec ? rec.company && rec.company.name : 'Status'}>
      <Alert message={alert} />
      {loading && <p>Loading…</p>}
      {rec && (
        <>
          <div className="head">
            <StatusBadge status={rec.status} />
            {rec.status === 'REJECTED' && (
              <Button onClick={reopen} loading={saving}>Reopen and edit</Button>
            )}
          </div>
          {rec.status === 'REJECTED' && rec.rejectReason && (
            <div className="note"><b>Rejected:</b> {rec.rejectReason}</div>
          )}
          {rec.status === 'PENDING_APPROVAL' && <div className="note">Submitted — waiting for approval</div>}
          <h3>History</h3>
          <Timeline history={rec.history} />
          <p className="mute">
            <Link to="/onboarding/new" onClick={() => localStorage.removeItem('onboardingId')}>
              Start a new onboarding
            </Link>
          </p>
        </>
      )}
    </Layout>
  );
}
