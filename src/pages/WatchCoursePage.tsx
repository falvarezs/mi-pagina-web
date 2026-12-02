import { useEffect, useState, useCallback } from 'react';
import { courses } from '../data/courses';
import { supabase } from '../lib/supabaseClient';

interface WatchCoursePageProps {
  courseId: string;
  onNavigate: (page: string, data?: any) => void;
}

// ═══════════════════════════════════════════════════════════════════
// ESTILOS INLINE PARA TODOS LOS BOTONES (Safari iOS fix)
// ═══════════════════════════════════════════════════════════════════

const markCompletedButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 16px',
  backgroundColor: '#16a34a',
  color: '#ffffff',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
  minHeight: '48px',
  transition: 'all 0.2s',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
  width: '100%',
};

const markCompletedDoneButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 16px',
  backgroundColor: 'rgba(34, 197, 94, 0.2)',
  color: '#4ade80',
  fontWeight: 600,
  borderRadius: '12px',
  border: '1px solid rgba(34, 197, 94, 0.3)',
  cursor: 'not-allowed',
  fontSize: '14px',
  minHeight: '48px',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
  width: '100%',
};

const navButtonActive: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 16px',
  backgroundColor: '#374151',
  color: '#ffffff',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
  minHeight: '48px',
  transition: 'all 0.2s',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
  width: '100%',
};

const navButtonDisabled: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 16px',
  backgroundColor: '#1f2937',
  color: '#6b7280',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  cursor: 'not-allowed',
  fontSize: '14px',
  minHeight: '48px',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
  width: '100%',
  opacity: 0.5,
};

const nextButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 16px',
  background: 'linear-gradient(135deg, #FF6B6B 0%, #F59E0B 100%)',
  backgroundColor: '#FF6B6B',
  color: '#ffffff',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
  minHeight: '48px',
  transition: 'all 0.2s',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
  width: '100%',
};

const backButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  width: '100%',
  padding: '12px 16px',
  backgroundColor: '#374151',
  color: '#ffffff',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
  minHeight: '48px',
  transition: 'all 0.2s',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
};

const courseNotFoundButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '14px 28px',
  backgroundColor: '#FF6B6B',
  color: '#ffffff',
  fontWeight: 600,
  borderRadius: '12px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '15px',
  minHeight: '48px',
  transition: 'all 0.2s',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
};

// Botón de cada lección en el sidebar
const lessonButtonStyle = (isActive: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  textAlign: 'left',
  padding: '12px',
  borderRadius: '12px',
  gap: '12px',
  border: isActive ? '1px solid rgba(255, 107, 107, 0.3)' : '1px solid transparent',
  cursor: 'pointer',
  background: isActive 
    ? 'linear-gradient(to right, rgba(255, 107, 107, 0.2), rgba(245, 158, 11, 0.2))'
    : 'transparent',
  backgroundColor: isActive ? 'rgba(255, 107, 107, 0.15)' : 'transparent',
  transition: 'all 0.2s',
  minHeight: '56px',
  WebkitAppearance: 'none',
  appearance: 'none',
  fontFamily: "'Montserrat', sans-serif",
});

// ═══════════════════════════════════════════════════════════════════

export function WatchCoursePage({ courseId, onNavigate }: WatchCoursePageProps) {
  const [courseAllowed, setCourseAllowed] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [activeLesson, setActiveLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [savingProgress, setSavingProgress] = useState(false);

  const course = courses.find(c => c.id === Number(courseId));
  const allLessons = course ? course.modules.flatMap(m => m.lessons) : [];
  const safeLessonIndex = Math.min(activeLesson, Math.max(allLessons.length - 1, 0));
  const currentLesson = allLessons[safeLessonIndex];

  const progressPercent = allLessons.length > 0
    ? Math.round((completedLessons.size / allLessons.length) * 100)
    : 0;

  // Al cambiar de curso, volver siempre a la primera lección
  useEffect(() => {
    setActiveLesson(0);
    setCompletedLessons(new Set());
  }, [courseId]);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const uid = sessionData.session?.user?.id;
        if (!uid || !course) {
          setCourseAllowed(false);
          setCheckingAccess(false);
          return;
        }

        setUserId(uid);

        const { data, error } = await supabase
          .from('purchases')
          .select('status')
          .eq('user_id', uid)
          .eq('course_id', Number(course.id))
          .eq('status', 'approved')
          .maybeSingle();

        if (error || !data) {
          setCourseAllowed(false);
        } else {
          setCourseAllowed(true);

          const { data: progress } = await supabase
            .from('lesson_progress')
            .select('lesson_id')
            .eq('user_id', uid)
            .eq('course_id', Number(courseId));

          if (progress) {
            setCompletedLessons(new Set(progress.map(p => p.lesson_id)));
          }
        }
      } catch {
        setCourseAllowed(false);
      } finally {
        setCheckingAccess(false);
      }
    };

    checkAccess();
  }, [course, courseId]);

  const markAsCompleted = useCallback(async (lessonId: string) => {
    if (!userId || completedLessons.has(lessonId)) return;

    setSavingProgress(true);
    try {
      await supabase
        .from('lesson_progress')
        .upsert({
          user_id: userId,
          course_id: Number(courseId),
          lesson_id: lessonId,
          completed: true
        }, {
          onConflict: 'user_id,course_id,lesson_id'
        });

      setCompletedLessons(prev => new Set([...prev, lessonId]));
    } catch (err) {
      console.error('Error guardando progreso:', err);
    } finally {
      setSavingProgress(false);
    }
  }, [userId, courseId, completedLessons]);

  const changeLesson = (index: number) => {
    if (currentLesson) {
      markAsCompleted(currentLesson.id);
    }
    setActiveLesson(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Curso no encontrado ────────────────────────────────────────
  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Curso no encontrado</h2>
          <button
            onClick={() => onNavigate('dashboard')}
            style={courseNotFoundButton}
          >
            Volver a Mis Cursos
          </button>
        </div>
      </div>
    );
  }

  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
        <div className="text-center text-gray-200">
          <div className="w-10 h-10 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Verificando acceso al curso...</p>
        </div>
      </div>
    );
  }

  if (!courseAllowed) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4 py-8">
        <div className="bg-gray-800 rounded-2xl p-6 sm:p-8 text-center max-w-lg w-full">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">Acceso restringido</h2>
          <p className="text-gray-300 mb-6 text-sm sm:text-base">
            Este curso todavía no está activo para tu cuenta. Si ya enviaste el comprobante, espera a que aprobemos tu pago.
          </p>
          <button
            onClick={() => onNavigate('dashboard')}
            style={courseNotFoundButton}
          >
            Volver a Mis Cursos
          </button>
        </div>
      </div>
    );
  }

  const isLessonCompleted = completedLessons.has(currentLesson?.id || '');
  const isPrevDisabled = safeLessonIndex === 0;
  const isNextDisabled = safeLessonIndex === allLessons.length - 1;

  return (
    <div className="min-h-screen bg-gray-900 w-full overflow-x-hidden">

      {/* ═══════════════════════════════════════════════════════════════
          VIDEO PLAYER
      ═══════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-black">
        <div className="max-w-6xl mx-auto">
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              key={currentLesson?.id}
              className="absolute top-0 left-0 w-full h-full"
              src={currentLesson?.videoUrl
                ? `${currentLesson.videoUrl}?autoplay=1&rel=0`
                : `${course.trailerUrl}?autoplay=1&rel=0`
              }
              title={currentLesson?.title || course.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ═══════════════════════════════════════════════════════════════
              COLUMNA PRINCIPAL
          ═══════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-2 space-y-4">

            {/* Info de la lección */}
            <div className="bg-gray-800 rounded-2xl p-5 sm:p-6">
              <p className="text-[#FF6B6B] text-xs sm:text-sm uppercase tracking-wider mb-2 font-semibold break-words">
                {course.title}
              </p>
              <h1 className="text-white text-lg sm:text-2xl font-bold mb-3 break-words" style={{ fontFamily: "'Playfair Display', serif" }}>
                {currentLesson?.title || 'Introducción'}
              </h1>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-gray-400 text-xs sm:text-sm">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {currentLesson?.duration || ''}
                </span>
                <span>Lección {safeLessonIndex + 1} de {allLessons.length}</span>
                {isLessonCompleted && (
                  <span className="flex items-center gap-1 text-green-400">
                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Completada
                  </span>
                )}
                {savingProgress && (
                  <span className="text-yellow-400 text-xs">Guardando...</span>
                )}
              </div>
            </div>

            {/* Botones de acción */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              {/* Marcar como vista */}
              <button
                onClick={() => currentLesson && markAsCompleted(currentLesson.id)}
                disabled={isLessonCompleted}
                style={isLessonCompleted ? markCompletedDoneButton : markCompletedButton}
              >
                <svg style={{ width: '16px', height: '16px', flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>{isLessonCompleted ? 'Ya vista ✓' : 'Marcar como vista'}</span>
              </button>

              {/* Anterior */}
              <button
                onClick={() => changeLesson(Math.max(0, safeLessonIndex - 1))}
                disabled={isPrevDisabled}
                style={isPrevDisabled ? navButtonDisabled : navButtonActive}
              >
                <span>← Anterior</span>
              </button>

              {/* Siguiente */}
              <button
                onClick={() => changeLesson(Math.min(allLessons.length - 1, safeLessonIndex + 1))}
                disabled={isNextDisabled}
                style={isNextDisabled ? navButtonDisabled : nextButtonStyle}
              >
                <span>Siguiente →</span>
              </button>
            </div>

            {/* Barra de progreso */}
            <div className="bg-gray-800 rounded-2xl p-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-white font-semibold text-sm">Tu Progreso</span>
                <span className="text-[#F59E0B] font-bold">{progressPercent}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
                <div
                  className="h-3 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${progressPercent}%`,
                    background: 'linear-gradient(to right, #FF6B6B, #F59E0B)',
                    backgroundColor: '#FF6B6B'
                  }}
                />
              </div>
              <p className="text-gray-400 text-xs">
                {completedLessons.size} de {allLessons.length} lecciones completadas
              </p>

              {progressPercent === 100 && (
                <div className="mt-3 bg-green-500/20 border border-green-500/30 rounded-xl p-3 text-center">
                  <p className="text-green-400 font-bold text-sm sm:text-base">
                    🎉 ¡Felicitaciones! Completaste el curso
                  </p>
                </div>
              )}
            </div>

            {/* Descripción del curso */}
            <div className="bg-gray-800 rounded-2xl p-5 sm:p-6">
              <h3 className="text-white font-bold text-base sm:text-lg mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
                Sobre este curso
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                {course.fullDescription}
              </p>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              LISTA DE LECCIONES (SIDEBAR)
          ═══════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-2xl p-4 lg:sticky lg:top-24">
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="text-white font-bold text-base sm:text-lg" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Contenido
                </h3>
                <span className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded-full">
                  {completedLessons.size}/{allLessons.length}
                </span>
              </div>

              {/* Mini barra de progreso */}
              <div className="w-full bg-gray-700 rounded-full h-1.5 mb-4">
                <div
                  className="h-1.5 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${progressPercent}%`,
                    background: 'linear-gradient(to right, #FF6B6B, #F59E0B)',
                    backgroundColor: '#FF6B6B'
                  }}
                />
              </div>

              <div className="space-y-2 max-h-[60vh] lg:max-h-[55vh] overflow-y-auto pr-1">
                {course.modules.map((module, moduleIndex) => (
                  <div key={module.id}>
                    <div className="px-3 py-2">
                      <p className="text-[#F59E0B] text-xs uppercase tracking-wider font-bold">
                        Módulo {moduleIndex + 1}
                      </p>
                      <p className="text-gray-300 text-sm font-medium break-words">
                        {module.title}
                      </p>
                    </div>

                    {module.lessons.map((lesson) => {
                      const globalIndex = allLessons.findIndex(l => l.id === lesson.id);
                      const isActive = globalIndex === safeLessonIndex;
                      const isCompleted = completedLessons.has(lesson.id);

                      return (
                        <button
                          key={lesson.id}
                          onClick={() => changeLesson(globalIndex)}
                          style={lessonButtonStyle(isActive)}
                        >
                          <div 
                            className="flex items-center justify-center flex-shrink-0 rounded-full transition-all"
                            style={{
                              width: '32px',
                              height: '32px',
                              backgroundColor: isCompleted 
                                ? '#16a34a' 
                                : isActive 
                                  ? '#FF6B6B' 
                                  : '#374151',
                              color: '#ffffff',
                            }}
                          >
                            {isCompleted ? (
                              <svg style={{ width: '16px', height: '16px' }} fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            ) : (
                              <svg style={{ width: '12px', height: '12px', marginLeft: '2px' }} fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z"/>
                              </svg>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p 
                              className="text-sm truncate"
                              style={{
                                color: isActive ? '#ffffff' : '#d1d5db',
                                fontWeight: isActive ? 600 : 400,
                              }}
                            >
                              {lesson.title}
                            </p>
                            <p className="text-xs" style={{ color: '#6b7280' }}>
                              {lesson.duration}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Botón volver */}
              <div className="mt-4 pt-4 border-t border-gray-700">
                <button
                  onClick={() => onNavigate('dashboard')}
                  style={backButtonStyle}
                >
                  <svg style={{ width: '16px', height: '16px', flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                  </svg>
                  <span>Volver a Mis Cursos</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}