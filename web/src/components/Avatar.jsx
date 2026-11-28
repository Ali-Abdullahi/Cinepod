// Avatar: shows the user's photo, or the first letter of their username if there's no photo (or it fails to load).
import { useState } from 'react';

export default function Avatar({ src, name = '?', size = 36 }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (src && !broken) {
    return <img className="avatar" src={src} alt="" style={style} referrerPolicy="no-referrer" onError={() => setBroken(true)} />;
  }
  return <span className="avatar" style={style}>{name[0]?.toUpperCase()}</span>;
}
