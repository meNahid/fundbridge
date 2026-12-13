export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-brand-800">{eyebrow}</p>
        )}
        <h1 className="type-page text-dark-900">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-base text-light-900">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export default PageHeader;
