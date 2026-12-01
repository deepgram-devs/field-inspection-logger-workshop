// Who may use the app. Your key is on this server, so only pages from this computer may reach it.
//
// Host: the address the browser asked for. It must be this computer (localhost, 127.0.0.1 or [::1]),
// the Codespace's own address when running in a Codespace, or a name listed in ALLOWED_HOSTS.
// That stops "DNS rebinding", where another website points its own name at your computer.
//
// Origin: the site of the page that makes the request. Browsers always send it for a stream or a save.
// It must match the Host, or be this computer on the app's own port, or the Codespace's own address,
// or be listed in ALLOWED_ORIGINS. Tests and other programs send no Origin, so they are allowed.

// What the page shows when the app refuses its address. docs/troubleshooting.md has a section with this name.
export const REFUSED_PAGE =
  "The app refused this page's address. This can happen in a Codespace or behind a tunnel. See \"The app refuses your own page\" in docs/troubleshooting.md.";

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

// "a, b" becomes ["a", "b"].
const list = (value) => String(value ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);

// In a Codespace, GitHub opens the app at https://<codespace name>-<port>.<forwarding domain>.
function codespaceHost(env, port) {
  if (env.CODESPACES !== "true" || !env.CODESPACE_NAME || !env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN) return null;
  return `${env.CODESPACE_NAME}-${port}.${env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`.toLowerCase();
}

// The name in a Host header, such as "localhost" from "localhost:3000". One dot at the end is dropped,
// since "localhost." names the same computer. Null when it cannot be read.
const bare = (name) => name.replace(/\.$/, "");
function hostName(host) {
  try {
    return bare(new URL(`http://${host}`).hostname);
  } catch {
    return null;
  }
}

// Reads "lab-pc" or "lab-pc:3000" (from a Host header or an ALLOWED_HOSTS entry) as { name, port }.
// Null when it is not a plain name, such as "https://lab-pc", "lab-pc/x" or "*.example.com".
function hostEntry(text) {
  if (!text || text.includes("*")) return null;
  try {
    const url = new URL(`http://${text}`);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash || !url.hostname) return null;
    return { name: bare(url.hostname), port: url.port };
  } catch {
    return null;
  }
}

export function allowedHost(req, env = process.env) {
  const host = String(req.headers.host ?? "").toLowerCase();
  const name = host && hostName(host);
  if (!name) return false;
  if (LOOPBACK.has(name)) return true;
  if (name === codespaceHost(env, req.socket.localPort)) return true;
  const asked = hostEntry(host);
  // An entry without a port allows any port. An entry with a port allows only that one.
  return list(env.ALLOWED_HOSTS).some((item) => {
    const entry = hostEntry(item);
    return entry !== null && asked !== null && entry.name === asked.name && (!entry.port || entry.port === asked.port);
  });
}

export function allowedOrigin(req, env = process.env) {
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  let url;
  try {
    url = new URL(origin);
  } catch {
    return false; // such as "null"
  }
  const port = String(req.socket.localPort);
  if (url.host === String(req.headers.host ?? "").toLowerCase()) return true;
  if (LOOPBACK.has(bare(url.hostname)) && url.port === port) return true;
  const codespace = codespaceHost(env, port);
  if (codespace && url.origin === `https://${codespace}`) return true;
  return list(env.ALLOWED_ORIGINS).some((item) => {
    try {
      const allowed = new URL(item).origin;
      return allowed !== "null" && allowed === url.origin; // "null" means the entry has no usable scheme
    } catch {
      return false;
    }
  });
}

// Lines in ALLOWED_ORIGINS or ALLOWED_HOSTS that can never match anything. server.js prints one warning
// for each, so a typo does not fail in silence. Returns a list of plain sentences.
export function allowListProblems(env = process.env) {
  const problems = [];
  const check = (name, test, hint) => {
    if (env[name] === undefined) return;
    for (const raw of String(env[name]).split(",")) {
      const item = raw.trim();
      if (!item) problems.push(`${name} has an empty entry, which does nothing. Remove the extra comma.`);
      else if (item.includes("*")) problems.push(`${name} has "${item}", which does nothing. A * does not work here. ${hint}`);
      else if (!test(item)) problems.push(`${name} has "${item}", which does nothing. ${hint}`);
    }
  };
  check("ALLOWED_ORIGINS", (item) => {
    try {
      return /^https?:$/.test(new URL(item).protocol) && /^https?:\/\//i.test(item);
    } catch {
      return false;
    }
  }, "Write the whole address, starting with https:// or http://, such as https://my-name.example.com");
  check("ALLOWED_HOSTS", (item) => hostEntry(item.toLowerCase()) !== null,
    "Write only the name, such as lab-pc, without https:// or a /.");
  return problems;
}
