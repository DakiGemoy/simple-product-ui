const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const inFlightRequests = new Map();

export class ApiError extends Error {
  constructor(message, status, response) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.response = response;
  }
}

export function request(path, { method = "POST", body, token, notify, successMessage, dedupe = false } = {}) {
  const key = dedupe ? JSON.stringify([method, path, body, token]) : null;
  if (key && inFlightRequests.has(key)) return inFlightRequests.get(key);

  const pending = performRequest(path, { method, body, token, notify, successMessage });
  if (key) {
    inFlightRequests.set(key, pending);
    const clear = () => {
      if (inFlightRequests.get(key) === pending) inFlightRequests.delete(key);
    };
    pending.then(clear, clear);
  }
  return pending;
}

async function performRequest(path, { method, body, token, notify, successMessage }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reach the server.";
    notify?.(0, { message });
    throw new ApiError(message, 0, null);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    result = { message: "The server returned an invalid response." };
  }

  notify?.(response.status, result, successMessage);
  if (!response.ok) {
    throw new ApiError(result?.message || `Request failed (${response.status}).`, response.status, result);
  }
  return result;
}
