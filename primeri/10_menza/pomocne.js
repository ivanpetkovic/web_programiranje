export function posaljiJson(res, status, podaci) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(podaci) + '\n');
}

export async function procitajJson(req) {
  let tekst = '';
  req.setEncoding('utf8');
  try {
    for await (const deo of req) tekst += deo;
    return JSON.parse(tekst) ?? {};
  } catch {
    return {}; // telo nije JSON
  }
}
