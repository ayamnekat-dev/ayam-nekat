async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyServerSeed(serverSeed: string, expectedHash: string) {
  const actual = await sha256Hex(serverSeed);
  return actual === expectedHash;
}
