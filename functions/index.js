export function onRequest({ request }) {
  const cookie = request.headers.get("Cookie") || "";
  const saved = cookie.match(/(?:^|; )lang=(es|en)/);
  const accept = (request.headers.get("Accept-Language") || "").toLowerCase();
  const lang = saved ? saved[1] : accept.startsWith("en") ? "en" : "es";
  return Response.redirect(new URL(`/${lang}/`, request.url), 302);
}
