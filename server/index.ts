import { createApp } from './app.ts';

const port = Number.parseInt(process.env.PORT || '5001', 10);
const host = '127.0.0.1';

const app = createApp();
app.listen(port, host, () => {
  console.log(`[ats-checker-api] listening on http://${host}:${port}`);
});
