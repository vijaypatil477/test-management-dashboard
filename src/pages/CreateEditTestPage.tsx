import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSubjects, getTopicsBySubject, getSubTopicsByMultiTopics, createTest, getTestById, updateTest } from '../api/services';
import type { Subject, Topic, SubTopic, CreateTestPayload, Test } from '../types';

const TEST_TABS = ['Chapterwise', 'PYQ', 'Mock Test'];
const DIFFICULTY = ['Easy', 'Medium', 'Difficult'];

function MultiSelect({ label, options, selected, onChange, placeholder, disabled, error }: {
  label: string; options: { id: string; name: string }[];
  selected: string[]; onChange: (ids: string[]) => void;
  placeholder: string; disabled?: boolean; error?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id]);
  };

  const getName = (id: string) => options.find(o => o.id === id)?.name || id;

  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div className="multi-select-wrapper" ref={ref}>
        <div
          className={`multi-select-trigger ${open ? 'open' : ''}`}
          onClick={() => { if (!disabled) setOpen(!open); }}
          style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1 }}
        >
          {selected.length === 0
            ? <span className="multi-select-placeholder">{placeholder}</span>
            : selected.map(id => (
              <span key={id} className="ms-tag">
                {getName(id)}
                <button type="button" onClick={(e) => { e.stopPropagation(); toggle(id); }}>×</button>
              </span>
            ))
          }
        </div>
        {open && options.length > 0 && (
          <div className="multi-select-dropdown">
            {options.map(opt => (
              <div
                key={opt.id}
                className={`ms-option ${selected.includes(opt.id) ? 'selected' : ''}`}
                onMouseDown={() => toggle(opt.id)}
              >
                <div className="ms-checkbox">
                  {selected.includes(opt.id) && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  )}
                </div>
                {opt.name}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}

function NumberStepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="marking-field">
      <span className="marking-label">{label}</span>
      <div className="number-input-wrapper">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <div className="number-btns">
          <button type="button" onClick={() => onChange(value + 1)}>▲</button>
          <button type="button" onClick={() => onChange(value - 1)}>▼</button>
        </div>
      </div>
    </div>
  );
}

export default function CreateEditTestPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);

  const [form, setForm] = useState({
    name: '', type: 'chapterwise', subject: '',
    topics: [] as string[], sub_topics: [] as string[],
    correct_marks: 5, wrong_marks: -1, unattempt_marks: 0,
    difficulty: 'Easy', total_time: 0, total_marks: 0, total_questions: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [toast, setToast] = useState<{ show: boolean; message: string; type: string }>({ show: false, message: '', type: '' });

  const showToast = (message: string, type: string) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  useEffect(() => {
    getSubjects().then(r => setSubjects(r.data.data || [])).catch(console.error);
  }, []);

  useEffect(() => {
    if (isEdit && id) {
      setPageLoading(true);
      getTestById(id).then(r => {
        const t = r.data.data;
        const testType = t.type || 'chapterwise';
        if (testType === 'chapterwise') setActiveTab(0);
        else if (testType === 'pyq') setActiveTab(1);
        else if (testType === 'mock') setActiveTab(2);

        setForm({
          name: t.name || '', type: testType,
          subject: (t.subject_id as string) || (t.subject as string) || '',
          topics: (t.topics as string[]) || [], sub_topics: (t.sub_topics as string[]) || [],
          correct_marks: (t.correct_marks as number) ?? 5, wrong_marks: (t.wrong_marks as number) ?? -1,
          unattempt_marks: (t.unattempt_marks as number) ?? 0,
          difficulty: (t.difficulty as string) || 'Easy',
          total_time: (t.total_time as number) ?? 0, total_marks: (t.total_marks as number) ?? 0,
          total_questions: (t.total_questions as number) ?? 0,
        });
      }).catch(() => showToast('Failed to load test', 'error'))
        .finally(() => setPageLoading(false));
    } else {
      setPageLoading(false);
    }
  }, [isEdit, id]);

  useEffect(() => {
    if (form.subject) {
      getTopicsBySubject(form.subject)
        .then(r => setTopics(r.data.data || []))
        .catch(console.error);
    } else {
      setTopics([]);
      setForm(p => ({ ...p, topics: [], sub_topics: [] }));
    }
  }, [form.subject]);

  useEffect(() => {
    if (form.topics.length > 0) {
      getSubTopicsByMultiTopics(form.topics)
        .then(r => setSubTopics(r.data.data || []))
        .catch(console.error);
    } else {
      setSubTopics([]);
      setForm(p => ({ ...p, sub_topics: [] }));
    }
  }, [form.topics]);

  const set = (field: string, value: unknown) => {
    setForm(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => { const n = { ...p }; delete n[field]; return n; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.subject) e.subject = 'Required';
    if (form.topics.length === 0) e.topics = 'At least one topic is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent, draft = false) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload: CreateTestPayload = {
        name: form.name, type: form.type, subject: form.subject,
        topics: form.topics, sub_topics: form.sub_topics,
        correct_marks: form.correct_marks, wrong_marks: form.wrong_marks,
        unattempt_marks: form.unattempt_marks, difficulty: form.difficulty.toLowerCase(),
        total_time: form.total_time, total_marks: form.total_marks,
        total_questions: form.total_questions, status: 'draft',
      };
      if (isEdit && id) {
        await updateTest(id, payload as Partial<Test>);
        showToast('Test updated!', 'success');
        setTimeout(() => navigate(`/tests/${id}/questions`), 900);
      } else {
        const res = await createTest(payload);
        const newId = res.data.data.id;
        showToast('Test created!', 'success');
        setTimeout(() => navigate(`/tests/${newId}/questions`), 900);
      }
    } catch {
      showToast('Failed to save test', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return <div className="loading-overlay"><div className="spinner"/><span>Loading...</span></div>;

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {toast.show && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      {/* Tabs */}
      <div className="tabs">
        {TEST_TABS.map((tab, i) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === i ? 'active' : ''}`}
            onClick={() => { setActiveTab(i); if (i === 0) set('type', 'chapterwise'); if (i === 1) set('type', 'pyq'); if (i === 2) set('type', 'mock'); }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">{isEdit ? 'Edit Test Details' : 'Create Test'}</span>
        </div>
        <div style={{ padding: '24px 28px' }}>
          <form onSubmit={(e) => handleSubmit(e, false)}>
            <div className="form-grid">
              {/* Subject */}
              <div className="form-group">
                <label className="form-label" htmlFor="t-subject">Subject</label>
                <select id="t-subject" className={`form-select ${errors.subject ? 'error' : ''}`}
                  value={form.subject} onChange={e => set('subject', e.target.value)}>
                  <option value="">Choose from Drop-down</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                {errors.subject && <div className="form-error">{errors.subject}</div>}
              </div>

              {/* Name */}
              <div className="form-group">
                <label className="form-label" htmlFor="t-name">Name of Test</label>
                <input id="t-name" className={`form-input ${errors.name ? 'error' : ''}`}
                  type="text" placeholder="Enter name of Test"
                  value={form.name} onChange={e => set('name', e.target.value)} />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>

              {/* Topics */}
              <MultiSelect
                label="Topic" options={topics} selected={form.topics}
                onChange={(ids) => set('topics', ids)}
                placeholder="Choose from Drop-down"
                disabled={!form.subject}
                error={errors.topics}
              />

              {/* Sub-topics */}
              <MultiSelect
                label="Sub Topic" options={subTopics} selected={form.sub_topics}
                onChange={(ids) => set('sub_topics', ids)}
                placeholder="Choose from Drop-down"
                disabled={form.topics.length === 0}
              />

              {/* Duration */}
              <div className="form-group">
                <label className="form-label" htmlFor="t-time">Duration (Minutes)</label>
                <input id="t-time" className="form-input" type="number" placeholder="Enter the time"
                  value={form.total_time || ''} onChange={e => set('total_time', Number(e.target.value))} />
              </div>

              {/* Difficulty */}
              <div className="form-group">
                <label className="form-label">Test Difficulty Level</label>
                <div className="radio-group" style={{ marginTop: '10px' }}>
                  {DIFFICULTY.map(d => (
                    <label key={d} className="radio-item">
                      <input
                        type="radio"
                        name="difficulty"
                        value={d}
                        checked={form.difficulty === d}
                        onChange={() => set('difficulty', d)}
                      />
                      {d}
                    </label>
                  ))}
                </div>
              </div>

              {/* Marking Scheme */}
              <div className="form-group full">
                <div className="form-section-title">Marking Scheme:</div>
                <div className="marking-row">
                  <NumberStepper label="Wrong Answer" value={form.wrong_marks} onChange={v => set('wrong_marks', v)} />
                  <NumberStepper label="Unattempted" value={form.unattempt_marks} onChange={v => set('unattempt_marks', v)} />
                  <NumberStepper label="Correct Answer" value={form.correct_marks} onChange={v => set('correct_marks', v)} />
                  <div className="marking-field">
                    <span className="marking-label">No of Questions</span>
                    <input className="form-input" type="number" placeholder="Ex:250 Marks"
                      value={form.total_questions || ''} onChange={e => set('total_questions', Number(e.target.value))} />
                  </div>
                  <div className="marking-field">
                    <span className="marking-label">Total Marks</span>
                    <input className="form-input" type="number" placeholder="Ex:250 Marks"
                      value={form.total_marks || ''} onChange={e => set('total_marks', Number(e.target.value))} />
                  </div>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={() => navigate('/dashboard')}>Cancel</button>
              <button type="button" className="btn btn-outline" onClick={(e) => handleSubmit(e as unknown as FormEvent, true)} disabled={loading}>
                Save as Draft
              </button>
              <button type="submit" className="btn btn-blue" disabled={loading} id="next-btn">
                {loading ? <><div className="spinner spinner-white" style={{ width: 16, height: 16 }}/>Saving...</> : 'Next'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
