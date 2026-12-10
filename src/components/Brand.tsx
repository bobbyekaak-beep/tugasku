import { useId } from 'react';

export function LogoMark({ size = 56 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size * 0.78} viewBox="0 0 72 56" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f8dff" />
          <stop offset="1" stopColor="#1f45d6" />
        </linearGradient>
      </defs>
      <path d="M36 4 70 21 36 38 2 21Z" fill={`url(#${id})`} />
      <path d="M16 31v10c0 6 9 11 20 11s20-5 20-11V31L36 41Z" fill="#2a4fd8" />
      <path d="M36 41 56 31v3L36 44 16 34v-3Z" fill="#1b3bb0" opacity=".55" />
      <path d="M64 24v16" stroke="#2f62e9" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="64" cy="43" r="3.6" fill="#2f62e9" />
    </svg>
  );
}

export function Logo({
  size = 56,
  stacked = true,
}: {
  size?: number;
  stacked?: boolean;
}) {
  return (
    <div className={stacked ? 'logo logo--stacked' : 'logo'}>
      <LogoMark size={size} />
      <span className="logo__word" style={{ fontSize: size * 0.62 }}>
        TugasKu
      </span>
    </div>
  );
}

/** Latar ambient: cahaya biru dan ungu yang bergerak pelan di seluruh latar. */
export function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="blob blob--blue" />
      <span className="blob blob--violet" />
      <span className="blob blob--indigo" />
      <span className="blob blob--sky" />
      <span className="blob blob--orchid" />
      <span className="blob blob--cyan" />
      <span className="ambient__veil" />
    </div>
  );
}

/** Ilustrasi onboarding (karakter orisinal): mahasiswa dengan laptop dan kartu tugas. */
export function OnboardIllustration() {
  return (
    <svg
      className="illus"
      viewBox="0 0 360 250"
      role="img"
      aria-label="Mahasiswa mengerjakan tugas di laptop"
    >
      <defs>
        <linearGradient id="il-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dbe8ff" />
          <stop offset="1" stopColor="#e6dcff" />
        </linearGradient>
        <linearGradient id="il-hood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b93ff" />
          <stop offset="1" stopColor="#3b6cf2" />
        </linearGradient>
      </defs>
      <ellipse cx="170" cy="150" rx="150" ry="92" fill="url(#il-bg)" opacity=".85" />
      {/* kartu kalender / daftar tugas */}
      <g transform="rotate(4 270 70)">
        <rect
          x="222"
          y="22"
          width="102"
          height="92"
          rx="14"
          fill="#fff"
          stroke="#c9d8ff"
          strokeWidth="2"
        />
        <rect x="222" y="22" width="102" height="22" rx="14" fill="#4f86f7" />
        <rect x="222" y="34" width="102" height="10" fill="#4f86f7" />
        <rect x="244" y="12" width="6" height="18" rx="3" fill="#2a4fd8" />
        <rect x="296" y="12" width="6" height="18" rx="3" fill="#2a4fd8" />
        {[56, 74, 92].map((y) => (
          <g key={y}>
            <rect
              x="234"
              y={y}
              width="13"
              height="13"
              rx="4"
              fill="none"
              stroke="#4f86f7"
              strokeWidth="2"
            />
            <path
              d={`m237 ${y + 6.5} 3 3 5-6`}
              stroke="#4f86f7"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="254" y={y + 3} width="54" height="7" rx="3.5" fill="#c9d8ff" />
          </g>
        ))}
      </g>
      {/* tanaman */}
      <g>
        <path d="M322 168c-12-26-8-44 4-60 6 20 8 40-4 60Z" fill="#22b573" />
        <path d="M322 168c14-20 28-28 40-28-6 18-20 28-40 28Z" fill="#35cf8a" />
        <path d="M322 168c-18-8-30-22-34-38 18 2 30 14 34 38Z" fill="#169a62" />
        <path d="M304 168h36l-5 30h-26Z" fill="#cfd9f7" />
        <rect x="300" y="164" width="44" height="8" rx="4" fill="#b8c6f2" />
      </g>
      {/* meja */}
      <rect x="40" y="206" width="270" height="10" rx="5" fill="#c3cff0" />
      {/* tubuh */}
      <path d="M82 206c-4-44 6-76 40-82l36 2c30 8 36 40 30 80Z" fill="url(#il-hood)" />
      <path
        d="M118 124c4 14 14 20 24 20s20-6 24-20c-8-6-16-8-24-8s-16 2-24 8Z"
        fill="#2f5fe0"
      />
      <path d="M142 144v26" stroke="#2a4fd8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="135" cy="170" r="3" fill="#dbe6ff" />
      <circle cx="149" cy="170" r="3" fill="#dbe6ff" />
      {/* kepala */}
      <rect x="132" y="104" width="20" height="22" rx="8" fill="#f2b999" />
      <ellipse cx="142" cy="86" rx="28" ry="30" fill="#f7c8a8" />
      <path
        d="M113 84c-4-28 14-44 34-42 20 2 30 18 26 36-8-8-20-12-32-10-12 2-22 8-28 16Z"
        fill="#3a2f33"
      />
      <path d="M112 90c-6-2-9 4-6 10 2 4 7 4 9 0Z" fill="#f2b999" />
      <circle cx="132" cy="90" r="2.6" fill="#2b2230" />
      <circle cx="154" cy="90" r="2.6" fill="#2b2230" />
      <path
        d="M136 102c4 4 10 4 14 0"
        stroke="#b5593f"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="126" cy="98" rx="5" ry="3" fill="#f4a7a0" opacity=".5" />
      <ellipse cx="160" cy="98" rx="5" ry="3" fill="#f4a7a0" opacity=".5" />
      {/* laptop */}
      <path d="M150 176 232 168 240 206H150Z" fill="#1c2a5e" />
      <path d="M158 180 226 174 232 202H158Z" fill="#26397d" />
      <circle cx="196" cy="188" r="4.2" fill="#fff" />
      <path d="M130 206h124l6 6H124Z" fill="#8fa3dd" />
      {/* lengan */}
      <path
        d="M96 160c-8 20 4 38 40 40l26-6c4-6 0-12-8-12l-22-2c-8-2-14-8-14-18Z"
        fill="#3b6cf2"
      />
      <ellipse cx="160" cy="196" rx="12" ry="8" fill="#f7c8a8" />
      {/* percikan */}
      <circle cx="58" cy="96" r="5" fill="#8ab4ff" />
      <circle cx="84" cy="64" r="3" fill="#b9a6ff" />
      <path d="m44 128 8-3 3 8-8 3Z" fill="#6aa0ff" opacity=".8" />
    </svg>
  );
}
