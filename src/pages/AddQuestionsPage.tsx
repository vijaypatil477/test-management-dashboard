import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTestById, getTopicsBySubject, getSubTopicsByMultiTopics, bulkCreateQuestions, updateTest } from '../api/services';
import type { Question, Topic, SubTopic } from '../types';

interface QuestionForm {
  question: string;
  option1: string; option2: string; option3: string; option4: string;
  correct_option: string;
  explanation: string;
  difficulty: string;
  topic_id: string; sub_topic_id: string;
  media_url?: string;
}

const emptyQ = (): QuestionForm => ({
  question: '', option1: '', option2: '', option3: '', option4: '',
  correct_option: 'option1', explanation: '', difficulty: '',
  topic_id: '', sub_topic_id: '',
  media_url: '',
});

export default function AddQuestionsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [testData, setTestData] = useState<Record<string, unknown> | null>(null);
  const [questions, setQuestions] = useState<QuestionForm[]>([emptyQ()]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [filledIndices, setFilledIndices] = useState<Set<number>>(new Set());
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
        const res = await getTestById(id);
        const t = res.data.data;
        setTestData(t as unknown as Record<string, unknown>);

        const subjectId = (t.subject_id || t.subject) as string;
        if (subjectId) {
          const tr = await getTopicsBySubject(subjectId).catch(() => null);
          if (tr) setTopics(tr.data.data || []);

          const topicIds = (t.topics || []) as string[];
          if (topicIds.length > 0) {
            const sr = await getSubTopicsByMultiTopics(topicIds).catch(() => null);
            if (sr) setSubTopics(sr.data.data || []);
          }
        }
      } catch {
        showToast('Failed to load test', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const current = questions[activeIndex];

  const setField = (field: keyof QuestionForm, value: string) => {
    setQuestions(prev => {
      const updated = [...prev];
      updated[activeIndex] = { ...updated[activeIndex], [field]: value };
      return updated;
    });
  };

  const markFilled = () => {
    if (current.question.trim() && current.option1.trim() && current.option2.trim()) {
      setFilledIndices(prev => new Set(prev).add(activeIndex));
    }
  };

  const addQuestion = () => {
    markFilled();
    const newIndex = questions.length;
    setQuestions(prev => [...prev, emptyQ()]);
    setActiveIndex(newIndex);
  };

  const goToQuestion = (index: number) => {
    markFilled();
    setActiveIndex(index);
  };

  const validate = (q: QuestionForm) =>
    q.question.trim() && q.option1.trim() && q.option2.trim() && q.option3.trim() && q.option4.trim();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setQuestions(prev => {
        const updated = [...prev];
        updated[activeIndex] = { ...updated[activeIndex], media_url: base64 };
        return updated;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split(/\r?\n/);
        if (lines.length < 2) {
          showToast('CSV is empty or missing headers', 'error');
          return;
        }

        const parsedQuestions: QuestionForm[] = [];
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
          if (!matches || matches.length < 6) continue;

          const clean = (val: string) => val.replace(/^"|"$/g, '').trim();

          const q: QuestionForm = {
            question: clean(matches[0]),
            option1: clean(matches[1]),
            option2: clean(matches[2]),
            option3: clean(matches[3]),
            option4: clean(matches[4]),
            correct_option: clean(matches[5]) || 'option1',
            explanation: matches[6] ? clean(matches[6]) : '',
            difficulty: matches[7] ? clean(matches[7]).toLowerCase() : 'medium',
            topic_id: '',
            sub_topic_id: '',
            media_url: '',
          };
          parsedQuestions.push(q);
        }

        if (parsedQuestions.length > 0) {
          setQuestions(prev => {
            const firstIsEmpty = prev.length === 1 && !prev[0].question.trim();
            const base = firstIsEmpty ? [] : prev;
            return [...base, ...parsedQuestions];
          });
          showToast(`Imported ${parsedQuestions.length} questions!`, 'success');
        } else {
          showToast('No valid questions found in CSV', 'error');
        }
      } catch (err) {
        showToast('Failed to parse CSV', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveAndContinue = async () => {
    markFilled();
    const validQs = questions.filter(validate);
    if (validQs.length === 0) { showToast('Add at least 1 complete question', 'error'); return; }
    if (!id) return;
    setSaving(true);
    try {
      const payload = validQs.map(q => ({
        type: 'mcq', question: q.question,
        option1: q.option1, option2: q.option2, option3: q.option3, option4: q.option4,
        correct_option: q.correct_option,
        ...(q.explanation ? { explanation: q.explanation } : {}),
        ...(q.difficulty ? { difficulty: q.difficulty } : {}),
        ...(q.topic_id ? { topic_id: q.topic_id } : {}),
        ...(q.sub_topic_id ? { sub_topic_id: q.sub_topic_id } : {}),
        ...(q.media_url ? { media_url: q.media_url } : {}),
        test_id: id,
      }));
      const res = await bulkCreateQuestions(payload);
      const created = res.data.data || [];
      const qIds = created.map((q: Question) => q.id).filter(Boolean) as string[];
      if (qIds.length > 0) {
        const existing = ((testData?.questions as string[]) || []);
        await updateTest(id, {
          questions: [...existing, ...qIds],
          total_questions: existing.length + qIds.length,
        });
      }
      showToast('Questions saved!', 'success');
      setTimeout(() => navigate(`/tests/${id}/preview`), 900);
    } catch {
      showToast('Failed to save questions', 'error');
    } finally {
      setSaving(false);
    }
  };

  const opts = ['option1', 'option2', 'option3', 'option4'] as const;

  if (loading) return <div className="loading-overlay"><div className="spinner"/><span>Loading...</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 60px)', margin: '-28px', animation: 'fadeIn 0.3s ease' }}>
      {toast.show && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Questions Sidebar */}
        <div className="questions-sidebar">
          <div className="questions-sidebar-title">Question creation</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span className="questions-sidebar-count">Total Questions : {questions.length}</span>
            <button
              onClick={() => navigate(id ? `/tests/${id}/edit` : '/dashboard')}
              style={{ background: 'none', border: 'none', color: '#9ba3bf', cursor: 'pointer', fontSize: '18px', lineHeight: 1 }}
            >
              ‹‹
            </button>
          </div>
          {questions.map((_, i) => (
            <button
              key={i}
              className={`question-list-item ${filledIndices.has(i) ? 'filled' : ''} ${activeIndex === i ? 'active' : ''}`}
              onClick={() => goToQuestion(i)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {filledIndices.has(i) && <span className="q-dot" />}
                Question {i + 1}
              </div>
              <span className="q-arrow">›</span>
            </button>
          ))}
          <button
            onClick={addQuestion}
            style={{
              width: '100%', padding: '8px', marginTop: '8px',
              border: '1.5px dashed #d0d5e8', borderRadius: '6px',
              background: 'none', color: '#9ba3bf', fontSize: '0.78rem',
              cursor: 'pointer', transition: 'all 0.1s',
            }}
            onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = '#4361ee'; (e.target as HTMLElement).style.color = '#4361ee'; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = '#d0d5e8'; (e.target as HTMLElement).style.color = '#9ba3bf'; }}
          >
            + Add Question
          </button>
          <label
            style={{
              width: '100%', padding: '8px', marginTop: '8px',
              border: '1.5px dashed #4361ee', borderRadius: '6px',
              background: 'none', color: '#4361ee', fontSize: '0.78rem',
              cursor: 'pointer', display: 'block', textAlign: 'center',
              fontWeight: 500, transition: 'all 0.1s',
            }}
          >
            + Import CSV
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVUpload}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {/* Main */}
        <div className="questions-main">
          {/* Test header */}
          {testData && (
            <div className="test-header-card">
              <div className="test-header-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="badge badge-chapterwise">Chapter Wise</span>
                  <div className="test-header-name">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    Chapter 1
                  </div>
                  <span className="badge badge-easy">Easy</span>
                  <button
                    onClick={() => navigate(id ? `/tests/${id}/edit` : '/dashboard')}
                    style={{ background: 'none', border: 'none', color: '#9ba3bf', cursor: 'pointer', marginLeft: 'auto' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                  </button>
                </div>
              </div>
              <div className="test-meta-row">
                <span>Subject</span>
                <span style={{ color: '#1a1a2e', fontWeight: 500 }}>: {testData.subject as string || '—'}</span>
                <span style={{ marginLeft: 16 }}>Topic</span>
                <span style={{ color: '#1a1a2e', fontWeight: 500 }}>:</span>
                {((testData.topics as string[]) || []).slice(0, 3).map((t, i) => (
                  <span key={i} className="test-meta-tag">{t}</span>
                ))}
              </div>
              <div className="test-meta-row" style={{ marginTop: 6 }}>
                <span>Sub Topic</span>
                <span>:</span>
                {((testData.sub_topics as string[]) || []).slice(0, 2).map((s, i) => (
                  <span key={i} className="test-meta-tag green">{s}</span>
                ))}
                <div className="test-stats">
                  <div className="test-stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {testData.total_time as number || 60} Min
                  </div>
                  <div className="test-stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12h6M9 16h6M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="13 3 13 8 18 8"/></svg>
                    {testData.total_questions as number || 0} Q's
                  </div>
                  <div className="test-stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    {testData.total_marks as number || 0} Marks
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Question Editor */}
          <div className="question-card">
            <div className="question-card-header">
              <span className="question-card-title">Question {activeIndex + 1} ({questions.length})</span>
              <div className="question-card-actions">
                <span className="badge badge-easy">MCQ</span>
                <button
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '4px 12px', fontSize: '0.78rem', color: '#ee4361',
                    background: 'none', border: '1px solid #ffd0da', borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    if (questions.length > 1) {
                      setQuestions(prev => prev.filter((_, i) => i !== activeIndex));
                      setFilledIndices(prev => {
                        const n = new Set<number>();
                        prev.forEach(i => { if (i < activeIndex) n.add(i); else if (i > activeIndex) n.add(i - 1); });
                        return n;
                      });
                      setActiveIndex(Math.max(0, activeIndex - 1));
                    }
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                  Delete All Edits
                </button>
              </div>
            </div>

            {/* Toolbar */}
            <div className="question-toolbar">
              {['B', 'I', 'U', 'S'].map(t => <button key={t} className="toolbar-btn" type="button" style={{ fontStyle: t === 'I' ? 'italic' : 'normal', textDecoration: t === 'U' ? 'underline' : t === 'S' ? 'line-through' : 'none', fontWeight: t === 'B' ? '700' : '400' }}>{t}</button>)}
              <div style={{ width: 1, height: 20, background: '#e5e8f0', margin: '0 4px' }} />
              {['⊞', '≡', '≈', '∑', '∫', 'α', '±', '∞'].map(s => <button key={s} className="toolbar-btn" type="button">{s}</button>)}
              <div style={{ width: 1, height: 20, background: '#e5e8f0', margin: '0 4px' }} />
              <label className="toolbar-btn" style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer', padding: '0 6px', fontSize: '0.85rem' }} title="Attach Image">
                📷
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
            </div>

            {/* Question text */}
            {current.media_url && (
              <div style={{ padding: '10px 20px 0 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img src={current.media_url} alt="Uploaded content" style={{ maxHeight: 120, maxWidth: '100%', borderRadius: 6, border: '1px solid var(--gray-200)' }} />
                  <button
                    type="button"
                    onClick={() => setField('media_url', '')}
                    style={{
                      position: 'absolute', top: -8, right: -8, background: '#ee4361', color: 'white',
                      border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold'
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
            <textarea
              className="question-textarea"
              placeholder="Type here"
              value={current.question}
              onChange={e => setField('question', e.target.value)}
            />

            {/* Type here label */}
            <div style={{ padding: '8px 20px', borderTop: '1px solid #f1f3f9', fontSize: '0.78rem', color: '#9ba3bf', borderBottom: '1px solid #f1f3f9' }}>
              Type the options below
            </div>

            {/* Options */}
            {opts.map((opt, i) => (
              <div key={opt} className="option-row">
                <div
                  className={`option-radio ${current.correct_option === opt ? 'selected' : ''}`}
                  onClick={() => setField('correct_option', opt)}
                />
                <input
                  className="option-input"
                  placeholder={`Type Option here`}
                  value={current[opt]}
                  onChange={e => setField(opt, e.target.value)}
                />
                <button className="option-delete" type="button" onClick={() => setField(opt, '')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                </button>
              </div>
            ))}

            {/* Solution */}
            <div className="solution-area">
              <div className="solution-label">Add Solution</div>
              <textarea
                className="solution-textarea"
                placeholder="Type here"
                value={current.explanation}
                onChange={e => setField('explanation', e.target.value)}
              />
            </div>

            {/* Question Nav */}
            <div className="question-nav">
              <button
                className="question-nav-btn"
                disabled={activeIndex === 0}
                onClick={() => goToQuestion(activeIndex - 1)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <button
                className="question-nav-btn"
                disabled={activeIndex === questions.length - 1}
                onClick={() => goToQuestion(activeIndex + 1)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
              </button>
            </div>

            {/* Settings */}
            <div className="question-settings">
              <div className="question-settings-title">Question settings</div>
              <div className="settings-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="qs-diff">Level of Difficulty</label>
                  <select id="qs-diff" className="form-select" value={current.difficulty} onChange={e => setField('difficulty', e.target.value)}>
                    <option value="">Select from Drop-down</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="qs-topic">Topic</label>
                  <select id="qs-topic" className="form-select" value={current.topic_id} onChange={e => setField('topic_id', e.target.value)}>
                    <option value="">Select from Drop-down</option>
                    {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="qs-subtopic">Sub-topic</label>
                  <select id="qs-subtopic" className="form-select" value={current.sub_topic_id} onChange={e => setField('sub_topic_id', e.target.value)}>
                    <option value="">Select from Drop-down</option>
                    {subTopics.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="questions-bottom-bar">
        <button
          className="btn btn-outline"
          style={{ color: '#ee4361', borderColor: '#ffd0da' }}
          onClick={() => navigate(id ? `/tests/${id}/edit` : '/dashboard')}
        >
          Exit Test Creation
        </button>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={addQuestion}>
            + Add Question
          </button>
          <button
            className="btn btn-blue"
            onClick={handleSaveAndContinue}
            disabled={saving}
            id="save-continue-btn"
          >
            {saving ? <><div className="spinner spinner-white" style={{ width: 16, height: 16 }}/>Saving...</> : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
