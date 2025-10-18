'use client';

import { useState, useEffect } from 'react';

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  const slides = [
    '/images/slide1.svg',
    '/images/slide2.svg',
    '/images/slide3.svg'
  ];

  const services = [
    'Marketing Digital',
    'Desarrollo Web & Software',
    'Branding & Audiovisual'
  ];


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [slides.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % services.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [services.length]);

  return (
    <section className="relative h-screen bg-black text-white overflow-hidden">
      <div className="h-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center h-full">
            <div className="space-y-2">
              <h1 className="text-4xl lg:text-6xl font-bold leading-[0.89]">
                <span className="block mb-4">Agencia Global, aliado estratégico para:</span>
                <div className="text-4xl lg:text-6xl font-extrabold min-h-[10px] flex items-center leading-[0.89]">
                  <span
                    key={currentTextIndex}
                    className="h-46 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent"
                  >
                    {services[currentTextIndex]}
                  </span>
                </div>
              </h1>

              <p className="text-lg lg:text-xl text-gray-300 max-w-2xl leading-relaxed mt-8">
                Estamos aquí para escuchar tus necesidades y
                transformarlas en soluciones efectivas,
                combinando tecnología innovadora con un
                enfoque profundamente humano.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button className="bg-electric-blue text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 transition-colors">
                  Reserva una llamada
                </button>
                <button className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-black transition-colors">
                  Ver proyectos
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="relative w-full max-w-lg mx-auto" style={{ aspectRatio: '4/5' }}>
                <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl">
                  {slides.map((slide, index) => (
                    <div
                      key={index}
                      className={`absolute inset-0 transition-opacity duration-1000 ${
                        index === currentSlide ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <img
                        src={slide}
                        alt={`Slide ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentSlide ? 'bg-white' : 'bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
};

export default HeroBanner;