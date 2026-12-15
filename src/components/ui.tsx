import type { ReactNode } from 'react'

export function Eyebrow({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p data-reveal className="label mb-6 text-mute">
      <span className="text-laser">{index}</span> / {children}
    </p>
  )
}

export function Logo() {
  return (
    <svg viewBox="0 0 190 36" className="h-8 w-auto" role="img" aria-label="KyberComm">
      <defs>
        <linearGradient id="logo-line" x1="0" x2="1">
          <stop offset="0" stopColor="#3cff6b" stopOpacity="0" />
          <stop offset="0.08" stopColor="#3cff6b" />
          <stop offset="0.55" stopColor="#3cff6b" />
          <stop offset="1" stopColor="#3cff6b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 25h8c2 0 2 4 4 4s2.500-12 4.500-12 2.500 17 5 17S25 2 27 2s3 32 5.500 32 3-17 5-17 2.500 12 4.500 12 2-4 4-4h144" transform="translate(0 -1)" fill="none" stroke="url(#logo-line)" strokeWidth="1.800" strokeLinejoin="round" />
      <text x="49" y="18.500" fill="#e8ecf2" fontFamily="Geist Variable, sans-serif" fontSize="14.500" fontWeight="650" letterSpacing="3">KYBERCOMM</text>
    </svg>
  )
}
