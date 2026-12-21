import { useRef } from 'react';
import Button from '@app/shared/components/Button';
import Section from '@app/shared/components/Section';

// A row of cards that scrolls sideways: by touch on phones, with the arrows on larger screens.
export default function Slider({ title, children }) {
  const row = useRef(null);
  const scroll = (direction) =>
    row.current.scrollBy({ left: direction * row.current.clientWidth, behavior: 'smooth' });

  const arrows = (
    <div className="hidden gap-2 sm:flex">
      <Button
        variant="secondary"
        className="w-10"
        aria-label={`${title}: previous`}
        onClick={() => scroll(-1)}
      >
        ←
      </Button>
      <Button
        variant="secondary"
        className="w-10"
        aria-label={`${title}: next`}
        onClick={() => scroll(1)}
      >
        →
      </Button>
    </div>
  );

  return (
    <Section title={title} action={arrows}>
      <div ref={row} className="flex snap-x gap-4 overflow-x-auto p-1 [scrollbar-width:none]">
        {children}
      </div>
    </Section>
  );
}
