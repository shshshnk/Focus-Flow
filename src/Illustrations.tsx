export function Landscape() {
  return (
    <svg
      aria-hidden="true"
      className="hills"
      viewBox="0 0 400 180"
      preserveAspectRatio="none"
    >
      <circle cx="327" cy="60" r="31" fill="#fff6db" />
      <path
        fill="#d7ccfa"
        d="M0 28 50 56 76 48 141 95 166 86 230 109 309 67 322 73 363 45 400 58V180H0Z"
      />
      <path
        fill="#b6a8ee"
        d="M0 60 48 78 70 75 146 112 252 128 354 74 370 77 400 59V180H0Z"
      />
      <path fill="#9180dc" d="M0 78Q80 97 100 116T255 150L400 76V180H0Z" />
      <path fill="#7561c6" d="M0 125Q100 127 166 159Q295 154 400 114V180H0Z" />
      {Array.from({ length: 48 }, (_, i) => {
        const x = i * 8.6,
          h =
            (1 - Math.sin(i * 0.87) * 0.4) *
            (60 - 48 * Math.sin((i / 47) * Math.PI));
        return (
          <path
            key={i}
            transform={
              "translate(" +
              x +
              " " +
              (145 + 36 * Math.sin((i / 47) * Math.PI)) +
              ") scale(" +
              h / 60 +
              ")"
            }
            fill="#574699"
            d="M0 -60 -7 -35 -4 -37 -10 -21 -6 -23 -14 0H14L6 -23 10 -21 4 -37 7 -35Z"
          />
        );
      })}
      <path fill="#574699" d="M0 139Q200 220 400 131V180H0Z" />
    </svg>
  );
}
export function Books() {
  return (
    <svg aria-hidden="true" width="152" height="104" viewBox="0 0 152 104">
      <ellipse cx="77" cy="94" rx="62" ry="6" fill="#9270ef" opacity=".14" />
      <g stroke="#5946a1" strokeWidth="2" strokeLinejoin="round">
        <path fill="#9982ed" d="M128 72H40a11 11 0 0 0 0 22h88l-5-11Z" />
        <path fill="#fffbef" d="M127 76H42a7 7 0 0 0 0 14h85q-4-6 0-14Z" />
        <path fill="#89d9c2" d="M24 54h83a9 9 0 0 1 0 18H24l4-9Z" />
        <path fill="#fffbef" d="M25 57h77a6 6 0 0 1 0 12H25q4-6 0-12Z" />
        <g transform="rotate(-12 41 54)">
          <rect x="38" y="30" width="79" height="23" rx="4" fill="#af9bff" />
          <path d="M48 30v23m6-23v23M67 41h29" />
        </g>
        <path fill="#ffbb69" d="M88 62v18l7-6 6 6V62Z" />
      </g>
      <path
        fill="#9e82fd"
        d="m22 18 3 9 9 3-9 3-3 9-3-9-9-3 9-3zm111 15 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"
      />
    </svg>
  );
}
