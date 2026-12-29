function sendJson(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json');
  return res.end(JSON.stringify(body));
}

export default async function handler(_req, res) {
  return sendJson(res, 410, {
    message: 'HubVault is now 100% free. Subscription payment emails are retired.',
  });
}
