import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MinimalFooter from './components/MinimalFooter';
import Team from './pages/Team';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useSearchParams,
} from 'react-router-dom';
import Mainpage from './pages/Mainpage';
import Gallery from './pages/Gallery';
import MainBlood from './pages/MainBlood';
import Quiz from './pages/Quiz';
import LaunchScreen from './pages/LaunchScreen';
import { AuthProvider } from './context/AuthContext';
import AdminLogin from './admin/AdminLogin';
import AdminPanel from './admin/AdminPanel';
import AdminPassword from './admin/AdminPassword';
import AdminLoginHistory from './admin/AdminLoginHistory';
import LinkPage from './pages/LinkPage';
import Alumni, { AlumniDetailPage } from './pages/Alumni';
import AlumniRegister from './pages/AlumniRegister';
import AlumniAdmin from './pages/AlumniAdmin';
import WebsitePopup from './components/WebsitePopup';
// Hall of Fame temporarily hidden: keeping Alumni Network only for now
// import HallOfFame from './pages/HallOfFame';
// import HallOfFameStory from './pages/HallOfFameStory';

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
      {
        path: '/alumni',
        element: (
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <div className="flex-1">
              <Alumni />
            </div>
            <MinimalFooter />
          </div>
        ),
      },
      {
        path: '/alumni/register',
        element: (
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <div className="flex-1">
              <AlumniRegister />
            </div>
            <MinimalFooter />
          </div>
        ),
      },
      {
        path: '/alumni/:id',
        element: (
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <div className="flex-1">
              <AlumniDetailPage />
            </div>
            <MinimalFooter />
          </div>
        ),
      },
    ],
  },
  /* Hall of Fame routes temporarily hidden: keeping Alumni Network only for now
  {
    path: '/hall-of-fame',
    element: (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex-1">
          <HallOfFame />
        </div>
        <MinimalFooter />
      </div>
    ),
  },
  {
    path: '/hall-of-fame/:id',
    element: (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex-1">
          <HallOfFameStory />
        </div>
        <MinimalFooter />
      </div>
    ),
  },
  */
  {
    path: '/admin/alumni',
    element: <LegacyAdminSectionRedirect />,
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
      <div className="relative min-h-screen bg-white text-[#182230]">
        <RouterProvider router={router} />
      </div>
    </AuthProvider>
  );
}

export default App;
