'use client';

import { useEffect, useState } from 'react';

const ClientsCarousel = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Generar array de logos (1.png a 14.png)
  const clientLogos = Array.from({ length: 14 }, (_, i) => `/images/clients/${i + 1}.png`);

  // Duplicar los logos para el efecto de loop infinito
  const duplicatedLogos = [...clientLogos, ...clientLogos];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="py-16 ">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-right mb-2">
          <h2 className="text-3xl font-bold text-deep-black mb-4">
            Clientes que confían en nosotros
          </h2>
          <p className="text-gray-600  mx-auto">
            Empresas de diferentes sectores han transformado su presencia digital con nuestras soluciones
          </p>
        </div>

        <div className="relative overflow-hidden">
          <div
            className={`flex space-x-12 transition-opacity duration-1000 ${
              isVisible ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              animation: 'scroll 30s linear infinite',
              width: 'fit-content'
            }}
          >
            {duplicatedLogos.map((logo, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-32 h-20 flex items-center justify-center group cursor-pointer"
              >
                <img
                  src={logo}
                  alt={`Cliente ${(index % clientLogos.length) + 1}`}
                  className="max-w-full max-h-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300 group-hover:scale-110"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
};

export default ClientsCarousel;