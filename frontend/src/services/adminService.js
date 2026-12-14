import { apiRequest } from './api';

export const adminService = {
  getMe: () => apiRequest('/admin/me'),
  getHealth: () => apiRequest('/admin/health'),
  getActivity: (limit = 20) => apiRequest(`/admin/activity?limit=${limit}`),
  getOverview: () => apiRequest('/admin/overview'),

  getStudents: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/students${query ? `?${query}` : ''}`);
  },
  getStudentDetail: (id) => apiRequest(`/admin/students/${id}`),
  getStudentActivity: (id) => apiRequest(`/admin/students/${id}/activity`),
  getStudentLearningSummary: (id) => apiRequest(`/admin/students/${id}/learning-summary`),
  getStudentInterviewSummary: (id) => apiRequest(`/admin/students/${id}/interview-summary`),
  updateStudentStatus: (id, status, reason = '') =>
    apiRequest(`/admin/students/${id}/status`, {
      method: 'PATCH',
      body: { status, reason },
    }),

  // Knowledge Base
  getKnowledgeBase: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/knowledge-base${query ? `?${query}` : ''}`);
  },
  getDomains: () => apiRequest('/admin/domains'),
  createDomain: (body) => apiRequest('/admin/domains', { method: 'POST', body }),
  updateDomain: (id, body) => apiRequest(`/admin/domains/${id}`, { method: 'PATCH', body }),
  deleteDomain: (id) => apiRequest(`/admin/domains/${id}`, { method: 'DELETE' }),

  getSubjects: (domainId) =>
    apiRequest(`/admin/subjects${domainId ? `?domainId=${domainId}` : ''}`),
  createSubject: (body) => apiRequest('/admin/subjects', { method: 'POST', body }),
  updateSubject: (id, body) => apiRequest(`/admin/subjects/${id}`, { method: 'PATCH', body }),
  deleteSubject: (id) => apiRequest(`/admin/subjects/${id}`, { method: 'DELETE' }),

  getChapters: (subjectId) =>
    apiRequest(`/admin/chapters${subjectId ? `?subjectId=${subjectId}` : ''}`),
  createChapter: (body) => apiRequest('/admin/chapters', { method: 'POST', body }),
  updateChapter: (id, body) => apiRequest(`/admin/chapters/${id}`, { method: 'PATCH', body }),
  deleteChapter: (id) => apiRequest(`/admin/chapters/${id}`, { method: 'DELETE' }),

  getTopics: (chapterId) =>
    apiRequest(`/admin/topics${chapterId ? `?chapterId=${chapterId}` : ''}`),
  createTopic: (body) => apiRequest('/admin/topics', { method: 'POST', body }),
  updateTopic: (id, body) => apiRequest(`/admin/topics/${id}`, { method: 'PATCH', body }),
  deleteTopic: (id) => apiRequest(`/admin/topics/${id}`, { method: 'DELETE' }),

  // Careers & Industry Intelligence
  getCareers: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/careers${query ? `?${query}` : ''}`);
  },
  getCareerById: (id) => apiRequest(`/admin/careers/${id}`),
  createCareer: (body) => apiRequest('/admin/careers', { method: 'POST', body }),
  updateCareer: (id, body) => apiRequest(`/admin/careers/${id}`, { method: 'PATCH', body }),
  updateCareerStatus: (id, status) =>
    apiRequest(`/admin/careers/${id}/status`, { method: 'PATCH', body: { status } }),
  getCareerSkills: (id) => apiRequest(`/admin/careers/${id}/skills`),
  updateCareerSkills: (id, body) =>
    apiRequest(`/admin/careers/${id}/skills`, { method: 'PUT', body }),
  deleteCareer: (id) => apiRequest(`/admin/careers/${id}`, { method: 'DELETE' }),

  getIndustryOverview: () => apiRequest('/admin/industry/overview'),
  getIndustryJobs: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/industry/jobs${query ? `?${query}` : ''}`);
  },
  getIndustryRefreshHistory: () => apiRequest('/admin/industry/refresh-history'),
  getIndustrySnapshots: () => apiRequest('/admin/industry-intelligence'),
  refreshIndustryData: (careerId, location = 'India', query = '') =>
    apiRequest('/admin/industry/refresh', {
      method: 'POST',
      body: { careerId, location, query },
    }),

  // Questions
  getQuestions: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/questions${query ? `?${query}` : ''}`);
  },
  createQuestion: (body) => apiRequest('/admin/questions', { method: 'POST', body }),
  getQuestionById: (id) => apiRequest(`/admin/questions/${id}`),
  updateQuestion: (id, body) => apiRequest(`/admin/questions/${id}`, { method: 'PATCH', body }),
  updateQuestionStatus: (id, status) =>
    apiRequest(`/admin/questions/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteQuestion: (id) => apiRequest(`/admin/questions/${id}`, { method: 'DELETE' }),
  duplicateQuestion: (id) =>
    apiRequest(`/admin/questions/${id}/duplicate`, { method: 'POST' }),
  bulkQuestionAction: (body) =>
    apiRequest('/admin/questions/bulk-action', { method: 'POST', body }),
  generateAiQuestionDraft: (body) =>
    apiRequest('/admin/questions/generate', { method: 'POST', body }),

  // Assessments
  getAssessments: () => apiRequest('/admin/assessments'),
  createAssessment: (body) => apiRequest('/admin/assessments', { method: 'POST', body }),
  updateAssessment: (id, body) => apiRequest(`/admin/assessments/${id}`, { method: 'PATCH', body }),
  updateAssessmentStatus: (id, status) =>
    apiRequest(`/admin/assessments/${id}/status`, { method: 'PATCH', body: { status } }),

  // Resources & Roadmap Templates
  getResources: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/resources${query ? `?${query}` : ''}`);
  },
  createResource: (body) => apiRequest('/admin/resources', { method: 'POST', body }),
  updateResource: (id, body) => apiRequest(`/admin/resources/${id}`, { method: 'PATCH', body }),
  updateResourceStatus: (id, status) =>
    apiRequest(`/admin/resources/${id}/status`, { method: 'PATCH', body: { status } }),
  approveResource: (id) => apiRequest(`/admin/resources/${id}/approve`, { method: 'PATCH' }),
  rejectResource: (id, reason = '') =>
    apiRequest(`/admin/resources/${id}/reject`, { method: 'PATCH', body: { reason } }),
  archiveResource: (id) => apiRequest(`/admin/resources/${id}/archive`, { method: 'PATCH' }),
  restoreResource: (id) => apiRequest(`/admin/resources/${id}/restore`, { method: 'PATCH' }),
  bulkResourceAction: (body) =>
    apiRequest('/admin/resources/bulk-action', { method: 'POST', body }),
  getCmsOverview: () => apiRequest('/admin/cms/overview'),
  globalCmsSearch: (q) => apiRequest(`/admin/cms/search?q=${encodeURIComponent(q)}`),
  getResourcesCoverage: () => apiRequest('/admin/resources/coverage'),
  getResourcesApiUsage: () => apiRequest('/admin/resources/api-usage'),
  discoverYouTubeForChapter: (body) =>
    apiRequest('/admin/resources/youtube/discover', { method: 'POST', body }),
  refreshYouTubeResources: (body = {}) =>
    apiRequest('/admin/resources/refresh', { method: 'POST', body }),
  deleteResource: (id) => apiRequest(`/admin/resources/${id}`, { method: 'DELETE' }),

  getRoadmaps: () => apiRequest('/admin/roadmaps'),
  getRoadmapById: (id) => apiRequest(`/admin/roadmaps/${id}`),
  createRoadmap: (body) => apiRequest('/admin/roadmaps', { method: 'POST', body }),
  updateRoadmap: (id, body) => apiRequest(`/admin/roadmaps/${id}`, { method: 'PATCH', body }),
  updateRoadmapStatus: (id, status) =>
    apiRequest(`/admin/roadmaps/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteRoadmap: (id) => apiRequest(`/admin/roadmaps/${id}`, { method: 'DELETE' }),

  getRoadmapTemplates: () => apiRequest('/admin/roadmaps'),
  createRoadmapTemplate: (body) => apiRequest('/admin/roadmaps', { method: 'POST', body }),
  updateRoadmapTemplate: (id, body) => apiRequest(`/admin/roadmaps/${id}`, { method: 'PATCH', body }),
  deleteRoadmapTemplate: (id) => apiRequest(`/admin/roadmaps/${id}`, { method: 'DELETE' }),

  // Interview Templates & History
  getInterviewTemplates: () => apiRequest('/admin/interview-templates'),
  createInterviewTemplate: (body) =>
    apiRequest('/admin/interview-templates', { method: 'POST', body }),
  updateInterviewTemplate: (id, body) =>
    apiRequest(`/admin/interview-templates/${id}`, { method: 'PATCH', body }),
  updateInterviewTemplateStatus: (id, status) =>
    apiRequest(`/admin/interview-templates/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteInterviewTemplate: (id) =>
    apiRequest(`/admin/interview-templates/${id}`, { method: 'DELETE' }),

  getAdminInterviews: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/interviews${query ? `?${query}` : ''}`);
  },
  getAdminInterviewReport: (id) => apiRequest(`/admin/interviews/${id}/report`),

  // Analytics & Feedback
  getAnalytics: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/analytics${query ? `?${query}` : ''}`);
  },
  getFeedback: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    );
    const query = new URLSearchParams(clean).toString();
    return apiRequest(`/admin/feedback${query ? `?${query}` : ''}`);
  },
  updateFeedback: (id, body) =>
    apiRequest(`/admin/feedback/${id}`, { method: 'PATCH', body }),
};
