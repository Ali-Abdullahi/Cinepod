// Logo: the full CinePod logo image (pod icon + neon wordmark). Background is transparent, so it sits on any dark surface.
import logoUrl from '../assets/logo-full.png';

export default function Logo({ height = 52 }) {
  return <img className="brand-img" src={logoUrl} alt="CinePod" style={{ height }} />;
}
