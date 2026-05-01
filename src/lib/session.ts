import { cookies } from "next/headers";
import crypto from "node:crypto";

import { env, isProduction } from "@/lib/env";
import type { SessionUser } from "@/types";

const SESSION_COOKIE = "self_checkout_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

type SessionPayload = {
  exp: number;
  user: SessionUser;
};

function signPayload(payload: string) {
  return crypto.createHmac("sha256", env.NEXTAUTH_SECRET).update(payload).digest("hex");
}

function encodeSession(payload: SessionPayload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

function decodeSession(value: string) {
  const [encoded, signature] = value.split(".");

  if (!encoded || !signature) {
    return null;
  }

  const expectedSignature = signPayload(encoded);

  if (
    signature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString()) as SessionPayload;

    if (payload.exp < Date.now()) {
      return null;
    }

    return payload.user;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;

  if (!raw) {
    return null;
  }

  return decodeSession(raw);
}

export async function setSessionUser(user: SessionUser) {
  const store = await cookies();
  store.set(
    SESSION_COOKIE,
    encodeSession({
      user,
      exp: Date.now() + SESSION_TTL_SECONDS * 1000,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    }
  );
}

export async function clearSessionUser() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
    maxAge: 0,
  });
}
