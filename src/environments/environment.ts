// Dev: API calls go to /api on the dev server, which proxies them to the
// Spring Boot backend (see proxy.conf.json). No CORS, no hardcoded host.
export const environment = {
  production: false,
  apiUrl: '/api',
  backendUrl: 'http://localhost:8080',
};
