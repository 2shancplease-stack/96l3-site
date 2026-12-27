// Strict same-origin facade. Only the opaque club cookie reaches the bot.
// Never forward storefront cookies, visitor headers, query strings or URLs.
const target = "https://bot96-production.up.railway.app/club/";
const methods = { status:"GET", me:"GET", login:"POST", repeat:"POST", logout:"POST", cart:"POST", benefit:"GET" };
const noStore = { "Cache-Control":"private, no-store", "Content-Type":"application/json; charset=utf-8",
  "Referrer-Policy":"no-referrer", "X-Content-Type-Options":"nosniff" };
const error = (status) => new Response('{"error":"unavailable"}',{status,headers:noStore});

export async function onRequest({request, params}) {
  const name = params.action;
  if (!Object.hasOwn(methods,name) || methods[name] !== request.method) return error(404);
  const {origin} = new URL(request.url);
  const post = request.method === "POST";
  if (name !== "status" && (
    !["https://96l3.com","https://www.96l3.com"].includes(origin) ||
    request.headers.get("X-96L3") !== "1" ||
    (request.headers.has("Sec-Fetch-Site") && request.headers.get("Sec-Fetch-Site") !== "same-origin") ||
    (post && request.headers.get("Origin") !== origin)
  )) return error(403);
  const headers = { "X-96L3":"1", Origin:origin, Accept:"application/json", "Cache-Control":"no-store" };
  if (name !== "status") {
    const session = request.headers.get("Cookie")?.match(/(?:^|;\s*)(__Host-96l3club=[a-zA-Z0-9_-]{43})(?:;|$)/);
    if (session) headers.Cookie = session[1];
    else if (name !== "login" && name !== "logout") return error(401);
  }
  if (post) {
    if (!/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type") || "") ||
        Number(request.headers.get("Content-Length")) > 1024) return error(400);
    headers["Content-Type"]="application/json";
  }
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), name==="status" ? 6000 : 21000);
  try {
    // Older Pages compatibility dates reject redirect:"error" before dispatch.
    // Do not follow a redirect or pass its Location or cookies to the client.
    const res = await fetch(target+name,{
      method:request.method,headers,body:post ? request.body : undefined,redirect:"manual",signal:controller.signal
    });
    if (res.status >= 300 && res.status < 400) return error(502);
    if (!/^application\/json/i.test(res.headers.get("Content-Type") || "")) return error(503);
    const out = new Headers(noStore);
    const session = res.headers.get("Set-Cookie");
    if (name !== "status" && session?.startsWith("__Host-96l3club=")) out.set("Set-Cookie",session);
    return new Response(res.body,{status:res.status,headers:out});
  } catch { return error(503); }
  finally {clearTimeout(timer);}
}
