// Stelline da 1 a 5. Se passi onChange diventano cliccabili.
export default function Stars({ value = 0, onChange, size = 16 }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} su 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={n <= Math.round(value) ? "star on" : "star"}
          onClick={onChange ? () => onChange(n) : undefined}
          role={onChange ? "button" : undefined}
        >★</span>
      ))}
    </span>
  );
}
