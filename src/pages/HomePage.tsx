import { useState } from 'react';
import { Testimonials } from '../components/Testimonials';
import { AwardIcon, CheckCircleIcon } from '../components/Icons';
import { courses } from '../data/courses';

interface HomePageProps {
  onNavigate: (page: string, data?: any) => void;
}

// ═══════════════════════════════════════════════════════════════════
// REDES SOCIALES DE LA CHEF (ÚNICO LUGAR PARA CAMBIAR)
// ═══════════════════════════════════════════════════════════════════
const SOCIAL = {
  instagram: 'https://instagram.com/comeback.pasteleria',
  facebook: 'https://www.facebook.com/comeback.pasteleria', // ← Cambiar si la Chef tiene otra URL
  whatsapp: 'https://wa.me/584241055470',
  email: 'mailto:informacion.comeback@gmail.com',
};

const FOCUS_LIGHT = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B6B] focus-visible:ring-offset-2';

// ═══════════════════════════════════════════════════════════════════
// ESTILOS INLINE PARA TODOS LOS BOTONES (Safari iOS fix)
// ═══════════════════════════════════════════════════════════════════

const primaryGradientButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '14px 28px',
  background: 'linear-gradient(135deg, #FF6B6B 0%, #F59E0B 100%)',
  backgroundColor: '#FF6B6B',
  color: '#ffffff',
  fontWeight: 700,
  borderRadius: '9999px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '16px',
  fontFamily: "'Montserrat', sans-serif",
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  transition: 'all 0.3s',
  minHeight: '48px',
  WebkitAppearance: 'none',
  appearance: 'none',
};

const secondaryWhiteButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '14px 28px',
  backgroundColor: '#ffffff',
  color: '#1f2937',
  fontWeight: 600,
  borderRadius: '9999px',
  border: '2px solid #e5e7eb',
  cursor: 'pointer',
  fontSize: '16px',
  fontFamily: "'Montserrat', sans-serif",
  transition: 'all 0.3s',
  minHeight: '48px',
  WebkitAppearance: 'none',
  appearance: 'none',
};

const ctaWhiteButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '12px',
  padding: '18px 36px',
  backgroundColor: '#ffffff',
  color: '#FF6B6B',
  fontWeight: 700,
  borderRadius: '9999px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '17px',
  fontFamily: "'Montserrat', sans-serif",
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
  transition: 'all 0.3s',
  minHeight: '56px',
  WebkitAppearance: 'none',
  appearance: 'none',
};

const linkButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: '8px 12px',
  color: '#FF6B6B',
  fontWeight: 600,
  fontSize: '15px',
  fontFamily: "'Montserrat', sans-serif",
  WebkitAppearance: 'none',
  appearance: 'none',
  minHeight: '40px',
  textAlign: 'left',
};

const courseCardButton: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: 0,
  textAlign: 'left',
  width: '100%',
  fontFamily: "'Montserrat', sans-serif",
  WebkitAppearance: 'none',
  appearance: 'none',
};

const socialCardStyle: React.CSSProperties = {
  display: 'block',
  textDecoration: 'none',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
};

// ═══════════════════════════════════════════════════════════════════

export function HomePage({ onNavigate }: HomePageProps) {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const handleImgError = (key: string) => {
    setImgErrors(prev => ({ ...prev, [key]: true }));
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden">

      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative bg-gradient-to-br from-white via-[#FEF3C7]/30 to-white py-12 sm:py-16 lg:py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

            {/* Left Column - Texto */}
            <div className="order-2 lg:order-1">
              <div className="inline-block mb-4 sm:mb-6">
                <span
                  className="px-4 py-2 bg-gradient-to-r from-[#FF6B6B]/10 to-[#F59E0B]/10 border border-[#FF6B6B]/20 rounded-full text-xs sm:text-sm font-semibold text-[#FF6B6B] uppercase tracking-wide"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Chef Profesional • Educadora
                </span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Karolain Rondón
              </h1>

              <p
                className="text-sm sm:text-base lg:text-lg text-gray-500 uppercase tracking-[0.25em] mb-4 sm:mb-6"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                Chef Pastelera
              </p>

              <div className="mb-6 sm:mb-8">
                <p
                  className="text-xl sm:text-2xl lg:text-3xl text-gray-700 font-light leading-relaxed mb-4"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Convierto tu pasión por la repostería en técnica, confianza y resultados reales
                </p>
                <p
                  className="text-base sm:text-lg text-gray-600 leading-relaxed"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  Empecé horneando en casa con mi mamá y mi hermana, y hoy soy graduada del
                  Instituto Venezolano Gastronómico (2018), con experiencia en hoteles como
                  Pestana Caracas, Altamira Village y Waldorf. He formado a más de 1,000
                  estudiantes con paciencia, bases sólidas y práctica guiada.
                </p>
              </div>

              {/* Key Points */}
              <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#14B8A6]" />
                  </div>
                  <p className="text-sm sm:text-base lg:text-lg text-gray-700" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    <span className="font-semibold">15 años</span> de experiencia (8 profesional)
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#14B8A6]" />
                  </div>
                  <p className="text-sm sm:text-base lg:text-lg text-gray-700" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    <span className="font-semibold">1,200 estudiantes</span> formados
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    <CheckCircleIcon className="w-5 sm:w-6 sm:h-6 w-5 h-5 text-[#14B8A6]" />
                  </div>
                  <p className="text-sm sm:text-base lg:text-lg text-gray-700" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    Especialista en{' '}
                    <span className="font-semibold">repostería saludable</span> y{' '}
                    <span className="font-semibold">chocolatería artesanal</span>
                  </p>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={() => onNavigate('courses')}
                  style={primaryGradientButton}
                  className={FOCUS_LIGHT}
                >
                  <span>Ver Mis Cursos</span>
                  <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
                <button
                  onClick={() => onNavigate('about')}
                  style={secondaryWhiteButton}
                  className={FOCUS_LIGHT}
                >
                  Conoce Mi Historia
                </button>
              </div>
            </div>

            {/* Right Column - IMAGEN CON BADGES FLOTANTES */}
            <div className="order-1 lg:order-2">
              <div className="relative w-56 sm:w-80 md:w-96 lg:w-full max-w-md mx-auto aspect-square">

                <div className="absolute inset-0 z-10">
                  <div className="w-full h-full rounded-full overflow-hidden shadow-2xl ring-4 sm:ring-8 ring-white/50 ring-offset-4 sm:ring-offset-8 ring-offset-[#FEF3C7]/20 bg-gray-100">
                    {!imgErrors['hero'] ? (
                      <img
                        src="/yulia/pagina-principal.jpg"
                        alt="Chef Karolain Rondón"
                        width={448}
                        height={448}
                        fetchPriority="high"
                        decoding="async"
                        className="w-full h-full object-cover"
                        onError={() => handleImgError('hero')}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-7xl sm:text-9xl"
                        style={{ background: 'linear-gradient(135deg, #FF6B6B, #F59E0B)', backgroundColor: '#FF6B6B' }}
                        aria-hidden="true"
                      >
                        👩‍🍳
                      </div>
                    )}
                  </div>
                </div>

                <div className="absolute -top-6 -right-6 w-40 sm:w-56 lg:w-72 h-40 sm:h-56 lg:h-72 bg-gradient-to-br from-[#FF6B6B]/20 to-[#F59E0B]/20 rounded-full blur-3xl -z-10" aria-hidden="true"></div>
                <div className="absolute -bottom-6 -left-6 w-40 sm:w-56 lg:w-72 h-40 sm:h-56 lg:h-72 bg-gradient-to-br from-[#14B8A6]/20 to-[#0D9488]/20 rounded-full blur-3xl -z-10" aria-hidden="true"></div>

                {/* Badge 1: Chef Certificada */}
                <div className="hidden sm:block absolute top-[8%] -right-2 sm:right-2 lg:right-4 bg-white rounded-xl sm:rounded-2xl shadow-xl p-2 sm:p-3 lg:p-4 transform rotate-3 hover:rotate-0 transition-transform animate-float-1 z-20">
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <AwardIcon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-[#F59E0B]" />
                    <div>
                      <p className="text-[10px] sm:text-xs lg:text-sm font-semibold text-gray-900 leading-tight" style={{ fontFamily: "'Montserrat', sans-serif" }}>Chef Certificada</p>
                      <p className="text-[8px] sm:text-[10px] lg:text-xs text-gray-500 uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>IVG 2018</p>
                    </div>
                  </div>
                </div>

                {/* Badge 2: Estudiantes */}
                <div className="hidden sm:block absolute bottom-[10%] -left-2 sm:left-2 lg:left-4 bg-white rounded-xl sm:rounded-2xl shadow-xl p-2 sm:p-3 lg:p-4 transform -rotate-3 hover:rotate-0 transition-transform animate-float-2 z-20">
                  <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-3">
                    <div
                      className="w-6 h-6 sm:w-9 sm:h-9 lg:w-12 lg:h-12 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #F59E0B 100%)', backgroundColor: '#FF6B6B' }}
                    >
                      <svg className="w-3 h-3 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs sm:text-base lg:text-2xl font-bold text-gray-900 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>1,200</p>
                      <p className="text-[8px] sm:text-[10px] lg:text-xs text-gray-500 uppercase tracking-wide" style={{ fontFamily: "'Montserrat', sans-serif" }}>Estudiantes</p>
                    </div>
                  </div>
                </div>

                {/* Badge 3: 15 Años */}
                <div
                  className="hidden sm:block absolute top-[8%] -left-2 sm:left-2 lg:left-4 rounded-xl sm:rounded-2xl shadow-xl px-2 py-1 sm:px-3 sm:py-2 lg:px-5 lg:py-3 transform -rotate-6 hover:rotate-0 transition-transform animate-float-3 z-20"
                  style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #F59E0B 100%)', backgroundColor: '#FF6B6B' }}
                >
                  <div className="text-center text-white">
                    <p className="text-base sm:text-xl lg:text-3xl font-bold leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>15</p>
                    <p className="text-[7px] sm:text-[9px] lg:text-xs uppercase tracking-wider" style={{ fontFamily: "'Montserrat', sans-serif" }}>Años</p>
                  </div>
                </div>

                {/* Badge 4: Sello superior */}
                <div className="hidden sm:block absolute -top-2 sm:-top-3 lg:-top-6 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-xl p-2 sm:p-3 lg:p-4 hover:scale-110 transition-transform animate-float-4 z-20">
                  <AwardIcon className="w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-[#F59E0B]" />
                </div>

                {/* Badge 5: 3 Cursos */}
                <div
                  className="hidden sm:block absolute bottom-[10%] -right-2 sm:right-2 lg:right-4 rounded-xl sm:rounded-2xl shadow-xl px-2 py-1 sm:px-3 sm:py-2 lg:px-5 lg:py-3 transform rotate-6 hover:rotate-0 transition-transform animate-float-5 z-20"
                  style={{ background: 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)', backgroundColor: '#14B8A6' }}
                >
                  <div className="text-white text-center">
                    <p className="text-base sm:text-xl lg:text-3xl font-bold leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>{courses.length}</p>
                    <p className="text-[7px] sm:text-[9px] lg:text-xs uppercase tracking-wider" style={{ fontFamily: "'Montserrat', sans-serif" }}>Cursos</p>
                  </div>
                </div>

                {/* Badge 6: 98% Satisfacción */}
                <div className="hidden sm:block absolute -bottom-2 sm:-bottom-3 lg:-bottom-7 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-xl px-3 py-1.5 sm:px-4 sm:py-2 lg:px-5 lg:py-3 hover:scale-110 transition-transform animate-float-6 z-20">
                  <div className="text-center">
                    <p
                      className="text-sm sm:text-lg lg:text-2xl font-bold leading-none"
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        background: 'linear-gradient(135deg, #FF6B6B 0%, #F59E0B 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        color: '#FF6B6B'
                      }}
                    >
                      98%
                    </p>
                    <p className="text-[7px] sm:text-[9px] lg:text-xs text-gray-600 uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>Satisfacción</p>
                  </div>
                </div>

                {/* Badge 7: 100% Online */}
                <div
                  className="hidden lg:block absolute right-0 top-1/2 translate-x-1/4 -translate-y-1/2 rounded-xl shadow-xl px-4 py-3 transform rotate-90 hover:rotate-0 transition-transform animate-float-7 z-20"
                  style={{ background: 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)', backgroundColor: '#14B8A6' }}
                >
                  <div className="text-white text-center">
                    <p className="text-xs font-bold uppercase tracking-wider whitespace-nowrap" style={{ fontFamily: "'Montserrat', sans-serif" }}>100% Online</p>
                  </div>
                </div>

                {/* Badge 8: 8 Años Pro */}
                <div className="hidden lg:block absolute left-0 top-1/3 -translate-x-1/4 bg-white rounded-2xl shadow-xl px-4 py-3 transform -rotate-12 hover:rotate-0 transition-transform animate-float-8 z-20">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', serif" }}>8</p>
                    <p className="text-xs text-gray-600 uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>Años Pro</p>
                  </div>
                </div>

              </div>

              {/* Móvil: alrededor de una foto pequeña los badges no caben y se
                  pisaban entre sí; aquí se muestran como rejilla limpia */}
              <div className="sm:hidden mt-6 grid grid-cols-2 gap-3">
                {[
                  { value: '1,200', label: 'Estudiantes' },
                  { value: '15', label: 'Años' },
                  { value: String(courses.length), label: 'Cursos' },
                  { value: '98%', label: 'Satisfacción' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-white rounded-2xl shadow-md border border-gray-100 px-3 py-3 text-center"
                  >
                    <p
                      className="text-xl font-bold text-gray-900 leading-none"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      {item.value}
                    </p>
                    <p
                      className="mt-1 text-[10px] text-gray-500 uppercase tracking-wide"
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                    >
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MIS ESPECIALIDADES
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Mis Especialidades
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Cursos diseñados para llevarte de principiante a profesional
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">

            {[
              {
                img: 'panettone-navideno-2026.jpg',
                key: 'spec0',
                title: 'Panadería Dulce Navideña',
                desc: 'Capuchones, panettone artesanal y torta negra express: toda la dulzura de la Navidad, con glaseados, rellenos y decorado profesional.',
                color: '#DC2626',
                emoji: '🎄',
                badge: 'Solo por Navidad'
              },
              {
                img: 'brownies-saludables.jpg',
                key: 'spec1',
                title: 'Pastelería Saludable',
                desc: 'Descubre cómo crear postres irresistibles sin azúcar refinada. Aprende técnicas para hornear con ingredientes naturales y nutritivos.',
                color: '#FF6B6B',
                emoji: '🍰',
                badge: ''
              },
              {
                img: 'cookies-newyork.jpg',
                key: 'spec2',
                title: 'Cookies Estilo New York',
                desc: 'Domina el arte de las cookies perfectas: crocantes por fuera, suaves por dentro. Técnicas profesionales de las mejores pastelerías.',
                color: '#F59E0B',
                emoji: '🍪',
                badge: ''
              },
              {
                img: 'bombones.jpg',
                key: 'spec3',
                title: 'Arte en Bombones',
                desc: 'Conviértete en maestro chocolatero. Aprende temperado perfecto, rellenos premium y presentaciones dignas de chocolatería de lujo.',
                color: '#14B8A6',
                emoji: '🍫',
                badge: ''
              },
            ].map((spec) => (
              <button
                key={spec.key}
                onClick={() => onNavigate('courses')}
                style={courseCardButton}
                className={`group bg-gradient-to-br from-white to-[#FEF3C7]/30 p-6 sm:p-8 rounded-3xl shadow-md hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-gray-100 ${FOCUS_LIGHT}`}
              >
                <div className="relative w-full h-40 rounded-2xl overflow-hidden mb-5 sm:mb-6 bg-gray-100">
                  {!imgErrors[spec.key] ? (
                    <img
                      src={`/yulia/${spec.img}`}
                      alt={spec.title}
                      width={400}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform"
                      onError={() => handleImgError(spec.key)}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-6xl"
                      style={{ background: `linear-gradient(135deg, ${spec.color}33, ${spec.color}11)`, backgroundColor: `${spec.color}22` }}
                      aria-hidden="true"
                    >
                      {spec.emoji}
                    </div>
                  )}

                  {/* Etiqueta de temporada (misma que en las tarjetas de cursos) */}
                  {spec.badge && (
                    <span
                      className="badge-navidad font-navidad"
                      aria-label={`${spec.badge} — oferta de temporada`}
                    >
                      <span className="badge-navidad__star" aria-hidden="true">❄</span>
                      <span className="badge-navidad__text">{spec.badge}</span>
                      <span className="badge-navidad__star" aria-hidden="true" style={{ animationDelay: '0.9s' }}>✦</span>
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-xl sm:text-2xl mb-3 text-gray-900" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {spec.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  {spec.desc}
                </p>
                <div
                  className="flex items-center font-semibold group-hover:gap-2 transition-all"
                  style={{ fontFamily: "'Montserrat', sans-serif", color: spec.color }}
                >
                  <span>Ver curso</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </button>
            ))}

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          REDES SOCIALES
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 px-4 bg-[#F9FAFB]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
              Sígueme en Redes
            </h2>
            <p className="text-base sm:text-lg text-gray-600" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Conecta conmigo y mira resultados reales de mis estudiantes
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">

            {/* Instagram */}
            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noopener noreferrer"
              style={socialCardStyle}
              className={`bg-white rounded-2xl p-4 sm:p-6 shadow-md hover:shadow-xl transition-all border border-gray-100 ${FOCUS_LIGHT}`}
              aria-label="Síguenos en Instagram"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-pink-100 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base" style={{ fontFamily: "'Montserrat', sans-serif" }}>Instagram</h3>
              <p className="text-xs sm:text-sm text-gray-600 truncate">@comeback.pasteleria</p>
            </a>

            {/* Facebook */}
            <a
              href={SOCIAL.facebook}
              target="_blank"
              rel="noopener noreferrer"
              style={socialCardStyle}
              className={`bg-white rounded-2xl p-4 sm:p-6 shadow-md hover:shadow-xl transition-all border border-gray-100 ${FOCUS_LIGHT}`}
              aria-label="Síguenos en Facebook"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base" style={{ fontFamily: "'Montserrat', sans-serif" }}>Facebook</h3>
              <p className="text-xs sm:text-sm text-gray-600 truncate">comeback.pasteleria</p>
            </a>

            {/* WhatsApp */}
            <a
              href={SOCIAL.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              style={socialCardStyle}
              className={`bg-white rounded-2xl p-4 sm:p-6 shadow-md hover:shadow-xl transition-all border border-gray-100 ${FOCUS_LIGHT}`}
              aria-label="Contáctanos por WhatsApp"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base" style={{ fontFamily: "'Montserrat', sans-serif" }}>WhatsApp</h3>
              <p className="text-xs sm:text-sm text-gray-600 truncate">+58 424 105 5470</p>
            </a>

            {/* Email */}
            <a
              href={SOCIAL.email}
              style={socialCardStyle}
              className={`bg-white rounded-2xl p-4 sm:p-6 shadow-md hover:shadow-xl transition-all border border-gray-100 ${FOCUS_LIGHT}`}
              aria-label="Envíanos un correo"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 text-sm sm:text-base" style={{ fontFamily: "'Montserrat', sans-serif" }}>Email</h3>
              <p className="text-xs sm:text-sm text-gray-600 truncate break-all">informacion.comeback@gmail.com</p>
            </a>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          EXPERIENCIAS FILA 1
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-8 sm:mb-10 gap-3 sm:gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                Experiencias Reales en Clase
              </h2>
              <p className="text-base sm:text-lg text-gray-600" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Fotos auténticas de talleres, alumnos y resultados
              </p>
            </div>
            <button
              onClick={() => onNavigate('courses')}
              style={linkButtonStyle}
              className={`hover:underline self-start lg:self-auto ${FOCUS_LIGHT}`}
            >
              Ver cursos →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {['foto1.jpg', 'foto2.jpg', 'foto3.jpg'].map((photo, i) => {
              const errorKey = `exp1-${i}`;
              return (
                <div
                  key={photo}
                  className="group overflow-hidden rounded-2xl shadow-md bg-gray-100 aspect-[4/3]"
                >
                  {!imgErrors[errorKey] ? (
                    <img
                      src={`/yulia/${photo}`}
                      alt="Taller de repostería con Karolain Rondón"
                      width={400}
                      height={300}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      onError={() => handleImgError(errorKey)}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-5xl"
                      style={{ background: 'linear-gradient(135deg, #FEF3C7, #FED7AA)', backgroundColor: '#FEF3C7' }}
                      aria-hidden="true"
                    >
                      🎂
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          EXPERIENCIAS FILA 2
      ═══════════════════════════════════════════════════════════════ */}
      <section className="py-8 sm:py-12 px-4 bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {['foto4.jpg', 'foto5.jpg', 'foto6.jpg'].map((photo, i) => {
              const errorKey = `exp2-${i}`;
              return (
                <div
                  key={photo}
                  className="group overflow-hidden rounded-2xl shadow-md bg-white aspect-[4/3]"
                >
                  {!imgErrors[errorKey] ? (
                    <img
                      src={`/yulia/${photo}`}
                      alt="Momentos reales de los cursos de Karolain Rondón"
                      width={400}
                      height={300}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      onError={() => handleImgError(errorKey)}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-5xl"
                      style={{ background: 'linear-gradient(135deg, #FEF3C7, #FED7AA)', backgroundColor: '#FEF3C7' }}
                      aria-hidden="true"
                    >
                      🧁
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          TESTIMONIOS
      ═══════════════════════════════════════════════════════════════ */}
      <Testimonials />

      {/* ═══════════════════════════════════════════════════════════════
          CTA FINAL
      ═══════════════════════════════════════════════════════════════ */}
      <section
        className="py-12 sm:py-16 lg:py-20 px-4 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #F59E0B 50%, #FF6B6B 100%)', backgroundColor: '#FF6B6B' }}
      >
        <div className="absolute inset-0 opacity-10" aria-hidden="true">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            ¿Lista para Empezar?
          </h2>
          <p
            className="text-base sm:text-lg lg:text-xl xl:text-2xl mb-8 sm:mb-10 opacity-95 leading-relaxed"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Únete a más de 1,200 estudiantes que ya están creando postres increíbles.<br className="hidden sm:block" />
            Acceso de por vida • Sin horarios • A tu ritmo
          </p>
          <button
            onClick={() => onNavigate('courses')}
            style={ctaWhiteButton}
            className={FOCUS_LIGHT}
          >
            <span>Explorar Todos los Cursos</span>
            <svg style={{ width: '24px', height: '24px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
          <div className="mt-6 sm:mt-8 flex flex-wrap justify-center gap-4 sm:gap-8 text-xs sm:text-sm opacity-90">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span style={{ fontFamily: "'Montserrat', sans-serif" }}>Acceso inmediato</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span style={{ fontFamily: "'Montserrat', sans-serif" }}>Videos HD</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span style={{ fontFamily: "'Montserrat', sans-serif" }}>Certificado incluido</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span style={{ fontFamily: "'Montserrat', sans-serif" }}>Recetarios PDF</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}