export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return headers ? Response.json(data, { status, headers }) : Response.json(data, { status });
}

export function originFrom(request: Request): string {
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export function isEmail(value: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
}
