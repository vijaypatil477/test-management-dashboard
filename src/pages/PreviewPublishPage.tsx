import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTestById, fetchBulkQuestions, updateTest } from '../api/services';
import type { Test, Question } from '../types';

type PublishTab = 'now' | 'scheduled';
type Duration = 'always' | '1week' | '2weeks' | '3weeks' | '1month' | 'custom';

export default function PreviewPublishPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [publishTab, setPublishTab] = useState<PublishTab>('now');
  const [duration, setDuration] = useState<Duration>('custom');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [toast, setToast] = useState<{ show: boolean; message: string; type: string }>({ show: false, message: '', type: '' });

  const showToast = (msg: string, type: string) => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const tr = await getTestById(id);
        const t = tr.data.data;
        setTest(t);
        if (t.status === 'live' || t.status === 'published') setPublished(true);

        const qIds = (t.questions || []) as string[];
        if (qIds.length > 0) {
          const qr = await fetchBulkQuestions(qIds).catch(() => null);
          if (qr) setQuestions(qr.data.data || []);
        }
      } catch {
        showToast('Failed to load test', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handlePublish = async () => {
    if (!id) return;
    setPublishing(true);
    try {
      await updateTest(id, { status: 'live' });
      setPublished(true);
      showToast('Test published successfully!', 'success');
    } catch {
      showToast('Failed to publish', 'error');
    } finally {
      setPublishing(false);
    }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner"/><span>Loading preview...</span></div>;

  if (published) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', animation: 'slideUp 0.4s ease' }}>
        <div style={{ width: 80, height: 80, background: '#e8faf8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2ec4b6" strokeWidth="2" strokeLinecap="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a1a2e', marginBottom: 8 }}>Test Published! 🎉</h2>
        <p style={{ color: '#6b7194', marginBottom: 28 }}>"{test?.name}" is now live and ready for students.</p>
        <button className="btn btn-blue" onClick={() => navigate('/dashboard')} id="go-dashboard-btn" style={{ padding: '12px 32px' }}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {toast.show && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1a1a2e' }}>Test creation</h1>
        <button className="btn btn-blue" onClick={handlePublish} disabled={publishing} id="publish-test-btn">
          {publishing ? <><div className="spinner spinner-white" style={{ width: 16, height: 16 }}/>Publishing...</> : 'Publish'}
        </button>
      </div>

      {/* Test Created Banner */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <span style={{ fontSize: '0.9rem', color: '#6b7194', fontWeight: 500 }}>Test created</span>
        <span className="test-created-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          All {questions.length} Questions done
        </span>
      </div>

      {/* Test Card */}
      {test && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span className="badge badge-chapterwise">Chapter Wise</span>
              <button
                onClick={() => navigate(id ? `/tests/${id}/edit` : '/dashboard')}
                style={{ background: 'none', border: 'none', color: '#9ba3bf', cursor: 'pointer' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1a1a2e' }}>Chapter 1</span>
              <span className={`badge badge-${test.difficulty || 'easy'}`}>{test.difficulty || 'easy'}</span>
            </div>

            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
              <div>
                <div className="test-meta-row">
                  <span style={{ color: '#9ba3bf', fontSize: '0.82rem', minWidth: 60 }}>Subject</span>
                  <span style={{ color: '#1a1a2e', fontWeight: 500, fontSize: '0.85rem' }}>: {(test.subject as string) || '—'}</span>
                </div>
                <div className="test-meta-row" style={{ marginTop: 6 }}>
                  <span style={{ color: '#9ba3bf', fontSize: '0.82rem', minWidth: 60 }}>Topic</span>
                  <span style={{ color: '#1a1a2e', fontWeight: 500, fontSize: '0.85rem' }}>:</span>
                  {((test.topics as string[]) || []).map((t, i) => <span key={i} className="test-meta-tag" style={{ marginLeft: 4 }}>{t}</span>)}
                </div>
                <div className="test-meta-row" style={{ marginTop: 6 }}>
                  <span style={{ color: '#9ba3bf', fontSize: '0.82rem', minWidth: 60 }}>Sub Topic</span>
                  <span style={{ color: '#1a1a2e', fontWeight: 500, fontSize: '0.85rem' }}>:</span>
                  {((test.sub_topics as string[]) || []).map((s, i) => <span key={i} className="test-meta-tag green" style={{ marginLeft: 4 }}>{s}</span>)}
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
                <div className="test-stat">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  {test.total_time || 0} Min
                </div>
                <div className="test-stat">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12h6M9 16h6M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="13 3 13 8 18 8"/></svg>
                  {test.total_questions || questions.length || 0} Q's
                </div>
                <div className="test-stat">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                  {test.total_marks || 0} Marks
                </div>
              </div>
            </div>

            {/* Publish tabs */}
            <div style={{ borderTop: '1px solid #f1f3f9', marginTop: 20, paddingTop: 20 }}>
              <div className="publish-tabs">
                <button
                  className={`publish-tab-btn ${publishTab === 'now' ? 'active' : ''}`}
                  onClick={() => setPublishTab('now')}
                >
                  Publish Now
                </button>
                <button
                  className={`publish-tab-btn ${publishTab === 'scheduled' ? 'active' : ''}`}
                  onClick={() => setPublishTab('scheduled')}
                >
                  Schedule Publish
                </button>
              </div>

              {publishTab === 'scheduled' && (
                <div style={{ marginBottom: 20 }}>
                  <label className="form-label">Select Date and Time</label>
                  <div className="date-time-row">
                    <input className="form-input" type="date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} placeholder="Select Date" />
                    <input className="form-input" type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} placeholder="Select Time" />
                  </div>
                </div>
              )}

              {/* Live Until */}
              <div className="live-until-section">
                <div className="live-until-title">Live Until</div>
                <div className="live-until-subtitle">Choose how long this test should remain available on the platform.</div>
                <div className="duration-grid">
                  {([
                    ['always', 'Always Available'], ['1week', '1 Week'],
                    ['2weeks', '2 Weeks'], ['3weeks', '3 Weeks'],
                    ['1month', '1 Month'], ['custom', 'Custom Duration'],
                  ] as [Duration, string][]).map(([val, label]) => (
                    <label key={val} className="duration-option">
                      <input
                        type="radio"
                        name="duration"
                        value={val}
                        checked={duration === val}
                        onChange={() => setDuration(val)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {duration === 'custom' && (
                  <div className="date-time-row">
                    <input className="form-input" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="Select End Date" />
                    <input className="form-input" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} placeholder="Select End Time" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions list */}
      {questions.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <span className="card-title">Questions ({questions.length})</span>
            <button className="btn btn-outline btn-sm" onClick={() => navigate(id ? `/tests/${id}/questions` : '/dashboard')} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
              Edit Questions
            </button>
          </div>
          {questions.map((q, i) => (
            <div key={q.id || i} style={{ padding: '16px 24px', borderBottom: '1px solid #f1f3f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ background: '#eef0fd', color: '#4361ee', borderRadius: '100px', padding: '2px 10px', fontSize: '0.72rem', fontWeight: 700 }}>Q{i + 1}</span>
                {q.difficulty && <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#374151', fontWeight: 500, marginBottom: 12 }}>{q.question}</div>
              {q.media_url && (
                <div style={{ marginBottom: 12 }}>
                  <img src={q.media_url as string} alt={`Q${i + 1} Visual`} style={{ maxHeight: 150, maxWidth: '100%', borderRadius: 6, border: '1px solid var(--gray-200)' }} />
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {(['option1', 'option2', 'option3', 'option4'] as const).map((opt, oi) => (
                  <div key={opt} style={{
                    padding: '8px 12px', borderRadius: '6px', fontSize: '0.82rem',
                    background: q.correct_option === opt ? '#e8faf8' : '#f8f9fc',
                    color: q.correct_option === opt ? '#1a8a80' : '#6b7194',
                    border: q.correct_option === opt ? '1px solid rgba(46,196,182,0.2)' : '1px solid transparent',
                    display: 'flex', alignItems: 'center', gap: 8, fontWeight: q.correct_option === opt ? 600 : 400,
                  }}>
                    <span style={{
                      width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: q.correct_option === opt ? '#2ec4b6' : '#e5e8f0',
                      color: q.correct_option === opt ? 'white' : '#6b7194',
                      fontSize: '0.7rem', fontWeight: 700, flexShrink: 0,
                    }}>
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {q[opt]}
                  </div>
                ))}
              </div>
              {q.explanation && (
                <div style={{ marginTop: 10, padding: '8px 12px', background: '#fffbeb', borderRadius: '6px', fontSize: '0.82rem', color: '#92400e', fontStyle: 'italic' }}>
                  💡 {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12 }}>
        <button className="btn btn-outline" onClick={() => navigate(id ? `/tests/${id}/questions` : '/dashboard')}>
          ← Back
        </button>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => navigate(id ? `/tests/${id}/edit` : '/dashboard')}>Cancel</button>
          <button
            className="btn btn-blue"
            onClick={handlePublish}
            disabled={publishing}
            id="confirm-publish-btn"
          >
            {publishing ? <><div className="spinner spinner-white" style={{ width: 16, height: 16 }}/>Publishing...</> : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
