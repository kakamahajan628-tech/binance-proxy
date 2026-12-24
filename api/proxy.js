module.exports = async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const targetPath = url.searchParams.get("__p") || url.pathname;
  url.searchParams.delete("__p");
  url.searchParams.delete("path");
  const qs = url.searchParams.toString();

  if (targetPath === "/keepalive") {
    try {
      const r = await fetch("https://dayrsicoinglass-pea5.onrender.com/health", {
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      return res.status(r.status).send(r.ok ? "OK" : "ERR");
    } catch (err) {
      return res.status(502).send("ERR");
    }
  }

  let base = null;
  if (targetPath.startsWith("/fapi/")) base = "https://fapi.binance.com";
  else if (targetPath.startsWith("/api/v3/")) base = "https://data-api.binance.vision";
  else if (targetPath.startsWith("/v5/")) base = "https://api.bybit.com";

  if (!base) {
    return res.status(200).send("OK");
  }

  try {
    const upstream = await fetch(base + targetPath + (qs ? "?" + qs : ""), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json"
      }
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    return res.send(body);
  } catch (err) {
    return res.status(502).json({ error: String(err) });
  }
};
