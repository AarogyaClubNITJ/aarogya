import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MinimalFooter from './components/MinimalFooter';
import HealthLoader from './components/HealthLoader';
import NoInternet from './components/NoInternet';
import Team from './pages/Team';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
  useSearchParams,
} from 'react-router-dom';
import Mainpage from './pages/Mainpage';
import Gallery from './pages/Gallery';
import HalfMarathon from './pages/HalfMarathon';
import MainBlood from './pages/MainBlood';
import Quiz from './pages/Quiz';
import LaunchScreen from './pages/LaunchScreen';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import SmoothScroll from './components/SmoothScroll';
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

// Reset scroll position to the top on route changes, or smoothly scroll to hash anchors
const ScrollManager = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          if (window.__lenis) {
            window.__lenis.scrollTo(el, { duration: 0.9 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
      return () => cancelAnimationFrame(timer);
    }

    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    return undefined;
  }, [pathname, hash]);

  return null;
};

const PublicLayout = () => (
  <>
    <ScrollManager />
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
    path: '/half-marathon',
    element: <HalfMarathon />,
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
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let minTimer;
    let maxTimer;
    let ready = document.readyState === 'complete';
    let minElapsed = false;

    const finishIfReady = () => {
      if (ready && minElapsed) {
        setIsLoading(false);
      }
    };

    const onWindowLoad = () => {
      ready = true;
      finishIfReady();
    };

    minTimer = setTimeout(() => {
      minElapsed = true;
      finishIfReady();
    }, 900);

    // Safety cap so slow external images/fonts never trap the user on the loader
    maxTimer = setTimeout(() => {
      setIsLoading(false);
    }, 2600);

    if (!ready) {
      window.addEventListener('load', onWindowLoad, { once: true });
    }

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
      window.removeEventListener('load', onWindowLoad);
    };
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <SmoothScroll />
        <div className="relative min-h-screen bg-white text-[#182230]">
          <RouterProvider router={router} />
          <AnimatePresence>
            {isLoading && <HealthLoader key="health-loader" />}
            {isOffline && (
              <NoInternet
                key="no-internet"
                onRetry={() => {
                  if (navigator.onLine) {
                    setIsOffline(false);
                  } else {
                    window.location.reload();
                  }
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
