const reply = (res, status, body) => {
  res.status(status).setHeader('Content-Type', 'application/json');
  return res.end(JSON.stringify(body));
};

export default async function handler(_req, res) {
  return reply(res, 410, {
    message: 'HubVault is now 100% free. License emails are no longer required or sent.',
  });
}
