/**
 * Reusable storybook-style SVG illustrations (butterflies, clouds, kids, stars, hands).
 */
export function butterflySVG(idSuffix = '1', glowColor = '#F8DCE8') {
  return `
    <svg class="svg-butterfly" viewBox="0 0 80 68" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="bfWing${idSuffix}" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#FFF8F0"/>
          <stop offset="55%" stop-color="${glowColor}"/>
          <stop offset="100%" stop-color="#B9A2D8"/>
        </radialGradient>
      </defs>
      <g class="bf-wing-left">
        <path d="M40 34 C28 10, 6 12, 8 30 C10 42, 26 42, 38 36 Z" fill="url(#bfWing${idSuffix})" stroke="#D9B77C" stroke-width="1.2"/>
        <path d="M38 37 C24 41, 14 54, 22 60 C30 64, 38 50, 39 39 Z" fill="url(#bfWing${idSuffix})" opacity="0.9"/>
      </g>
      <g class="bf-wing-right">
        <path d="M40 34 C52 10, 74 12, 72 30 C70 42, 54 42, 42 36 Z" fill="url(#bfWing${idSuffix})" stroke="#D9B77C" stroke-width="1.2"/>
        <path d="M42 37 C56 41, 66 54, 58 60 C50 64, 42 50, 41 39 Z" fill="url(#bfWing${idSuffix})" opacity="0.9"/>
      </g>
      <rect x="38.5" y="22" width="3" height="24" rx="1.5" fill="#6F5B8E"/>
      <path d="M39 23 Q34 14 30 13 M41 23 Q46 14 50 13" stroke="#6F5B8E" stroke-width="1.2" stroke-linecap="round"/>
    </svg>
  `;
}

export function cloudSVG(variant = 1) {
  const opacity = variant === 1 ? '0.78' : '0.58';
  return `
    <svg class="svg-cloud" viewBox="0 0 240 100" fill="none" aria-hidden="true">
      <path d="M42 82 H198 C216 82 228 70 228 56 C228 43 217 32 203 31 C198 15 182 5 163 5 C147 5 133 13 126 25 C119 19 109 16 98 16 C78 16 62 30 60 48 C43 49 30 60 30 72 C30 78 35 82 42 82 Z" fill="#FFFFFF" fill-opacity="${opacity}"/>
    </svg>
  `;
}

export function childCharacterSVG({ role = 'girl', pose = 'happy', uniform = 'kg' } = {}) {
  const isGirl = role === 'girl';
  const outfit =
    uniform === 'kg'
      ? isGirl
        ? '#F4A7C3'
        : '#9AB8E8'
      : isGirl
        ? '#B9A2D8'
        : '#7C93C3';
  const hair = '#3E2F46';
  const skin = '#FAD8C5';
  const blush = '#F59BB3';

  return `
    <svg class="svg-child role-${role} pose-${pose}" viewBox="0 0 110 150" fill="none" aria-hidden="true">
      <ellipse cx="55" cy="142" rx="26" ry="6" fill="#82709E" fill-opacity="0.18"/>
      <!-- Legs -->
      <rect x="41" y="106" width="8" height="28" rx="4" fill="${skin}"/>
      <rect x="61" y="106" width="8" height="28" rx="4" fill="${skin}"/>
      <ellipse cx="44" cy="136" rx="8" ry="4.5" fill="#5D4C73"/>
      <ellipse cx="66" cy="136" rx="8" ry="4.5" fill="#5D4C73"/>
      <!-- Outfit -->
      ${
        isGirl
          ? `<path d="M35 66 L75 66 L84 112 L26 112 Z" rx="8" fill="${outfit}"/>
             <path d="M39 66 L71 66 L68 78 L42 78 Z" fill="#FFF8F0" fill-opacity="0.7"/>`
          : `<rect x="36" y="66" width="38" height="36" rx="10" fill="${outfit}"/>
             <rect x="38" y="96" width="34" height="16" rx="4" fill="#5F6D91"/>`
      }
      <!-- Arms -->
      <path d="M36 72 Q22 84 26 96" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
      <path d="M74 72 Q88 84 84 96" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>
      <!-- Head & Hair -->
      ${
        isGirl
          ? `<circle cx="31" cy="36" r="10" fill="${hair}"/>
             <circle cx="79" cy="36" r="10" fill="${hair}"/>
             <circle cx="33" cy="31" r="3.5" fill="#F8DCE8"/>
             <circle cx="77" cy="31" r="3.5" fill="#F8DCE8"/>`
          : ''
      }
      <circle cx="55" cy="42" r="24" fill="${skin}"/>
      ${
        isGirl
          ? `<path d="M31 40 C31 20, 79 20, 79 40 C72 28, 38 28, 31 40 Z" fill="${hair}"/>`
          : `<path d="M31 40 C30 18, 80 18, 79 40 C73 28, 63 24, 55 26 C46 24, 37 29, 31 40 Z" fill="${hair}"/>`
      }
      <!-- Face -->
      <circle cx="46" cy="44" r="2.6" fill="#3E2F46"/>
      <circle cx="64" cy="44" r="2.6" fill="#3E2F46"/>
      <circle cx="41" cy="49" r="3.5" fill="${blush}" fill-opacity="0.55"/>
      <circle cx="69" cy="49" r="3.5" fill="${blush}" fill-opacity="0.55"/>
      ${
        pose === 'pout'
          ? `<path d="M50 54 Q55 51 60 54" stroke="#3E2F46" stroke-width="2" stroke-linecap="round"/>`
          : `<path d="M48 52 Q55 59 62 52" stroke="#3E2F46" stroke-width="2.2" stroke-linecap="round"/>`
      }
    </svg>
  `;
}

export function trustHandsStarSVG() {
  return `
    <svg class="svg-trust-hands" viewBox="0 0 280 220" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="trustGlow" cx="50%" cy="42%" r="48%">
          <stop offset="0%" stop-color="#FFFDF6" stop-opacity="0.98"/>
          <stop offset="40%" stop-color="#FFD166" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#4EA8DE" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="140" cy="88" r="82" fill="url(#trustGlow)"/>
      <!-- Glowing Star -->
      <g class="trust-star-float">
        <path d="M140 42 L149 69 L177 73 L156 91 L162 118 L140 104 L118 118 L124 91 L103 73 L131 69 Z"
              fill="#FFFDF6" stroke="#F7B801" stroke-width="2.5"/>
        <circle cx="140" cy="84" r="10" fill="#FFD166" fill-opacity="0.65"/>
      </g>
      <!-- Two cupped hands holding the light -->
      <path d="M48 158 C74 142, 98 148, 126 164 C132 168, 138 174, 140 180 C115 186, 80 184, 48 174 Z"
            fill="#FAD8C5" stroke="#D9B77C" stroke-width="1.8"/>
      <path d="M232 158 C206 142, 182 148, 154 164 C148 168, 142 174, 140 180 C165 186, 200 184, 232 174 Z"
            fill="#FAD8C5" stroke="#D9B77C" stroke-width="1.8"/>
    </svg>
  `;
}
