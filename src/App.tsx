import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AboutPage, FAQPage, ContactPage } from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';
import { WatchCoursePage } from './pages/WatchCoursePage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { supabase } from './lib/supabaseClient';

type Page =
  | 'home' | 'courses' | 'course' | 'checkout'
  | 'login' | 'dashboard' | 'about' | 'faq'
  | 'contact' | 'terms' | 'privacy' | 'cookies'
  | 'watch-course' | 'admin' | 'reset-password';

interface PageData {
  slug?: string;
  courseId?: string;
}

const ADMIN_EMAIL = 'informacion.comeback@gmail.com';

// ═══════════════════════════════════════════════════════════════════
// DETECTAR SI ES RECUPERACIÓN ANTES DE QUE REACT RENDERICE
// ═══════════════════════════════════════════════════════════════════
const isRecoveryURL = (): boolean => {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash;
  return hash.includes('type=recovery') && hash.includes('access_token');
};

export function App() {
  // Si la URL es de recuperación, empezamos directo en reset-password
  const [currentPage, setCurrentPage] = useState<Page>(
    isRecoveryURL() ? 'reset-password' : 'home'
  );
  const [pageData, setPageData]       = useState<PageData>({});
  const [isLoggedIn, setIsLoggedIn]   = useState(false);
  const [userEmail, setUserEmail]     = useState('');
  const [authLoading, setAuthLoading] = useState(true);

  // Bandera de recuperación (se mantiene durante todo el flujo)
  const [isPasswordRecovery] = useState(isRecoveryURL());

  const isAdmin = userEmail === ADMIN_EMAIL;

  useEffect(() => {
    // Si estamos en flujo de recuperación, NO cargar sesión normal
    // Dejamos que ResetPasswordPage maneje todo
    if (isPasswordRecovery) {
      console.log('🔑 Flujo de recuperación detectado, App.tsx no interfiere');
      setAuthLoading(false);
      return;
    }

    // ── Confirmación de correo: Supabase regresa con #access_token&type=signup
    const confirmEmailFromUrl = async (): Promise<boolean> => {
      const hash = window.location.hash;
      if (!hash || !hash.includes('type=signup') || !hash.includes('access_token')) {
        return false;
      }

      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (!accessToken || !refreshToken) return false;

      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      // Limpiar el token de la barra de direcciones
      window.history.replaceState(
        { __chef: true, page: 'dashboard', data: {} },
        '',
        window.location.pathname
      );

      if (error || !data.session) {
        console.warn('No se pudo confirmar el correo automáticamente:', error?.message);
        return false;
      }

      setIsLoggedIn(true);
      setUserEmail(data.session.user.email ?? '');
      setCurrentPage('dashboard');
      return true;
    };

    // ── Cargar sesión existente (solo si NO es recovery) ──────────
    const loadSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          setIsLoggedIn(true);
          setUserEmail(data.session.user.email ?? '');
        }
      } catch (err) {
        console.error('Error cargando sesión:', err);
      } finally {
        setAuthLoading(false);
      }
    };

    confirmEmailFromUrl().then(confirmed => {
      if (confirmed) {
        setAuthLoading(false);
        return;
      }
      loadSession();
    });

    // ── Escuchar cambios futuros de sesión ──────────────────────
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);

        // IGNORAR completamente eventos durante recuperación
        if (isPasswordRecovery) {
          console.log('⏭️ Ignorando evento durante recuperación');
          return;
        }

        if (event === 'SIGNED_IN' && session?.user) {
          setIsLoggedIn(true);
          setUserEmail(session.user.email ?? '');

          // Guardar perfil si no existe
          try {
            const { data: existingProfile } = await supabase
              .from('profiles')
              .select('id')
              .eq('id', session.user.id)
              .maybeSingle();

            if (!existingProfile) {
              await supabase.from('profiles').upsert({
                id: session.user.id,
                full_name:
                  session.user.user_metadata?.full_name ??
                  session.user.user_metadata?.name ??
                  session.user.email?.split('@')[0] ??
                  'Usuario',
                email: session.user.email ?? '',
                created_at: new Date().toISOString(),
              });
            }
          } catch (err) {
            console.warn('Error guardando perfil:', err);
          }

        } else if (event === 'SIGNED_OUT') {
          setIsLoggedIn(false);
          setUserEmail('');

        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          setIsLoggedIn(true);
          setUserEmail(session.user.email ?? '');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Botón atrás / adelante del navegador ─────────────────────────
  // Cada página del sitio queda como una entrada del historial, así el
  // botón atrás vuelve a la página anterior del sitio y no fuera de él.
  useEffect(() => {
    window.history.replaceState({ __chef: true, page: currentPage, data: pageData }, '');

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { __chef?: boolean; page?: Page; data?: PageData } | null;
      if (state?.__chef && state.page) {
        setCurrentPage(state.page);
        setPageData(state.data ?? {});
      } else {
        setCurrentPage('home');
        setPageData({});
      }
      window.scrollTo({ top: 0 });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Navegación ────────────────────────────────────────────────────
  const navigate = (page: string, data?: any) => {
    const nextPage = page as Page;
    const nextData = data ?? {};
    const current = window.history.state as
      | { __chef?: boolean; page?: Page; data?: PageData }
      | null;

    const isSamePage =
      current?.__chef === true &&
      current.page === nextPage &&
      JSON.stringify(current.data ?? {}) === JSON.stringify(nextData);

    if (!isSamePage) {
      window.history.pushState({ __chef: true, page: nextPage, data: nextData }, '');
    }

    setCurrentPage(nextPage);
    setPageData(nextData);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (email: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setUserEmail('');
    navigate('home');
  };

  // ── Pantalla de carga inicial (solo si NO es recovery) ──────────
  if (authLoading && !isPasswordRecovery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FEF3C7]/30 to-white px-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-[#FF6B6B] to-[#F59E0B] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span
              className="text-white text-2xl font-bold"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              K
            </span>
          </div>
          <div className="w-8 h-8 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-500 text-sm" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            Cargando Academia...
          </p>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // FLUJO DE RECUPERACIÓN: solo mostrar ResetPasswordPage
  // ═══════════════════════════════════════════════════════════════════
  if (currentPage === 'reset-password' || isPasswordRecovery) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden">
        <ResetPasswordPage onNavigate={navigate} />
      </div>
    );
  }

  // ── Renderizar página normal ────────────────────────────────────
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigate} />;

      case 'courses':
        return <CoursesPage onNavigate={navigate} />;

      case 'course':
        return <CourseDetailPage slug={pageData.slug || ''} onNavigate={navigate} />;

      case 'checkout':
        return <CheckoutPage courseId={pageData.courseId || ''} onNavigate={navigate} />;

      case 'login':
        return <LoginPage onLogin={handleLogin} onNavigate={navigate} />;

      case 'dashboard':
        return isLoggedIn
          ? <DashboardPage userEmail={userEmail} onNavigate={navigate} onLogout={handleLogout} />
          : <LoginPage onLogin={handleLogin} onNavigate={navigate} />;

      case 'about':
        return <AboutPage onNavigate={navigate} />;

      case 'faq':
        return <FAQPage onNavigate={navigate} />;

      case 'contact':
        return <ContactPage />;

      case 'admin':
        return isAdmin
          ? <AdminPage onNavigate={navigate} />
          : <LoginPage onLogin={handleLogin} onNavigate={navigate} />;

      case 'watch-course':
        return isLoggedIn
          ? <WatchCoursePage courseId={pageData.courseId || ''} onNavigate={navigate} />
          : <LoginPage onLogin={handleLogin} onNavigate={navigate} />;

      case 'terms':
        return <LegalPage title="Términos y Condiciones" onNavigate={navigate} />;

      case 'privacy':
        return <LegalPage title="Política de Privacidad" onNavigate={navigate} />;

      case 'cookies':
        return <LegalPage title="Política de Cookies" onNavigate={navigate} />;

      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden">
      <Navbar
        onNavigate={navigate}
        currentPage={currentPage}
        isLoggedIn={isLoggedIn}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />
      <main className="flex-1 pt-16 sm:pt-20 w-full overflow-x-hidden">
        {renderPage()}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

// ── Página Legal genérica ─────────────────────────────────────────────
function LegalPage({
  title,
  onNavigate,
}: {
  title: string;
  onNavigate: (page: Page) => void;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gray-900 text-white py-8 sm:py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">{title}</h1>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 prose prose-sm sm:prose-base lg:prose-lg max-w-none">
          <p className="text-gray-600 mb-4 text-sm sm:text-base">
            Última actualización: {new Date().toLocaleDateString('es-ES')}
          </p>
          <h2>1. Introducción</h2>
          <p>
            Bienvenido a Chef Karolain Rondón Academia Online. Al acceder y
            utilizar nuestros servicios, aceptas cumplir con estos términos y
            condiciones.
          </p>
          <h2>2. Uso de la Plataforma</h2>
          <p>
            El acceso a los cursos es personal e intransferible. No está
            permitido compartir credenciales ni contenido de los cursos con
            terceros.
          </p>
          <h2>3. Pagos y Reembolsos</h2>
          <p>
            Los pagos se coordinan directamente con la Chef. Una vez confirmado
            el acceso, no se realizan reembolsos excepto en casos excepcionales
            sujetos a evaluación.
          </p>
          <h2>4. Propiedad Intelectual</h2>
          <p>
            Todo el contenido (videos, recetas, materiales) es propiedad de
            Chef Karolain Rondón y está protegido por derechos de autor. Queda
            prohibida su reproducción sin autorización.
          </p>
          <h2>5. Contacto</h2>
          <p>
            Para cualquier consulta relacionada con estos términos, puedes
            contactarnos a través de nuestra{' '}
            <button
              onClick={() => onNavigate('contact')}
              className="text-[#FF6B6B] hover:underline cursor-pointer"
            >
              página de contacto
            </button>
            .
          </p>
        </div>
      </div>
    </div>
  );
}