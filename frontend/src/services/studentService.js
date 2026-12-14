import { apiRequest } from './api';

export const studentService = {
  getDashboardSummary: () => apiRequest('/dashboard/summary'),

  getProfile: () => apiRequest('/profile'),
  updateProfile: (payload) =>
    apiRequest('/profile', {
      method: 'PUT',
      body: payload,
    }),

  getDomains: () => apiRequest('/learning/domains'),
  getSubjectsByDomain: (domainId) => apiRequest(`/learning/domains/${domainId}/subjects`),
  getChaptersBySubject: (subjectId) => apiRequest(`/learning/subjects/${subjectId}/chapters`),
  getTopicsByChapter: (chapterId) => apiRequest(`/learning/chapters/${chapterId}/topics`),
  getTopicDetails: (topicId) => apiRequest(`/learning/topics/${topicId}`),
  getResources: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/learning/resources${query ? `?${query}` : ''}`);
  },
  getChapterResources: (chapterId, params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/learning/chapters/${chapterId}/resources${query ? `?${query}` : ''}`);
  },
  searchLearning: (q) => apiRequest(`/learning/search?q=${encodeURIComponent(q)}`),
  toggleTopicBookmark: (topicId) =>
    apiRequest(`/learning/topics/${topicId}/bookmark`, { method: 'POST' }),
  toggleTopicComplete: (topicId) =>
    apiRequest(`/learning/topics/${topicId}/complete`, { method: 'POST' }),

  getCareers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/careers${query ? `?${query}` : ''}`);
  },
  getCareerById: (careerId) => apiRequest(`/careers/${careerId}`),
  getCareerRecommendations: () =>
    apiRequest('/careers/recommendations', { method: 'POST' }),
  getCareerMarketInsights: (careerId, refresh = false) =>
    apiRequest(`/careers/${careerId}/market-insights${refresh ? '?refresh=true' : ''}`),
  getCareerSkillResources: (careerId, skill) =>
    apiRequest(`/careers/${careerId}/skills/resources?skill=${encodeURIComponent(skill)}`),
  selectTargetCareer: (careerId) =>
    apiRequest(`/careers/${careerId}/select`, { method: 'POST' }),

  analyzeSkillGap: (careerId) =>
    apiRequest('/skill-gap/analyze', {
      method: 'POST',
      body: { careerId },
    }),
  getLatestSkillGap: () => apiRequest('/skill-gap/latest'),

  generateRoadmap: (careerId) =>
    apiRequest('/roadmaps/generate', {
      method: 'POST',
      body: { careerId },
    }),
  getCurrentRoadmap: () => apiRequest('/roadmaps/current'),
  getRoadmapById: (roadmapId) => apiRequest(`/roadmaps/${roadmapId}`),
  updateRoadmapTask: (roadmapId, taskId, payload) =>
    apiRequest(`/roadmaps/${roadmapId}/tasks/${taskId}`, {
      method: 'PATCH',
      body: payload,
    }),

  getProgressOverview: () => apiRequest('/progress/overview'),
  getProgressSkills: () => apiRequest('/progress/skills'),
  getProgressHistory: () => apiRequest('/progress/history'),

  sendMentorChat: (payload) =>
    apiRequest('/mentor/chat', {
      method: 'POST',
      body: payload,
    }),
  getMentorConversations: () => apiRequest('/mentor/conversations'),
  getMentorConversation: (id) => apiRequest(`/mentor/conversations/${id}`),

  // Questions & Question Bank
  getQuestions: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/questions${query ? `?${query}` : ''}`);
  },
  toggleQuestionState: (questionId, stateKey) =>
    apiRequest(`/questions/${questionId}/state`, {
      method: 'POST',
      body: { stateKey },
    }),

  // Assessments (MCQ, Coding, Aptitude)
  submitAssessment: (payload) =>
    apiRequest('/assessments/attempts', {
      method: 'POST',
      body: payload,
    }),
  getAssessmentAttempts: () => apiRequest('/assessments/attempts'),

  // AI Interviews & Voice
  startInterview: (payload) =>
    apiRequest('/interviews', {
      method: 'POST',
      body: payload,
    }),
  getInterviews: () => apiRequest('/interviews'),
  getInterviewDetail: (sessionId) => apiRequest(`/interviews/${sessionId}`),
  submitVoiceAnswer: (sessionId, audioBlob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'answer.webm');
    return apiRequest(`/interviews/${sessionId}/voice-answer`, {
      method: 'POST',
      body: formData,
    });
  },
  submitTextAnswer: (sessionId, transcript) =>
    apiRequest(`/interviews/${sessionId}/text-answer`, {
      method: 'POST',
      body: { transcript },
    }),
  finishInterview: (sessionId) =>
    apiRequest(`/interviews/${sessionId}/finish`, {
      method: 'POST',
    }),
  getInterviewReport: (sessionId) => apiRequest(`/interviews/${sessionId}/report`),
  speakText: (text) =>
    apiRequest('/voice/speak', {
      method: 'POST',
      body: { text },
    }),

  submitFeedback: (payload) =>
    apiRequest('/feedback', {
      method: 'POST',
      body: payload,
    }),
  getMyFeedback: () => apiRequest('/feedback/mine'),
};
