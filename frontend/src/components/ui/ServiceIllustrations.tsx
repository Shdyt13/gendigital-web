import { useId } from 'react';

export type ServiceIllustrationKind = 'web' | 'ai' | 'cloud' | 'automation';

export function ServiceIllustration({ kind }: { kind: ServiceIllustrationKind }) {
  const uid = useId().replace(/:/g, '');

  if (kind === 'web') {
    return (
      <svg
        viewBox="0 0 220 140"
        fill="none"
        aria-hidden="true"
        className="w-full h-full max-w-52 select-none"
      >
        <defs>
          <linearGradient id={`${uid}-blue`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#42B0FF" />
            <stop offset="100%" stopColor="#1E6BFF" />
          </linearGradient>
          <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2B7FFF" />
            <stop offset="100%" stopColor="#0B1844" />
          </linearGradient>
          <linearGradient id={`${uid}-card`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EBF3FF" />
            <stop offset="100%" stopColor="#C7DFFE" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1E6BFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1E6BFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Orbital floor shadow & ring */}
        <ellipse cx="110" cy="112" rx="76" ry="18" fill={`url(#${uid}-glow)`} />
        <ellipse
          cx="110"
          cy="104"
          rx="68"
          ry="16"
          stroke="#42B0FF"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* Laptop base (3D wedge) */}
        <path
          d="M52 96 L96 82 L166 100 L122 117 Z"
          fill="#93B7F6"
        />
        <path
          d="M52 96 L122 117 L122 122 L52 101 Z"
          fill="#4B6CB7"
        />
        <path
          d="M122 117 L166 100 L166 105 L122 122 Z"
          fill="#1E3A8A"
        />
        {/* Keyboard deck */}
        <path d="M68 95 L98 86 L146 98 L116 108 Z" fill="#1E3A8A" fillOpacity="0.4" />
        <path d="M92 104 L104 100 L116 103 L104 107 Z" fill="#DBEAFE" fillOpacity="0.8" />

        {/* Laptop lid */}
        <path
          d="M95 26 L160 40 C163 41 165 44 164 47 L154 96 L88 80 L91 30 C91 27 93 26 95 26 Z"
          fill="#0B1844"
        />
        <path
          d="M98 31 L157 44 L149 91 L92 77 Z"
          fill={`url(#${uid}-screen)`}
        />

        {/* Globe inside screen */}
        <g transform="translate(124 61) skewY(12)">
          <circle cx="0" cy="0" r="17" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.92" />
          <ellipse cx="0" cy="0" rx="8" ry="17" stroke="#FFFFFF" strokeWidth="1.3" strokeOpacity="0.85" />
          <line x1="-17" y1="0" x2="17" y2="0" stroke="#FFFFFF" strokeWidth="1.3" strokeOpacity="0.85" />
          <path d="M-14 -8 Q0 -4 14 -8" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M-14 8 Q0 4 14 8" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.7" />
        </g>

        {/* Left floating </> code card */}
        <g>
          <rect x="28" y="30" width="44" height="32" rx="9" fill={`url(#${uid}-card)`} stroke="#93C5FD" strokeWidth="1" />
          <path
            d="M44 41 L38 46 L44 51 M56 41 L62 46 L56 51 M52 39 L48 53"
            stroke="#1E6BFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Right floating gear badge */}
        <g>
          <rect x="164" y="62" width="32" height="32" rx="9" fill={`url(#${uid}-card)`} stroke="#93C5FD" strokeWidth="1" />
          <circle cx="180" cy="78" r="6.5" stroke="#1E6BFF" strokeWidth="2.5" strokeDasharray="3.2 2.4" />
          <circle cx="180" cy="78" r="2.6" fill="#1E6BFF" />
        </g>
      </svg>
    );
  }

  if (kind === 'ai') {
    return (
      <svg
        viewBox="0 0 220 140"
        fill="none"
        aria-hidden="true"
        className="w-full h-full max-w-52 select-none"
      >
        <defs>
          <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#C9DEFF" />
          </linearGradient>
          <linearGradient id={`${uid}-blue`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#42B0FF" />
            <stop offset="100%" stopColor="#1E6BFF" />
          </linearGradient>
          <linearGradient id={`${uid}-visor`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14296B" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1E6BFF" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1E6BFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pedestal & glow */}
        <ellipse cx="110" cy="114" rx="68" ry="16" fill={`url(#${uid}-glow)`} />
        <ellipse cx="110" cy="110" rx="34" ry="8" fill="#BFDBFE" fillOpacity="0.7" stroke="#60A5FA" strokeOpacity="0.5" />

        {/* Left floating image card */}
        <rect x="26" y="54" width="40" height="44" rx="10" fill="#EBF3FF" stroke="#93C5FD" strokeWidth="1" />
        <circle cx="40" cy="68" r="3.5" fill="#42B0FF" />
        <path d="M32 88 L42 76 L50 84 L55 78 L60 88 Z" fill={`url(#${uid}-blue)`} />

        {/* Right floating CV target viewfinder card */}
        <rect x="154" y="50" width="42" height="46" rx="10" fill={`url(#${uid}-blue)`} fillOpacity="0.88" stroke="#93C5FD" strokeWidth="1" />
        <path
          d="M164 64 V60 H168 M182 60 H186 V64 M186 82 V86 H182 M168 86 H164 V82"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="175" cy="73" r="5" stroke="#FFFFFF" strokeWidth="1.8" />

        {/* Bot lower torso */}
        <path d="M88 80 H132 C131 97 122 104 110 104 C98 104 89 97 88 80 Z" fill={`url(#${uid}-body)`} stroke="#93C5FD" strokeWidth="1" />
        <path d="M96 86 H124" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />

        {/* Antenna */}
        <path d="M110 26 C110 18 122 16 126 20" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
        <circle cx="127" cy="20" r="3.5" fill="#1E6BFF" />

        {/* Bot Head */}
        <rect x="78" y="26" width="64" height="50" rx="22" fill={`url(#${uid}-body)`} stroke="#93C5FD" strokeWidth="1.2" />
        {/* Side ears */}
        <rect x="73" y="42" width="6" height="18" rx="3" fill="#1E6BFF" />
        <rect x="141" y="42" width="6" height="18" rx="3" fill="#1E6BFF" />

        {/* Dark visor */}
        <rect x="86" y="36" width="48" height="28" rx="12" fill={`url(#${uid}-visor)`} />
        {/* Glowing cyan eyes */}
        <circle cx="101" cy="50" r="5" fill="#42B0FF" />
        <circle cx="101" cy="50" r="2.2" fill="#FFFFFF" />
        <circle cx="119" cy="50" r="5" fill="#42B0FF" />
        <circle cx="119" cy="50" r="2.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (kind === 'cloud') {
    return (
      <svg
        viewBox="0 0 220 140"
        fill="none"
        aria-hidden="true"
        className="w-full h-full max-w-52 select-none"
      >
        <defs>
          <linearGradient id={`${uid}-cloud`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#42B0FF" />
            <stop offset="100%" stopColor="#1E6BFF" />
          </linearGradient>
          <linearGradient id={`${uid}-db`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="55%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
          <linearGradient id={`${uid}-shield`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#42B0FF" />
            <stop offset="100%" stopColor="#1449D6" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1E6BFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1E6BFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Glow & orbital ring */}
        <ellipse cx="110" cy="112" rx="76" ry="18" fill={`url(#${uid}-glow)`} />
        <ellipse
          cx="110"
          cy="78"
          rx="74"
          ry="24"
          stroke="#42B0FF"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* 3D Cloud */}
        <path
          d="M78 82 H148 C160 82 169 73 169 62 C169 52 161 44 151 43 C148 27 134 16 117 16 C102 16 89 26 85 40 C72 41 62 50 62 62 C62 73 69 82 78 82 Z"
          fill={`url(#${uid}-cloud)`}
        />
        {/* Sync Up/Down arrows inside cloud */}
        <path
          d="M107 62 V40 M107 40 L101 46 M107 40 L113 46"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M123 40 V62 M123 62 L117 56 M123 62 L129 56"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Database Stack Cylinder (Left) */}
        <g>
          <path d="M44 68 V102 C44 107 55 111 68 111 C81 111 92 107 92 102 V68 Z" fill={`url(#${uid}-db)`} stroke="#93C5FD" strokeWidth="1" />
          <ellipse cx="68" cy="68" rx="24" ry="8" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1" />
          <path d="M44 80 C44 85 55 89 68 89 C81 89 92 85 92 80" stroke="#60A5FA" strokeWidth="1.2" />
          <path d="M44 92 C44 97 55 101 68 101 C81 101 92 97 92 92" stroke="#60A5FA" strokeWidth="1.2" />
          <circle cx="52" cy="76" r="1.8" fill="#1E6BFF" />
          <circle cx="52" cy="88" r="1.8" fill="#1E6BFF" />
          <circle cx="52" cy="100" r="1.8" fill="#1E6BFF" />
        </g>

        {/* Security Shield + Lock (Right) */}
        <g>
          <path
            d="M156 64 L176 71 V87 C176 99 167 109 156 114 C145 109 136 99 136 87 V71 L156 64 Z"
            fill={`url(#${uid}-shield)`}
            stroke="#93C5FD"
            strokeWidth="1.2"
          />
          <rect x="149" y="86" width="14" height="12" rx="3" fill="#FFFFFF" />
          <path d="M152 86 V82 C152 79.5 153.8 78 156 78 C158.2 78 160 79.5 160 82 V86" stroke="#FFFFFF" strokeWidth="2.2" />
          <circle cx="156" cy="92" r="1.6" fill="#1E6BFF" />
        </g>
      </svg>
    );
  }

  // kind === 'automation'
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      aria-hidden="true"
      className="w-full h-full max-w-52 select-none"
    >
      <defs>
        <linearGradient id={`${uid}-gear`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#42B0FF" />
          <stop offset="100%" stopColor="#1E6BFF" />
        </linearGradient>
        <linearGradient id={`${uid}-arm`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#0B1844" />
        </linearGradient>
        <linearGradient id={`${uid}-panel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E6BFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1E6BFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Floor glow */}
      <ellipse cx="110" cy="114" rx="76" ry="17" fill={`url(#${uid}-glow)`} />

      {/* 3D Gear (Left) */}
      <g transform="translate(70 62)">
        <circle cx="0" cy="0" r="28" stroke={`url(#${uid}-gear)`} strokeWidth="11" strokeDasharray="12 10" />
        <circle cx="0" cy="0" r="22" fill={`url(#${uid}-gear)`} />
        <circle cx="0" cy="0" r="10" fill="#EBF3FF" />
        <circle cx="0" cy="0" r="5" fill="#1E6BFF" />
      </g>

      {/* Robotic Arm (Right) */}
      <g>
        {/* Base cylinder */}
        <ellipse cx="164" cy="105" rx="18" ry="6" fill="#93C5FD" />
        <rect x="152" y="92" width="24" height="13" rx="4" fill={`url(#${uid}-arm)`} />
        {/* Lower arm */}
        <path d="M164 94 L174 60" stroke={`url(#${uid}-arm)`} strokeWidth="10" strokeLinecap="round" />
        {/* Elbow joint */}
        <circle cx="174" cy="58" r="8" fill="#42B0FF" stroke="#0B1844" strokeWidth="2" />
        {/* Upper arm */}
        <path d="M174 58 L146 36" stroke={`url(#${uid}-arm)`} strokeWidth="9" strokeLinecap="round" />
        {/* Shoulder / gripper */}
        <circle cx="145" cy="35" r="7" fill="#42B0FF" stroke="#0B1844" strokeWidth="2" />
        <path d="M138 35 L131 44 M142 39 L139 49" stroke="#1E6BFF" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* Foreground Analytics Dashboard Card */}
      <g>
        <rect
          x="84"
          y="64"
          width="66"
          height="46"
          rx="10"
          fill={`url(#${uid}-panel)`}
          stroke="#93C5FD"
          strokeWidth="1.2"
        />
        <rect x="93" y="74" width="24" height="4" rx="2" fill="#93C5FD" />
        <rect x="95" y="94" width="9" height="10" rx="2" fill="#60A5FA" />
        <rect x="110" y="86" width="9" height="18" rx="2" fill="#1E6BFF" />
        <rect x="125" y="79" width="9" height="25" rx="2" fill="#0B1844" />
      </g>
    </svg>
  );
}
