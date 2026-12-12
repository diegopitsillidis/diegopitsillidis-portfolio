export default function Legend() {
  const items: Array<[string, string]> = [
    ['sv-swatch--compare', 'Compare / read'],
    ['sv-swatch--write', 'Swap / write'],
    ['sv-swatch--pivot', 'Pivot / current min'],
    ['sv-swatch--sorted', 'Final position'],
  ];
  return (
    <ul className="sv-legend" aria-label="Colour legend">
      {items.map(([swatch, label]) => (
        <li key={label}>
          <span className={`sv-swatch ${swatch}`} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
