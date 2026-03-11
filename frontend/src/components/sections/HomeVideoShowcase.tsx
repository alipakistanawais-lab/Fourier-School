'use client';

import { useRef, useState } from 'react';

export default function HomeVideoShowcase() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playVideo = async () => {
    if (!videoRef.current) {
      return;
    }

    try {
      await videoRef.current.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleContainerClick = async () => {
    if (!videoRef.current) {
      return;
    }

    if (videoRef.current.paused || videoRef.current.ended) {
      await playVideo();
      return;
    }

    videoRef.current.pause();
    setIsPlaying(false);
  };

  return (
    <div className="relative slide-in-left">
      <div className="card-feature group">
        <div
          className="video-container cursor-pointer"
          onClick={handleContainerClick}
          role="button"
          tabIndex={0}
          aria-label="Play or pause school activities video"
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              void handleContainerClick();
            }
          }}
        >
          <video
            ref={videoRef}
            controls
            playsInline
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            poster="/images/IMG-20250724-WA0017.jpg"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          >
            <source src="/videos/school-activities.mp4" type="video/mp4" />
            <div className="video-poster h-64 md:h-80">
              <div className="text-center">
                <div className="video-play-button mb-4">
                  <svg className="w-8 h-8 text-royal-purple-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <p className="text-gray-600 font-semibold">School Activities Video</p>
                <p className="text-sm text-gray-500 mt-2">Coming Soon - Add your school video</p>
              </div>
            </div>
          </video>
        </div>

        <div
          className={`video-play-overlay transition-opacity duration-200 ${
            isPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
          }`}
        >
          <button
            type="button"
            aria-label="Play school activities video"
            className="video-play-button glow-purple"
            onClick={(event) => {
              event.stopPropagation();
              void playVideo();
            }}
          >
            <svg className="w-8 h-8 text-royal-purple-600 ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
