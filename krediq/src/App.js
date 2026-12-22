import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components';
import StepForm from './pages/StepForm';
import Review from './pages/Review';
import Status from './pages/Status';
import AdminList from './pages/AdminList';
import Resume from './pages/Resume';

// Opening the app resumes the last onboarding this browser started, if there is one.
function Home() {
  const id = localStorage.getItem('onboardingId');
  return <Navigate to={id ? `/onboarding/${id}` : '/onboarding/new'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/onboarding/new" element={<StepForm key="new" step={1} />} />
      <Route path="/onboarding/:id" element={<Resume />} />
      <Route path="/onboarding/:id/company" element={<StepForm key="s1" step={1} />} />
      <Route path="/onboarding/:id/contact" element={<StepForm key="s2" step={2} />} />
      <Route path="/onboarding/:id/bank" element={<StepForm key="s3" step={3} />} />
      <Route path="/onboarding/:id/review" element={<Review />} />
      <Route path="/onboarding/:id/status" element={<Status />} />
      <Route path="/admin/onboardings" element={<AdminList />} />
      <Route
        path="*"
        element={
          <Layout title="Page not found">
            <Link to="/">Back to the start</Link>
          </Layout>
        }
      />
    </Routes>
  );
}
