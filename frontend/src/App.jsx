import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { StudentLayout } from './components/layout/StudentLayout';
import { LandingPage } from './pages/LandingPage';
import { SignUpPage } from './pages/SignUpPage';
import { SignInPage } from './pages/SignInPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AdminSignInPage } from './pages/AdminSignInPage';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminStudentDetailPage } from './pages/admin/AdminStudentDetailPage';
import { AdminKnowledgeBasePage } from './pages/admin/AdminKnowledgeBasePage';
import { AdminCareersPage } from './pages/admin/AdminCareersPage';
import { AdminIndustryPage } from './pages/admin/AdminIndustryPage';
import { AdminQuestionsPage } from './pages/admin/AdminQuestionsPage';
import { AdminResourcesPage } from './pages/admin/AdminResourcesPage';
import { AdminRoadmapsPage } from './pages/admin/AdminRoadmapsPage';
import { AdminInterviewsPage } from './pages/admin/AdminInterviewsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminCmsOverviewPage } from './pages/admin/AdminCmsOverviewPage';
import { LegalPage } from './pages/LegalPage';
import { OverviewPage } from './pages/student/OverviewPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { LearningHubPage } from './pages/student/LearningHubPage';
import { TopicDetailPage } from './pages/student/TopicDetailPage';
import { CareerExplorerPage } from './pages/student/CareerExplorerPage';
import { SkillGapPage } from './pages/student/SkillGapPage';
import { RoadmapPage } from './pages/student/RoadmapPage';
import { ProgressPage } from './pages/student/ProgressPage';
import { InterviewPrepPage } from './pages/student/InterviewPrepPage';

const PRIVACY_SECTIONS = [
  {
    heading: '1. Information We Collect',
    body: 'PathPilot AI collects account details (such as your name and email address) and educational profile data you voluntarily provide to personalize your Computer Science learning roadmap and interview preparation.',
  },
  {
    heading: '2. Authentication & Security',
    body: 'Session tokens are stored exclusively in secure HTTP-only cookies and passwords are hashed with bcrypt. Private API keys and database credentials remain strictly on our backend servers.',
  },
];

const TERMS_SECTIONS = [
  {
    heading: '1. Educational Use',
    body: 'PathPilot AI provides Computer Science education, career guidance, and interview practice tools for undergraduate students. Account credentials are for individual use.',
  },
  {
    heading: '2. Acceptable Conduct',
    body: 'Users agree not to attempt unauthorized access, automated scraping, or abuse of AI and authentication endpoints.',
  },
];

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/sign-up" element={<SignUpPage />} />
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route
                path="/privacy-policy"
                element={
                  <LegalPage
                    title="Privacy Policy"
                    lastUpdated="December 2026"
                    sections={PRIVACY_SECTIONS}
                  />
                }
              />
              <Route
                path="/terms"
                element={
                  <LegalPage
                    title="Terms and Conditions"
                    lastUpdated="December 2026"
                    sections={TERMS_SECTIONS}
                  />
                }
              />

              {/* Student Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['student']} redirectTo="/sign-in" />}>
                <Route path="/app" element={<StudentLayout />}>
                  <Route index element={<Navigate to="/app/overview" replace />} />
                  <Route path="overview" element={<OverviewPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="learning" element={<LearningHubPage />} />
                  <Route path="learning/domain/:domainId" element={<LearningHubPage />} />
                  <Route path="learning/subject/:subjectId" element={<LearningHubPage />} />
                  <Route path="learning/topic/:topicId" element={<TopicDetailPage />} />
                  <Route path="careers" element={<CareerExplorerPage />} />
                  <Route path="skills" element={<SkillGapPage />} />
                  <Route path="roadmap" element={<RoadmapPage />} />
                  <Route path="interview-prep" element={<InterviewPrepPage />} />
                  <Route path="progress" element={<ProgressPage />} />
                </Route>
              </Route>

              {/* Admin Auth & Protected Routes */}
              <Route path="/admin/sign-in" element={<AdminSignInPage />} />
              <Route
                element={<ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/sign-in" />}
              >
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/overview" replace />} />
                  <Route path="overview" element={<AdminOverviewPage />} />
                  <Route path="students" element={<AdminStudentsPage />} />
                  <Route path="students/:studentId" element={<AdminStudentDetailPage />} />
                  <Route path="knowledge-base" element={<AdminKnowledgeBasePage />} />
                  <Route path="careers" element={<AdminCareersPage />} />
                  <Route path="industry" element={<AdminIndustryPage />} />
                  <Route path="cms" element={<AdminCmsOverviewPage />} />
                  <Route path="questions" element={<AdminQuestionsPage />} />
                  <Route path="resources" element={<AdminResourcesPage />} />
                  <Route path="roadmaps" element={<AdminRoadmapsPage />} />
                  <Route path="interviews" element={<AdminInterviewsPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
