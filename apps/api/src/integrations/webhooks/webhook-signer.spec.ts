import { signWebhookPayload, verifyWebhookSignature } from './webhook-signer';

describe('webhook-signer', () => {
  const secret = 'secreto-de-prueba';
  const body = JSON.stringify({ event: 'report.created', data: { reportId: 1 } });

  it('firma el cuerpo con HMAC SHA-256', () => {
    const signature = signWebhookPayload(secret, body);
    expect(signature).toMatch(/^sha256=[a-f0-9]{64}$/);
    expect(verifyWebhookSignature(secret, body, signature)).toBe(true);
  });

  it('rechaza una firma alterada', () => {
    expect(verifyWebhookSignature(secret, body, 'sha256=00')).toBe(false);
    expect(verifyWebhookSignature('otro', body, signWebhookPayload(secret, body))).toBe(false);
  });
});
