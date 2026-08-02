'use client';

export default function HeroCanvas() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover object-center"
        style={{ objectPosition: 'center 35%' }}
      >
        <source
          src="/videos/Hailuo_Video_A single premium black men_s shirt floating in a dark studio, slowly rotating 360° with realistic cl_540265986886922247.mp4"
          type="video/mp4"
        />
      </video>
    </div>
  );
}
