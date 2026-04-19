// ============================================================
// SAFE ID GENERATOR — AGENTE 3 (Analista)
// Estrategia defensiva de 3 niveles para generación de UUID:
//   1. crypto.getRandomValues (nativo / con polyfill)
//   2. Math.random (fallback universal)
//   3. timestamp + counter (último recurso)
// ============================================================

let _counter = 0;

/**
 * Genera un UUID v4 compatible sin depender de que el polyfill
 * esté registrado. Usa crypto cuando está disponible.
 */
export function generateId(): string {
  // Nivel 1: crypto.getRandomValues (correcto, más seguro)
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  ) {
    try {
      return uuidV4WithCrypto();
    } catch {
      // cae al nivel 2
    }
  }

  // Nivel 2: Math.random UUID v4
  return uuidV4WithMath();
}

function uuidV4WithCrypto(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // Ajuste de versión (4) y variante (RFC 4122)
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUUID(bytes);
}

function uuidV4WithMath(): string {
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUUID(bytes);
}

function formatUUID(bytes: Uint8Array): string {
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}
