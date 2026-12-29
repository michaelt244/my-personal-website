import { labelText, primaryButton } from "@/lib/styles";

/** Why the last sign-in didn't work, keyed by the `?error=` the sign-in route redirects with. */
const ERRORS: Record<string, string> = {
  wrong: "That's not it.",
  wait: "Too many tries. Wait 15 minutes.",
  off: "Stats aren't set up yet.",
};

export function SignIn({ error }: { error?: string }) {
  const message = error && Object.hasOwn(ERRORS, error) ? ERRORS[error] : null;
  return (
    <form action="/api/stats/login" method="post" className="flex max-w-sm flex-col gap-3">
      <label htmlFor="stats-password" className={labelText}>
        Password
      </label>
      <input
        id="stats-password"
        type="password"
        name="password"
        required
        autoComplete="current-password"
        autoFocus
        className="h-10 rounded-[2px] border border-ink bg-ground px-3 text-[15px] text-ink"
      />
      {message && (
        <p role="alert" className="text-sm text-alert">
          {message}
        </p>
      )}
      <button type="submit" className={`${primaryButton} self-start`}>
        Sign in
      </button>
    </form>
  );
}
