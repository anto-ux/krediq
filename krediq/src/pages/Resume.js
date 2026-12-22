import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Layout } from '../components';
import { api } from '../api';
import { resumePath } from '../formConfig';

// /onboarding/:id -> open the saved step (or the status page once submitted)
export default function Resume() {
  const { id } = useParams();
  const nav = useNavigate();
  const [alert, setAlert] = useState('');

  useEffect(() => {
    api.get(id)
      .then((r) => nav(resumePath(r), { replace: true }))
      .catch((e) => {
        if (e.status === 404) {
          localStorage.removeItem('onboardingId');
          nav('/onboarding/new', { replace: true });
        } else {
          setAlert(e.message);
        }
      });
  }, [id, nav]);

  return (
    <Layout title="Supplier onboarding">
      <Alert message={alert} />
      {alert ? <Link to="/onboarding/new">Start a new onboarding</Link> : <p>Loading…</p>}
    </Layout>
  );
}
