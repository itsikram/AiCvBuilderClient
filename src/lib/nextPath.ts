/**
 * Where to go after signing in or up, carried as ?next= through Login, Register and Google sign-in,
 * so someone who chose a pass or started a CV lands back on it. Only this site's own signed-in pages
 * are accepted: a link must not be able to send people elsewhere right after they sign in.
 */
export const safeNext = (value: string | null | undefined): string | undefined =>
  value && /^\/(?:dashboard|admin)(?:[/?#]|$)/.test(value) && !/[\\\s]|\/\//.test(value) ? value : undefined;

/** /register or /login with the page to open afterwards, and the free trial when asked for. */
export const authLink = (page: "/register" | "/login", options: { next?: string; trial?: boolean } = {}): string => {
  const params = new URLSearchParams();
  if (options.trial) params.set("trial", "1");
  if (options.next) params.set("next", options.next);
  const query = params.toString();
  return query ? `${page}?${query}` : page;
};
