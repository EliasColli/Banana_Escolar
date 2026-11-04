import { createHmac } from 'node:crypto';

/** Firma HMAC SHA-256 sobre el cuerpo JSON crudo, tal como lo exige n8n. */
export function signWebhookPayload(secret: string, rawBody: string): string {
  return `sha256=${createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex')}`;
}

export function verifyWebhookSignature(
  secret: string,
  rawBody: string,
  signature: string | undefined,
): boolean {
  if (!signature) return false;
  const expected = signWebhookPayload(secret, rawBody);
  if (expected.length !== signature.length) return false;
  // Comparación simple; el dispatcher solo firma, la verificación vive en n8n.
  let diff = 0;
  for (let index = 0; index < expected.length; index += 1) {
    diff |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  }
  return diff === 0;
}
