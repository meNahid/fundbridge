import { ButtonLink } from '../../components/common/Button.jsx';

export default function Forbidden() {
  return (
    <div className="fb-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-warn">Access denied</p>
      <h1 className="mt-2 text-3xl font-semibold text-navy">Your role cannot open this page</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Permissions are checked on the server as well. If you need access, ask a platform administrator to review your role.
      </p>
      <div className="mt-6 flex gap-2">
        <ButtonLink to="/">Back to home</ButtonLink>
        <ButtonLink to="/funds" variant="secondary">
          Explore funds
        </ButtonLink>
      </div>
    </div>
  );
}
