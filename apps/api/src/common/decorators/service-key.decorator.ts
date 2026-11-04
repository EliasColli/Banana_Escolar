import { SetMetadata } from '@nestjs/common';

export const SERVICE_KEY_ALLOWED = 'serviceKeyAllowed';

/**
 * Permite que una ruta GET sea consumida por n8n con X-Service-Key.
 * El JwtAuthGuard delega la validación al ServiceKeyGuard cuando la cabecera
 * está presente; el guard solo admite GET.
 */
export const ServiceKeyAllowed = () => SetMetadata(SERVICE_KEY_ALLOWED, true);
