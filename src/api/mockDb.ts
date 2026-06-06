import type {
  LoginRequest,
  LoginResponse,
  Subject,
  Topic,
  SubTopic,
  Test,
  CreateTestPayload,
  Question,
  ApiResponse,
} from '../types';

// Hardcoded static data
export const MOCK_SUBJECTS: Subject[] = [
  { id: 'sub_1', name: 'Physics' },
  { id: 'sub_2', name: 'Chemistry' },
  { id: 'sub_3', name: 'Mathematics' },
];

export const MOCK_TOPICS: Topic[] = [
  // Physics
  { id: 'top_p1', name: 'Mechanics', subject_id: 'sub_1' },
  { id: 'top_p2', name: 'Electromagnetism', subject_id: 'sub_1' },
  { id: 'top_p3', name: 'Optics', subject_id: 'sub_1' },
  // Chemistry
  { id: 'top_c1', name: 'Organic Chemistry', subject_id: 'sub_2' },
  { id: 'top_c2', name: 'Physical Chemistry', subject_id: 'sub_2' },
  { id: 'top_c3', name: 'Inorganic Chemistry', subject_id: 'sub_2' },
  // Math
  { id: 'top_m1', name: 'Calculus', subject_id: 'sub_3' },
  { id: 'top_m2', name: 'Algebra', subject_id: 'sub_3' },
  { id: 'top_m3', name: 'Coordinate Geometry', subject_id: 'sub_3' },
];

export const MOCK_SUBTOPICS: SubTopic[] = [
  // Physics - Mechanics
  { id: 'subtop_p1_1', name: 'Kinematics', topic_id: 'top_p1' },
  { id: 'subtop_p1_2', name: "Newton's Laws of Motion", topic_id: 'top_p1' },
  { id: 'subtop_p1_3', name: 'Work, Energy & Power', topic_id: 'top_p1' },
  // Physics - Electromagnetism
  { id: 'subtop_p2_1', name: 'Electrostatics', topic_id: 'top_p2' },
  { id: 'subtop_p2_2', name: 'Current Electricity', topic_id: 'top_p2' },
  { id: 'subtop_p2_3', name: 'Magnetic Effects', topic_id: 'top_p2' },
  // Physics - Optics
  { id: 'subtop_p3_1', name: 'Reflection & Refraction', topic_id: 'top_p3' },
  { id: 'subtop_p3_2', name: 'Wave Optics', topic_id: 'top_p3' },

  // Chemistry - Organic
  { id: 'subtop_c1_1', name: 'Hydrocarbons', topic_id: 'top_c1' },
  { id: 'subtop_c1_2', name: 'Biomolecules', topic_id: 'top_c1' },
  // Chemistry - Physical
  { id: 'subtop_c2_1', name: 'Thermodynamics', topic_id: 'top_c2' },
  { id: 'subtop_c2_2', name: 'Chemical Kinetics', topic_id: 'top_c2' },
  // Chemistry - Inorganic
  { id: 'subtop_c3_1', name: 'Periodic Table', topic_id: 'top_c3' },
  { id: 'subtop_c3_2', name: 'Coordination Compounds', topic_id: 'top_c3' },

  // Math - Calculus
  { id: 'subtop_m1_1', name: 'Limits & Continuity', topic_id: 'top_m1' },
  { id: 'subtop_m1_2', name: 'Differentiation', topic_id: 'top_m1' },
  { id: 'subtop_m1_3', name: 'Integration', topic_id: 'top_m1' },
  // Math - Algebra
  { id: 'subtop_m2_1', name: 'Quadratic Equations', topic_id: 'top_m2' },
  { id: 'subtop_m2_2', name: 'Matrices & Determinants', topic_id: 'top_m2' },
  // Math - Coordinate Geometry
  { id: 'subtop_m3_1', name: 'Straight Lines', topic_id: 'top_m3' },
  { id: 'subtop_m3_2', name: 'Circles', topic_id: 'top_m3' },
];

const DEFAULT_TESTS: Test[] = [
  {
    id: 'test_physics_1',
    name: 'Physics Mechanics Mini-Mock',
    type: 'mock',
    subject: 'sub_1',
    subject_id: 'sub_1',
    topics: ['top_p1'],
    sub_topics: ['subtop_p1_1', 'subtop_p1_2'],
    correct_marks: 4,
    wrong_marks: -1,
    unattempt_marks: 0,
    difficulty: 'medium',
    total_time: 30,
    total_marks: 20,
    total_questions: 5,
    status: 'live',
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    questions: ['q1', 'q2', 'q3', 'q4', 'q5'],
  },
  {
    id: 'test_chemistry_1',
    name: 'Organic Chemistry Hydrocarbons',
    type: 'practice',
    subject: 'sub_2',
    subject_id: 'sub_2',
    topics: ['top_c1'],
    sub_topics: ['subtop_c1_1'],
    correct_marks: 4,
    wrong_marks: 0,
    unattempt_marks: 0,
    difficulty: 'easy',
    total_time: 15,
    total_marks: 8,
    total_questions: 2,
    status: 'draft',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    questions: ['q6', 'q7'],
  }
];

const DEFAULT_QUESTIONS: Question[] = [
  {
    id: 'q1',
    type: 'single_correct',
    question: 'A ball is thrown vertically upwards with a velocity of 20 m/s. What is the maximum height reached? (g = 10 m/s²)',
    option1: '10m',
    option2: '15m',
    option3: '20m',
    option4: '25m',
    correct_option: 'option3',
    explanation: 'Using the formula v² = u² - 2gh, at max height v = 0. So h = u² / (2g) = 20² / (2 * 10) = 400 / 20 = 20m.',
    difficulty: 'easy',
    topic_id: 'top_p1',
    sub_topic_id: 'subtop_p1_1',
    test_id: 'test_physics_1'
  },
  {
    id: 'q2',
    type: 'single_correct',
    question: "Which of Newton's laws of motion defines inertia?",
    option1: 'First Law',
    option2: 'Second Law',
    option3: 'Third Law',
    option4: 'Law of Gravitation',
    correct_option: 'option1',
    explanation: "Newton's First Law of Motion states that an object will remain at rest or in uniform motion unless acted upon by an external force. This is also called the law of inertia.",
    difficulty: 'easy',
    topic_id: 'top_p1',
    sub_topic_id: 'subtop_p1_2',
    test_id: 'test_physics_1'
  },
  {
    id: 'q3',
    type: 'single_correct',
    question: 'A block of mass 2 kg is pulled along a horizontal frictionless surface by a force of 10 N. What is its acceleration?',
    option1: '2 m/s²',
    option2: '5 m/s²',
    option3: '10 m/s²',
    option4: '20 m/s²',
    correct_option: 'option2',
    explanation: 'F = ma => a = F / m = 10 / 2 = 5 m/s².',
    difficulty: 'easy',
    topic_id: 'top_p1',
    sub_topic_id: 'subtop_p1_2',
    test_id: 'test_physics_1'
  },
  {
    id: 'q4',
    type: 'single_correct',
    question: 'Work done by a static friction force can be:',
    option1: 'Only positive',
    option2: 'Only negative',
    option3: 'Zero',
    option4: 'Positive, negative, or zero',
    correct_option: 'option4',
    explanation: 'Work done by static friction can be positive (e.g. on a block sitting on an accelerating truck bed), negative, or zero depending on the frame of reference and motion.',
    difficulty: 'medium',
    topic_id: 'top_p1',
    sub_topic_id: 'subtop_p1_3',
    test_id: 'test_physics_1'
  },
  {
    id: 'q5',
    type: 'single_correct',
    question: 'If the kinetic energy of a body becomes four times its initial value, then the new momentum will be:',
    option1: 'Twice the initial value',
    option2: 'Four times the initial value',
    option3: 'Three times the initial value',
    option4: 'Unchanged',
    correct_option: 'option1',
    explanation: 'K = p² / (2m), so p = sqrt(2mK). If K becomes 4K, p becomes sqrt(4) = 2 times p.',
    difficulty: 'medium',
    topic_id: 'top_p1',
    sub_topic_id: 'subtop_p1_3',
    test_id: 'test_physics_1'
  },
  {
    id: 'q6',
    type: 'single_correct',
    question: 'What is the main component of Natural Gas?',
    option1: 'Methane',
    option2: 'Ethane',
    option3: 'Propane',
    option4: 'Butane',
    correct_option: 'option1',
    explanation: 'Methane (CH4) makes up about 70-90% of natural gas.',
    difficulty: 'easy',
    topic_id: 'top_c1',
    sub_topic_id: 'subtop_c1_1',
    test_id: 'test_chemistry_1'
  },
  {
    id: 'q7',
    type: 'single_correct',
    question: 'Which of the following hydrocarbons is an alkyne?',
    option1: 'Ethane',
    option2: 'Ethene',
    option3: 'Ethyne',
    option4: 'Propane',
    correct_option: 'option3',
    explanation: 'Ethyne (acetylene) contains a carbon-carbon triple bond, making it an alkyne.',
    difficulty: 'easy',
    topic_id: 'top_c1',
    sub_topic_id: 'subtop_c1_1',
    test_id: 'test_chemistry_1'
  }
];

// Helper to load/save mock DB from localStorage
const getMockTests = (): Test[] => {
  const data = localStorage.getItem('mock_tests');
  if (!data) {
    localStorage.setItem('mock_tests', JSON.stringify(DEFAULT_TESTS));
    return DEFAULT_TESTS;
  }
  return JSON.parse(data);
};

const saveMockTests = (tests: Test[]) => {
  localStorage.setItem('mock_tests', JSON.stringify(tests));
};

const getMockQuestions = (): Question[] => {
  const data = localStorage.getItem('mock_questions');
  if (!data) {
    localStorage.setItem('mock_questions', JSON.stringify(DEFAULT_QUESTIONS));
    return DEFAULT_QUESTIONS;
  }
  return JSON.parse(data);
};

const saveMockQuestions = (questions: Question[]) => {
  localStorage.setItem('mock_questions', JSON.stringify(questions));
};

// Mock Auth
export const mockLogin = (data: LoginRequest): Promise<{ data: LoginResponse }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (data.userId === 'vedant-admin' && data.password === 'vedant123') {
        resolve({
          data: {
            success: true,
            data: {
              token: 'mock-jwt-token-vedant-admin',
              user: {
                id: 'vedant-admin-id',
                userId: 'vedant-admin',
                name: 'Vedant Admin',
                role: 'Administrator',
              },
            },
          },
        });
      } else {
        reject({
          response: {
            status: 400,
            data: { message: 'Invalid credentials. Use vedant-admin / vedant123' },
          },
        });
      }
    }, 400);
  });
};

// Mock Subjects
export const mockGetSubjects = (): Promise<{ data: ApiResponse<Subject[]> }> => {
  return Promise.resolve({
    data: {
      success: true,
      data: MOCK_SUBJECTS,
    },
  });
};

// Mock Topics
export const mockGetTopicsBySubject = (subjectId: string): Promise<{ data: ApiResponse<Topic[]> }> => {
  const topics = MOCK_TOPICS.filter((t) => t.subject_id === subjectId);
  return Promise.resolve({
    data: {
      success: true,
      data: topics,
    },
  });
};

// Mock Subtopics
export const mockGetSubTopicsByMultiTopics = (topicIds: string[]): Promise<{ data: ApiResponse<SubTopic[]> }> => {
  const subtopics = MOCK_SUBTOPICS.filter((st) => topicIds.includes(st.topic_id));
  return Promise.resolve({
    data: {
      success: true,
      data: subtopics,
    },
  });
};

// Mock Tests CRUD
export const mockGetAllTests = (): Promise<{ data: ApiResponse<Test[]> }> => {
  const tests = getMockTests();
  // Ensure subject name is mapped
  const subjectsMap = MOCK_SUBJECTS.reduce<Record<string, string>>((acc, s) => {
    acc[s.id] = s.name;
    return acc;
  }, {});

  const mapped = tests.map(t => ({
    ...t,
    subject: t.subject_id ? (subjectsMap[t.subject_id] || t.subject) : t.subject
  }));

  return Promise.resolve({
    data: {
      success: true,
      data: mapped,
    },
  });
};

export const mockGetTestById = (id: string): Promise<{ data: ApiResponse<Test> }> => {
  const tests = getMockTests();
  let test = tests.find((t) => t.id === id);
  if (!test) {
    // Generate default template if test is missing locally
    test = {
      id: id,
      name: `Practice Test - ${id.substring(id.length - 4).toUpperCase()}`,
      type: 'practice',
      subject: 'sub_1',
      subject_id: 'sub_1',
      topics: ['top_p1'],
      sub_topics: ['subtop_p1_1'],
      correct_marks: 4,
      wrong_marks: -1,
      unattempt_marks: 0,
      difficulty: 'medium',
      total_time: 45,
      total_marks: 40,
      total_questions: 10,
      status: 'draft',
      created_at: new Date().toISOString(),
      questions: [],
    };
    tests.push(test);
    saveMockTests(tests);
  }
  return Promise.resolve({
    data: {
      success: true,
      data: test,
    },
  });
};

export const mockCreateTest = (data: CreateTestPayload): Promise<{ data: ApiResponse<Test> }> => {
  const tests = getMockTests();
  const newTest: Test = {
    ...data,
    id: `test_${Date.now()}`,
    subject_id: data.subject,
    created_at: new Date().toISOString(),
    questions: [],
  };
  tests.unshift(newTest);
  saveMockTests(tests);
  return Promise.resolve({
    data: {
      success: true,
      data: newTest,
    },
  });
};

export const mockUpdateTest = (id: string, data: Partial<Test>): Promise<{ data: ApiResponse<Test> }> => {
  const tests = getMockTests();
  const idx = tests.findIndex((t) => t.id === id);
  if (idx === -1) {
    return Promise.reject({
      response: { status: 404, data: { message: 'Test not found' } },
    });
  }

  const updatedTest = { ...tests[idx], ...data };
  if (data.subject) {
    updatedTest.subject_id = data.subject;
  }
  tests[idx] = updatedTest;
  saveMockTests(tests);
  return Promise.resolve({
    data: {
      success: true,
      data: updatedTest,
    },
  });
};

export const mockDeleteTest = (id: string): Promise<{ data: ApiResponse<null> }> => {
  const tests = getMockTests();
  const filtered = tests.filter((t) => t.id !== id);
  saveMockTests(filtered);

  // Also clean up questions associated with this test
  const questions = getMockQuestions();
  const filteredQs = questions.filter((q) => q.test_id !== id);
  saveMockQuestions(filteredQs);

  return Promise.resolve({
    data: {
      success: true,
      data: null,
    },
  });
};

// Mock Questions
export const mockBulkCreateQuestions = (questions: Question[]): Promise<{ data: ApiResponse<Question[]> }> => {
  const allQs = getMockQuestions();
  const saved: Question[] = [];

  questions.forEach((q) => {
    const newQ = {
      ...q,
      id: q.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    saved.push(newQ);

    // Replace if exists, else append
    const idx = allQs.findIndex((x) => x.id === newQ.id);
    if (idx !== -1) {
      allQs[idx] = newQ;
    } else {
      allQs.push(newQ);
    }
  });

  saveMockQuestions(allQs);

  // Update question IDs list in the corresponding Test
  if (saved.length > 0 && saved[0].test_id) {
    const testId = saved[0].test_id;
    const tests = getMockTests();
    const testIdx = tests.findIndex((t) => t.id === testId);
    if (testIdx !== -1) {
      const qIds = saved.map((q) => q.id as string);
      tests[testIdx].questions = Array.from(new Set([...(tests[testIdx].questions || []), ...qIds]));
      tests[testIdx].total_questions = tests[testIdx].questions.length;
      tests[testIdx].total_marks = tests[testIdx].questions.length * (tests[testIdx].correct_marks || 4);
      saveMockTests(tests);
    }
  }

  return Promise.resolve({
    data: {
      success: true,
      data: saved,
    },
  });
};

export const mockFetchBulkQuestions = (questionIds: string[]): Promise<{ data: ApiResponse<Question[]> }> => {
  const allQs = getMockQuestions();
  let updated = false;

  questionIds.forEach((qId) => {
    const exists = allQs.some((q) => q.id === qId);
    if (!exists) {
      allQs.push({
        id: qId,
        type: 'single_correct',
        question: `Question details (ID: ${qId.substring(0, 6)})`,
        option1: 'Placeholder Option A',
        option2: 'Placeholder Option B',
        option3: 'Placeholder Option C',
        option4: 'Placeholder Option D',
        correct_option: 'option1',
        explanation: 'Detailed explanation for the answer goes here.',
        difficulty: 'medium',
        topic_id: 'top_p1',
        sub_topic_id: 'subtop_p1_1',
      });
      updated = true;
    }
  });

  if (updated) {
    saveMockQuestions(allQs);
  }

  const matched = allQs.filter((q) => q.id && questionIds.includes(q.id));
  return Promise.resolve({
    data: {
      success: true,
      data: matched,
    },
  });
};
