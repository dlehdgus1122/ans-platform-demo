// Google service-account OAuth token (JWT bearer grant), shared by the
// Calendar (Meet) and Drive integrations.

import { createSign } from "crypto";

export interface ServiceAccount {
  client_email: string;
  private_key: string;
}

export function getServiceAccount(): ServiceAccount | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    console.error("GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON");
    return null;
  }
}

function b64url(data: object | string): string {
  const buf = typeof data === "string" ? Buffer.from(data) : Buffer.from(JSON.stringify(data));
  return buf.toString("base64url");
}

export async function getGoogleAccessToken(
  sa: ServiceAccount,
  scope: string,
  impersonate?: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: sa.client_email,
    scope,
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
    ...(impersonate ? { sub: impersonate } : {}),
  };
  const input = `${b64url({ alg: "RS256", typ: "JWT" })}.${b64url(claims)}`;
  const signature = createSign("RSA-SHA256").update(input).sign(sa.private_key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${input}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`Google token error ${res.status}: ${await res.text()}`);
  return (await res.json()).access_token;
}
