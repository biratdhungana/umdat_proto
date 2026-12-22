/** Shared demo API for Vite's local server and preview server. */
import { randomUUID } from 'node:crypto';

export function sharedDemoPlugin() {
  let store;
  async function attach(server) {
    if (!store) store = (await import('./store.js')).openStore();
    server.middlewares.use(async (req, res, next) => {
      const path = req.url?.split('?')[0];
      if (!['/api/demo', '/api/workspace', '/api/profiles'].includes(path)) return next();
      const send = (status, data) => {
        res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(data));
      };
      try {
        if (path === '/api/demo' && req.method === 'GET') {
          return send(200, { catalog: store.catalog(), ...store.read() });
        }
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 2_000_000) return send(413, { error: 'Request too large' });
        }
        const data = JSON.parse(body || '{}');
        if (path === '/api/workspace' && req.method === 'PUT') {
          if (!Number.isInteger(data.revision) || !data.state || !Array.isArray(data.state.audit) ||
            !data.state.resolved || !data.state.drafts) return send(400, { error: 'Invalid workspace' });
          const revision = store.write(data.revision, data.state);
          return revision === null ? send(409, { error: 'Workspace changed' }) : send(200, { revision });
        }
        if (path === '/api/profiles' && req.method === 'POST') {
          const name = typeof data.name === 'string' ? data.name.trim() : '';
          if (!name || name.length > 80) return send(400, { error: 'Invalid name' });
          return send(201, store.addProfile({ id: randomUUID(), name: { en: name, fr: name } }));
        }
        return send(405, { error: 'Method not supported' });
      } catch {
        return send(400, { error: 'Unable to process request' });
      }
    });
  }
  return { name: 'shared-demo', configureServer: attach, configurePreviewServer: attach };
}
