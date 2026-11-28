/** Monogram: ink tile, white Fraunces N, signal-yellow square. */
export const N_PATH = "M16.03 35.92Q16.03 36.4 15.69 36.69Q15.35 36.98 14.64 37H8.41Q7.69 36.98 7.35 36.69Q7 36.4 7 35.92Q7 35.09 7.98 34.69L8.64 34.45Q9.53 34.09 9.87 33.62Q10.22 33.16 10.22 32.14V16.52Q10.22 15.84 10.08 15.46Q9.93 15.07 9.41 14.4L7.85 12.37Q7.48 11.87 7.35 11.59Q7.21 11.31 7.21 11Q7.21 10.52 7.54 10.26Q7.87 10 8.41 10H13.9Q14.56 10 14.99 10.23Q15.43 10.46 15.87 11.08L29.58 29.84L28.56 32.64V14.86Q28.56 13.88 28.25 13.4Q27.94 12.93 27 12.55L26.34 12.31Q25.36 11.87 25.36 11.08Q25.36 10.58 25.71 10.29Q26.05 10 26.75 10H32.98Q33.69 10 34.04 10.29Q34.39 10.58 34.39 11.08Q34.39 11.89 33.4 12.31L32.75 12.55Q31.86 12.89 31.51 13.37Q31.16 13.84 31.16 14.86V30.73Q31.16 31.43 31.28 31.94Q31.4 32.45 31.7 32.87L32.9 34.49Q33.34 35.05 33.43 35.34Q33.52 35.63 33.52 35.94Q33.52 36.42 33.19 36.71Q32.86 37 32.28 37H25.94Q24.86 37 24.86 36.13Q24.86 35.8 24.72 35.5Q24.59 35.19 23.99 34.38L10.55 15.96L12.82 14.49V32.16Q12.82 33.1 13.14 33.58Q13.46 34.05 14.39 34.45L15.04 34.69Q16.03 35.11 16.03 35.92Z";

export function Mark({ size = 44 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width={size} height={size}>
      <rect width="48" height="48" rx="9" fill="#141415" />
      <path d={N_PATH} fill="#fff" />
      <rect x="35" y="30" width="7" height="7" fill="#F5C518" />
    </svg>
  );
}

export function Logo({ href, size = 44 }: { href: string; size?: number }) {
  return (
    <a href={href} className="logo" aria-label="Negoshi home">
      <Mark size={size} />
      <span>
        <span className="word">Negoshi</span>
        <span className="dot" />
      </span>
    </a>
  );
}

export function IslandShape({ island, className }: { island: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    aruba: <path d="M20 72 C14 58 30 40 50 32 C66 26 82 22 90 30 C94 38 80 50 64 58 C50 66 36 78 26 78 Z" fill="#fff" />,
    curacao: <path d="M8 62 C10 46 26 40 42 36 C58 32 72 24 86 16 C94 14 98 22 92 30 C80 42 70 46 60 54 C52 62 44 70 28 74 C16 76 8 70 8 62 Z" fill="#fff" />,
    bonaire: (
      <>
        <path d="M42 8 C54 6 64 16 62 30 C60 46 54 60 66 76 C72 86 64 96 52 94 C40 92 32 76 30 60 C28 44 26 28 30 16 C32 10 36 9 42 8 Z" fill="#fff" />
        <circle cx="22" cy="58" r="6" fill="#fff" />
      </>
    ),
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      {paths[island]}
    </svg>
  );
}
