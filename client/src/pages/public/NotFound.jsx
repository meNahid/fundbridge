import { ButtonLink } from '../../components/common/Button.jsx';

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-[75vh] flex-col items-center justify-center bg-skyhero px-6 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-800">404</p>
      <h1 className="type-page mt-3 text-dark-900">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-base text-light-900">
        The link may be out of date, or the fund you were looking for is no longer listed.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/" size="lg">Back to home</ButtonLink>
        <ButtonLink to="/funds" variant="outlineBrand" size="lg">
          Browse funds
        </ButtonLink>
      </div>
    </div>
  );
}
