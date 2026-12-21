import { useState } from 'react';
import TicketIcon from './TicketIcon.jsx';

// The 16:9 event image, or a gray area when there is no image or it fails to load.
export default function EventImage({ src, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const classes = `aspect-video w-full bg-surface-muted ${className}`;

  if (!src || src === failedSrc) {
    return (
      <div className={`flex items-center justify-center text-line-strong ${classes}`}>
        <TicketIcon className="size-8" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`object-cover ${classes}`}
    />
  );
}
