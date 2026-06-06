import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllTests, deleteTest } from '../api/services';
import type { Test } from '../types';

export default function DashboardPage() {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; id: string; name: string }>({ show: false, id: '', name: '' });
  const [toast, setToast] = useState<{ show: boolean; message: string; type: string }>({ show: false, message: '', type: '' });
  const navigate = useNavigate();

  const showToast = (message: string, type: string) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const fetchTests = async () => {
    setLoading(true);
    try {
      const res = await getAllTests();
      setTests(res.data.data || []);
    } catch {
      showToast('Failed to load tests', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTests(); }, []);

  const handleDelete = async () => {
    try {
      await deleteTest(deleteModal.id);
      showToast('Test deleted successfully', 'success');
      setDeleteModal({ show: false, id: '', name: '' });
      fetchTests();
    } catch {
      showToast('Failed to delete test', 'error');
    }
  };

  const filtered = tests.filter((t) =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    (t.subject as string)?.toLowerCase().includes(search.toLowerCase())
  );

  const fmt = (d?: string) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const stats = [
    { label: 'Total Tests', value: tests.length, icon: 'blue' },
    { label: 'Live', value: tests.filter(t => t.status === 'live').length, icon: 'green' },
    { label: 'Drafts', value: tests.filter(t => !t.status || t.status === 'draft').length, icon: 'orange' },
    { label: 'Questions', value: tests.reduce((a, t) => a + ((t.questions as string[])?.length || 0), 0), icon: 'red' },
  ];

  const statIcons = [
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12h6M9 16h6M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="13 3 13 8 18 8"/></svg>,
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  ];

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {toast.show && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Manage your tests and questions</div>
        </div>
        <button className="btn btn-blue" onClick={() => navigate('/tests/create')} id="create-test-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          Create New Test
        </button>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {stats.map((s, i) => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.icon}`}>{statIcons[i]}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Tests</span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="search-wrap">
              <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                type="text"
                placeholder="Search tests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="search-tests-input"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-overlay">
            <div className="spinner" />
            <span>Loading tests...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#d0d5e8" strokeWidth="1.5" style={{ margin: '0 auto 12px' }}><path d="M9 12h6M9 16h6M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="13 3 13 8 18 8"/></svg>
            <h3>{search ? 'No tests match your search' : 'No tests yet'}</h3>
            <p>{search ? 'Try different keywords' : 'Create your first test to get started'}</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Test Name</th>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Questions</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((test, idx) => (
                  <tr key={test.id}>
                    <td style={{ color: '#9ba3bf' }}>{idx + 1}</td>
                    <td style={{ fontWeight: 600, color: '#1a1a2e' }}>{test.name}</td>
                    <td>{(test.subject as string) || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{test.type || '—'}</td>
                    <td><span className={`badge badge-${test.status || 'draft'}`}>{test.status || 'draft'}</span></td>
                    <td>{(test.questions as string[])?.length ?? test.total_questions ?? 0}</td>
                    <td>{fmt(test.created_at)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn-icon" title="Preview" onClick={() => navigate(`/tests/${test.id}/preview`)} id={`view-${test.id}`}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                        <button className="btn-icon" title="Edit" onClick={() => navigate(`/tests/${test.id}/edit`)} id={`edit-${test.id}`}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                        </button>
                        <button className="btn-icon danger" title="Delete" onClick={() => setDeleteModal({ show: true, id: test.id, name: test.name })} id={`delete-${test.id}`}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteModal.show && (
        <div className="modal-overlay" onClick={() => setDeleteModal({ show: false, id: '', name: '' })}>
          <div className="modal-box" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div className="confirm-modal-body">
              <div className="confirm-modal-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
              </div>
              <div className="confirm-modal-title">Delete Test?</div>
              <div className="confirm-modal-text">Are you sure you want to delete "<strong>{deleteModal.name}</strong>"? This cannot be undone.</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDeleteModal({ show: false, id: '', name: '' })}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
