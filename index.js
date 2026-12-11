const http = require('http');
const https = require('https');

const OLD_TARGET = 'qezmfcyiuiecuaooimvb.supabase.co';
const NEW_TARGET = 'wposphokaurutkiwignl.supabase.co';
const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const fromTurnir =
    String(req.headers['origin'] || '').includes('turnir.') ||
    String(req.headers['referer'] || '').includes('turnir.');
  const targetHost = fromTurnir ? NEW_TARGET : OLD_TARGET;

  const headers = { ...req.headers, host: targetHost };
  delete headers['accept-encoding'];

  const proxy = https.request(
    { hostname: targetHost, port: 443, path: req.url, method: req.method, headers },
    (pRes) => {
      const resHeaders = { ...pRes.headers };
      delete resHeaders['access-control-allow-origin'];
      resHeaders['Access-Control-Allow-Origin'] = '*';
      res.writeHead(pRes.statusCode, resHeaders);
      pRes.pipe(res);
    }
  );
  proxy.on('error', (err) => {
    res.writeHead(502);
    res.end(err.message);
  });
  req.pipe(proxy);
}).listen(PORT, '0.0.0.0', () => console.log('Proxy running on', PORT));
