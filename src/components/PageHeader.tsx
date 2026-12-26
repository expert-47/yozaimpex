export function PageHeader({
  kicker,
  title,
  description,
}: {
  kicker?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="ph">
      {kicker ? <span className="page-kicker mut">{kicker}</span> : null}
      <h1 className="d">{title}</h1>
      {description ? <p>{description}</p> : null}
    </header>
  );
}