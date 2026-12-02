import { useEffect, useState } from 'react';
import { courses } from '../data/courses';
import { CourseCard } from '../components/CourseCard';
import { supabase } from '../lib/supabaseClient';

interface CoursesPageProps {
  onNavigate: (page: string, data?: any) => void;
}

const ACTIVE_COURSE_IDS = [1, 4];

export function CoursesPage({ onNavigate }: CoursesPageProps) {
  const [approvedCourseIds, setApprovedCourseIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPurchases = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const userId = sessionData.session?.user?.id;
        if (!userId) {
          setLoading(false);
          return;
        }

        const { data: purchases } = await supabase
          .from('purchases')
          .select('course_id, status')
          .eq('user_id', userId)
          .eq('status', 'approved');

        if (purchases) {
          setApprovedCourseIds(purchases.map(p => p.course_id));
        }
      } catch {
        // Si no está logueado no muestra badges
      } finally {
        setLoading(false);
      }
    };

    checkPurchases();
  }, []);

  const handleViewCourse = (slug: string, courseId: number) => {
    if (approvedCourseIds.includes(courseId)) {
      onNavigate('watch-course', { courseId: String(courseId) });
    } else {
      onNavigate('course', { slug });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-hidden">

      {/* ═══════════════════════════════════════════════════════════════
          HEADER
      ═══════════════════════════════════════════════════════════════ */}
      <div
        className="text-white py-10 sm:py-14 lg:py-16 px-4"
        style={{
          background: 'linear-gradient(to right, #FF6B6B, #F59E0B)',
          backgroundColor: '#FF6B6B'
        }}
      >
        <div className="max-w-7xl mx-auto">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Catálogo de Cursos
          </h1>
          <p
            className="text-base sm:text-lg lg:text-xl opacity-90"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Descubre todos nuestros cursos de repostería profesional
          </p>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          GRID DE CURSOS
      ═══════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10 lg:py-12">

        {/* Loading */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Cargando cursos...
            </p>
          </div>
        ) : courses.length === 0 ? (
          /* Estado vacío */
          <div className="bg-white rounded-2xl shadow-md p-8 sm:p-12 text-center">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
              Todavía no hay cursos publicados
            </h3>
            <p className="text-gray-500 text-sm sm:text-base">
              Vuelve pronto para ver las novedades
            </p>
          </div>
        ) : (
          /* Grid de cursos */
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {courses.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                onViewCourse={(slug) => handleViewCourse(slug, course.id)}
                comingSoon={!ACTIVE_COURSE_IDS.includes(course.id)}
                isActivated={approvedCourseIds.includes(course.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}