export interface Pin {
  salt: Uint8Array<ArrayBuffer>;
  hash: ArrayBuffer;
}

async function derive(pin: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, [
    "deriveBits",
  ]);
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 600_000 },
    key,
    256,
  );
}

export const isPin = (pin: string) => /^\d{4,6}$/.test(pin);

// shortcut: the pin only locks the screen and does not encrypt records, encrypt them if devices are shared with untrusted people
export async function createPin(pin: string): Promise<Pin> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt, hash: await derive(pin, salt) };
}

export async function checkPin(pin: string, saved: Pin) {
  const hash = new Uint8Array(await derive(pin, saved.salt));
  const expected = new Uint8Array(saved.hash);
  return hash.every((byte, i) => byte === expected[i]);
}
