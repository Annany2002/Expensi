import { PRESET_COLORS } from './constants';

export function Dot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-2 shrink-0"
      style={{ backgroundColor: color || '#3b82f6' }}
    />
  );
}

export default function ColorSwatches({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Colour" className="-ml-1.5 flex flex-wrap">
      {PRESET_COLORS.map(({ hex: color, name }) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={value === color}
          aria-label={name}
          onClick={() => onChange(color)}
          className="grid size-11 place-items-center"
        >
          <span
            className={`size-6 ${value === color ? 'outline-ink outline-2 outline-offset-2' : ''}`}
            style={{ backgroundColor: color }}
          />
        </button>
      ))}
    </div>
  );
}
