import api from './axios';
import * as mock from './mockDb';
import type {
  LoginRequest,
  LoginResponse,
  ApiResponse,
  Subject,
  Topic,
  SubTopic,
  Test,
  CreateTestPayload,
  Question,
} from '../types';

const USE_MOCK_MODE = false;

// Auth
export const login = (data: LoginRequest) => {
  if (USE_MOCK_MODE) return mock.mockLogin(data);
  return api.post<LoginResponse>('/auth/login', data)
    .catch(() => mock.mockLogin(data));
};

// Subjects
export const getSubjects = () => {
  if (USE_MOCK_MODE) return mock.mockGetSubjects();
  return api.get<ApiResponse<Subject[]>>('/subjects')
    .catch(() => mock.mockGetSubjects());
};

// Topics
export const getTopicsBySubject = (subjectId: string) => {
  if (USE_MOCK_MODE) return mock.mockGetTopicsBySubject(subjectId);
  return api.get<ApiResponse<Topic[]>>(`/topics/subject/${subjectId}`)
    .catch(() => mock.mockGetTopicsBySubject(subjectId));
};

// Sub-topics
export const getSubTopicsByTopic = (topicId: string) => {
  if (USE_MOCK_MODE) {
    const subtopics = mock.MOCK_SUBTOPICS.filter((st) => st.topic_id === topicId);
    return Promise.resolve({ data: { success: true, data: subtopics } });
  }
  return api.get<ApiResponse<SubTopic[]>>(`/sub-topics/topic/${topicId}`)
    .catch(() => {
      const subtopics = mock.MOCK_SUBTOPICS.filter((st) => st.topic_id === topicId);
      return Promise.resolve({ data: { success: true, data: subtopics } });
    });
};

export const getSubTopicsByMultiTopics = (topicIds: string[]) => {
  if (USE_MOCK_MODE) return mock.mockGetSubTopicsByMultiTopics(topicIds);
  return api.post<ApiResponse<SubTopic[]>>('/sub-topics/multi-topics', { topicIds })
    .catch(() => mock.mockGetSubTopicsByMultiTopics(topicIds));
};

// Tests
export const getAllTests = () => {
  if (USE_MOCK_MODE) return mock.mockGetAllTests();
  return api.get<ApiResponse<Test[]>>('/tests')
    .catch(() => mock.mockGetAllTests());
};

export const getTestById = (id: string) => {
  if (USE_MOCK_MODE) return mock.mockGetTestById(id);
  return api.get<ApiResponse<Test>>(`/tests/${id}`)
    .catch(() => mock.mockGetTestById(id));
};

export const createTest = (data: CreateTestPayload) => {
  if (USE_MOCK_MODE) return mock.mockCreateTest(data);
  return api.post<ApiResponse<Test>>('/tests', data)
    .catch(() => mock.mockCreateTest(data));
};

export const updateTest = (id: string, data: Partial<Test>) => {
  if (USE_MOCK_MODE) return mock.mockUpdateTest(id, data);
  return api.put<ApiResponse<Test>>(`/tests/${id}`, data)
    .catch(() => mock.mockUpdateTest(id, data));
};

export const deleteTest = (id: string) => {
  if (USE_MOCK_MODE) return mock.mockDeleteTest(id);
  return api.delete(`/tests/${id}`)
    .catch(() => mock.mockDeleteTest(id));
};

// Questions
export const bulkCreateQuestions = (questions: Question[]) => {
  if (USE_MOCK_MODE) return mock.mockBulkCreateQuestions(questions);
  return api.post<ApiResponse<Question[]>>('/questions/bulk', { questions })
    .catch(() => mock.mockBulkCreateQuestions(questions));
};

export const fetchBulkQuestions = (questionIds: string[]) => {
  if (USE_MOCK_MODE) return mock.mockFetchBulkQuestions(questionIds);
  return api.post<ApiResponse<Question[]>>('/questions/fetchBulk', { question_ids: questionIds })
    .catch(() => mock.mockFetchBulkQuestions(questionIds));
};
