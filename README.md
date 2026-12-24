# Product Desk

A responsive React application for account access and product catalog management.

## Run locally

```sh
npm install
npm run dev
```

The API defaults to `http://localhost:8080`. To use another backend, set `VITE_API_BASE_URL` in a `.env` file, for example:

```sh
VITE_API_BASE_URL=http://localhost:8080
```

The application expects the API routes and JSON response formats in the project's `API_Documentation.md`. An access token is stored in browser local storage and sent as a Bearer token for product requests.
