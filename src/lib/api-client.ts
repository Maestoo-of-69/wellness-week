import { useEffect, useState } from "react";

/** Small fetch helpers for the AVEGA API. */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function api<T>(url: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers: options.body === undefined ? undefined : { "content-type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });
  if (response.status === 204) return undefined as T;
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof data === "object" && data !== null && "error" in data ? String(data.error) : `HTTP ${response.status}`;
    throw new ApiError(message, response.status);
  }
  return data as T;
}

/** Loads a URL once per `reload()`. `setData` lets a save replace the data with the server's answer. */
export function useApi<T>(url: string) {
  const [state, setState] = useState<{ data: T | null; error: boolean }>({ data: null, error: false });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let live = true;
    api<T>(url).then(
      (data) => live && setState({ data, error: false }),
      () => live && setState((current) => ({ ...current, error: true })),
    );
    return () => {
      live = false;
    };
  }, [url, version]);

  return {
    data: state.data,
    error: state.error,
    setData: (data: T) => setState({ data, error: false }),
    reload: () => {
      setState((current) => ({ ...current, error: false }));
      setVersion((value) => value + 1);
    },
  };
}
