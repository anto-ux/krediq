import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Layout, Modal, StatusBadge } from '../components';
import { api } from '../api';
import { STATUSES, reasonError } from '../formConfig';

export default function AdminList() {
  const [status, setStatus] = useState('PENDING_APPROVAL');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState('');
  const [ok, setOk] = useState('');
  const [rejecting, setRejecting] = useState(null); // the record being rejected
  const [reason, setReason] = useState('');
  const [reasonErr, setReasonErr] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api.list({ status, page, limit: 10 })
      .then(setData)
      .catch((e) => setAlert(e.message))
      .finally(() => setLoading(false));
  }, [status, page]);

  useEffect(() => { load(); }, [load]);

  const approve = async (r) => {
    setBusy(true);
    setAlert('');
    setOk('');
    try {
      await api.approve(r.id);
      setOk(`${r.company.name} approved`);
    } catch (e) {
      setAlert(e.message);
    }
    setBusy(false);
    load();
  };

  const confirmReject = async () => {
    const msg = reasonError(reason);
    setReasonErr(msg);
    if (msg) return;
    setBusy(true);
    setAlert('');
    setOk('');
    try {
      await api.reject(rejecting.id, reason.trim());
      setOk(`${rejecting.company.name} rejected`);
      setRejecting(null);
      setReason('');
    } catch (e) {
      setReasonErr(e.message); // shown in the modal; the typed reason stays
      setBusy(false);
      return;
    }
    setBusy(false);
    load();
  };

  const items = (data && data.items) || [];

  return (
    <Layout title="Onboarding requests" wide>
      <div className="toolbar">
        <label htmlFor="status-filter">Status</label>
        <select id="status-filter" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <Alert message={alert} />
      <Alert type="success" message={ok} />

      {loading ? (
        <p>Loading…</p>
      ) : items.length === 0 ? (
        <p>No onboardings in this status</p>
      ) : (
        <table>
          <thead>
            <tr><th>Company</th><th>Country</th><th>Submitted</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id}>
                <td><Link to={`/onboarding/${r.id}/status`}>{(r.company && r.company.name) || '—'}</Link></td>
                <td>{(r.company && r.company.country) || '—'}</td>
                <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleDateString() : '—'}</td>
                <td><StatusBadge status={r.status} /></td>
                <td>
                  {r.status === 'PENDING_APPROVAL' && (
                    <div className="row-actions">
                      <Button variant="success" className="small" disabled={busy} onClick={() => approve(r)}>Approve</Button>
                      <Button variant="danger" className="small" disabled={busy} onClick={() => { setRejecting(r); setReason(''); setReasonErr(''); }}>Reject</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {data && (
        <div className="pager">
          <Button variant="secondary" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Prev</Button>
          <span className="mute">Page {data.page} of {data.pages} · {data.total} total</span>
          <Button variant="secondary" disabled={page >= data.pages || loading} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      <Modal
        open={Boolean(rejecting)}
        title={rejecting ? `Reject ${rejecting.company.name}?` : ''}
        confirmLabel="Reject"
        loading={busy}
        onClose={() => setRejecting(null)}
        onConfirm={confirmReject}
      >
        <label htmlFor="reason">Reason (10–300 characters)</label>
        <textarea
          id="reason"
          rows="4"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          aria-invalid={Boolean(reasonErr)}
        />
        {reasonErr && <div className="err">{reasonErr}</div>}
      </Modal>
    </Layout>
  );
}
