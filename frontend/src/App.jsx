import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Team from './components/Team';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useSearchParams,
} from 'react-router-dom';
import Mainpage from './components/Mainpage';
import Gallery from './components/Gallery';
import AlumniNetwork from './components/AlumniNetwork';
import MainBlood from './components/MainBlood';
import Quiz from './components/Quiz';
import LaunchScreen from './components/LaunchScreen';
import WebsitePopup from './components/WebsitePopup';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import OrientationAdminLogin from './quizorientation/AdminLogin';
import DisplayScreen from './quizorientation/DisplayScreen';
import OrientationJoin from './quizorientation/OrientationJoin';
import ActiveQuiz from './quizorientation/ActiveQuiz';
import AdminLogin from './admin/AdminLogin';
import AdminPanel from './admin/AdminPanel';
import AdminPassword from './admin/AdminPassword';
import AdminLoginHistory from './admin/AdminLoginHistory';
import AlumniAdmin from './pages/AlumniAdmin';
import AlumniRegister from './pages/AlumniRegister';
import LinkPage from './pages/LinkPage';

const PublicLayout = () => (
  <>
    <Outlet />
    <WebsitePopup />
  </>
);

const AdminDashboardRoute = () => {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'dashboard';

  if (tab === 'dashboard') return <AdminPanel />;
  if (tab === 'security') return <AdminPassword />;
  if (tab === 'login-history') return <AdminLoginHistory />;
  return <AlumniAdmin />;
};

const LegacyAdminSectionRedirect = () => {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'alumni';
  return <Navigate to={`/admin/dashboard?tab=${encodeURIComponent(tab)}`} replace />;
};

const router = createBrowserRouter([
  {
    path: '/launch',
    element: <LaunchScreen />,
  },
  {
    path: '/links',
    element: <LinkPage />,
  },
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/',
        element: (
          <div>
            <Navbar />
            <Mainpage />
            <Footer />
          </div>
        ),
      },
      {
        path: '/team',
        element: (
          <div className="bg-white min-h-screen">
            <Navbar />
            <Team />
            <Footer />
          </div>
        ),
      },
      {
        path: '/gallery',
        element: (
          <div className="bg-white min-h-screen">
            <Navbar />
            <Gallery />
            <Footer />
          </div>
        ),
      },
      {
        path: '/alumni',
        element: (
          <div className="bg-white min-h-screen">
            <Navbar />
            <AlumniNetwork />
            <Footer />
          </div>
        ),
      },
      {
        path: '/alumni/register',
        element: (
          <div className="bg-white min-h-screen flex flex-col">
            <Navbar />
            <div className="flex-1">
              <AlumniRegister />
            </div>
            <Footer />
          </div>
        ),
      },
      {
        path: '/bloodbank',
        element: (
          <div>
            <Navbar />
            <MainBlood />
          </div>
        ),
      },
      {
        path: '/quiz',
        element: (
          <div className="min-h-screen">
            <Navbar />
            <Quiz />
          </div>
        ),
      },
    ],
  },
  {
    path: '/orientation/admin',
    element: <OrientationAdminLogin />,
  },
  {
    path: '/orientation/display',
    element: <DisplayScreen />,
  },
  {
    path: '/orientation/join',
    element: <OrientationJoin />,
  },
  {
    path: '/orientation/play',
    element: <ActiveQuiz />,
  },
  {
    path: '/admin',
    element: <AdminLogin />,
  },
  {
    path: '/admin/dashboard',
    element: <AdminDashboardRoute />,
  },
  {
    path: '/admin/alumni',
    element: <LegacyAdminSectionRedirect />,
  },
  {
    path: '/admin/panel',
    element: <Navigate to="/admin/dashboard?tab=dashboard" replace />,
  },
  {
    path: '/admin/password',
    element: <Navigate to="/admin/dashboard?tab=security" replace />,
  },
]);

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="relative min-h-screen bg-white text-slate-900">
          <RouterProvider router={router} />
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
