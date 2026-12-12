import type { AlgorithmInfo } from '../../algorithms/sorting/registry';

export default function AlgorithmDetails({
  info,
}: {
  readonly info: AlgorithmInfo;
}) {
  const facts: Array<[string, string]> = [
    ['Best', info.best],
    ['Average', info.average],
    ['Worst', info.worst],
    ['Space', info.space],
    ['Stable', info.stable ? 'Yes' : 'No'],
    ['In place', info.inPlace ? 'Yes' : 'No'],
  ];
  return (
    <section className="sv-details" aria-label={`${info.name} properties`}>
      <p className="sv-description">
        <span className="sv-family">{info.family}</span> {info.description}
      </p>
      <dl className="sv-facts">
        {facts.map(([label, value]) => (
          <div key={label} className="sv-fact">
            <dt>{label}</dt>
            <dd className="sv-mono">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
