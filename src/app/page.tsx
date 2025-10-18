import Header from "@/components/Header";
import HeroBanner from "@/components/HeroBanner";
import ClientsCarousel from "@/components/ClientsCarousel";
import VideoPresentation from "@/components/VideoPresentation";
import NewsWidget from "@/components/NewsWidget";
import Footer from "@/components/Footer";
import GlobalCursor from "@/components/GlobalCursor";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <GlobalCursor />
      <Header />
      <HeroBanner />
      <ClientsCarousel />
      <VideoPresentation />
      <NewsWidget />

      <main className="max-w-7xl mx-auto px-6 py-16">
        <section className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-electric-blue rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-deep-black mb-3">
              Marketing Digital
            </h3>
            <p className="text-gray-600">
              Anuncios efectivos, campañas de performance y estrategias orientadas a resultados
              que convierten inversión en ventas.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-electric-blue rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-deep-black mb-3">
              Desarrollo Web & Software
            </h3>
            <p className="text-gray-600">
              Sitios web, landing pages, e-commerce, MVPs y soluciones SaaS diseñadas para
              que la tecnología respalde la estrategia comercial.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-electric-blue rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-deep-black mb-3">
              Branding & Audiovisual
            </h3>
            <p className="text-gray-600">
              Construcción de marca, piezas gráficas y contenidos corporativos que fortalecen
              la identidad y conectan con el mercado.
            </p>
          </div>
        </section>

        <section className="bg-deep-black text-white p-12 rounded-2xl text-center">
          <h2 className="text-3xl font-bold mb-4">
            ¿Listo para hacer que tu empresa <span className="text-electric-blue">venda más y mejor</span>?
          </h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Con un equipo ágil de 1 a 5 personas, trabajamos de forma cercana, flexible y
            enfocada en lo que importa: crear valor para tu negocio.
          </p>
          <button className="bg-electric-blue text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 transition-colors">
            Conversemos
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
