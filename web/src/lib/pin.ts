import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

/** Connexion par code PIN, réservée à la propriétaire du site.
 * Le compte est désigné par OWNER_EMAIL ; le hash du PIN et le compteur d'échecs
 * sont stockés dans son app_metadata Supabase (modifiable uniquement via service_role).
 * Tant qu'aucun PIN n'a été enregistré, INITIAL_PIN sert de code de départ.
 * À utiliser uniquement côté serveur. */

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export const PIN_PATTERN = /^\d{4,12}$/;

type PinMetadata = {
  pin_hash?: string;
  pin_failures?: number;
  pin_locked_until?: string;
};

export type PinCheck =
  | { ok: true; user: User; hashedToken: string }
  | { ok: false; error: string; status: number };

async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(pin, salt, 32);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

async function matchesHash(pin: string, stored: string): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(pin, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Vérifie le PIN de la propriétaire, avec verrouillage après plusieurs échecs.
 * En cas de succès, renvoie un token de lien magique (non envoyé par email) à
 * échanger contre une session via verifyOtp. */
export async function checkOwnerPin(pin: string): Promise<PinCheck> {
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!ownerEmail) {
    return { ok: false, error: "OWNER_EMAIL n'est pas configuré sur le serveur.", status: 500 };
  }

  const admin = createAdminClient();
  // generateLink ne crée pas d'email : il renvoie le compte et un token à usage unique.
  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: ownerEmail,
  });
  if (error || !data.user) {
    return { ok: false, error: "Connexion impossible : la base de données ne répond pas (elle est peut-être en pause sur Supabase).", status: 500 };
  }

  const user = data.user;
  const meta = (user.app_metadata ?? {}) as PinMetadata;

  if (meta.pin_locked_until && new Date(meta.pin_locked_until) > new Date()) {
    return {
      ok: false,
      error: `Trop d'essais. Réessaie dans ${LOCK_MINUTES} minutes.`,
      status: 429,
    };
  }

  let valid = false;
  if (PIN_PATTERN.test(pin)) {
    if (meta.pin_hash) {
      valid = await matchesHash(pin, meta.pin_hash);
    } else if (process.env.INITIAL_PIN) {
      valid = safeEqual(pin, process.env.INITIAL_PIN);
    }
  }

  if (!valid) {
    const failures = (meta.pin_failures ?? 0) + 1;
    const locked = failures >= MAX_ATTEMPTS;
    await admin.auth.admin.updateUserById(user.id, {
      app_metadata: {
        pin_failures: locked ? 0 : failures,
        pin_locked_until: locked
          ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString()
          : null,
      },
    });
    return {
      ok: false,
      error: locked ? `Trop d'essais. Réessaie dans ${LOCK_MINUTES} minutes.` : "Code incorrect.",
      status: locked ? 429 : 401,
    };
  }

  if (meta.pin_failures || meta.pin_locked_until) {
    await admin.auth.admin.updateUserById(user.id, {
      app_metadata: { pin_failures: 0, pin_locked_until: null },
    });
  }

  return { ok: true, user, hashedToken: data.properties.hashed_token };
}

/** Enregistre un nouveau PIN pour la propriétaire. */
export async function setOwnerPin(userId: string, newPin: string) {
  const admin = createAdminClient();
  return admin.auth.admin.updateUserById(userId, {
    app_metadata: { pin_hash: await hashPin(newPin), pin_failures: 0, pin_locked_until: null },
  });
}
