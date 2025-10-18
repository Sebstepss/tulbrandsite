'use client';

const VideoPresentation = () => {
  return (
    <section className="py-16">
      <div className="w-full max-w-7xl mx-auto px-6 -mt-20">
        <div className="relative w-full h-[70vh] min-h-[700px] overflow-hidden">
          <iframe
            src="https://player.vimeo.com/video/880309655?autoplay=1&muted=1&loop=1&title=0&byline=0&portrait=0&controls=0"
            width="100%"
            height="100%"
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="absolute inset-0"
          ></iframe>
        </div>
      </div>
    </section>
  );
};

export default VideoPresentation;