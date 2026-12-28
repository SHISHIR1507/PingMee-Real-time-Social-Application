// A labelled input with a leading icon, shared by the auth and onboarding forms.
const Field = ({ label, icon: Icon, children, hint }) => (
  <label className="form-control w-full gap-1.5">
    <span className="text-sm font-semibold opacity-80">{label}</span>
    <span className="relative block">
      {Icon && <Icon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 opacity-50" aria-hidden="true" />}
      {children}
    </span>
    {hint && <span className="text-xs opacity-60">{hint}</span>}
  </label>
);

export default Field;
