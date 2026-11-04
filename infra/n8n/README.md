# n8n — automatización opcional (fase 10)

n8n **no** contiene reglas de negocio ni se conecta a MySQL. Solo recibe webhooks
firmados de la API y consulta endpoints GET con `X-Service-Key`.

## Cómo ejecutarlo

```bash
npx n8n
```

Abre <http://localhost:5678>, importa los workflows de `workflows/` y configura
las variables de entorno de n8n (no las guardes en el repo):

```dotenv
BANANA_API_URL=http://localhost:3000/v1
N8N_WEBHOOK_SECRET=el_mismo_valor_que_apps/api/.env
N8N_SERVICE_KEY=el_mismo_valor_que_apps/api/.env
```

En la API, para habilitar el envío:

```dotenv
N8N_WEBHOOK_URL=http://localhost:5678/webhook/banana-report
N8N_WEBHOOK_SECRET=un_secreto_largo
N8N_SERVICE_KEY=otro_secreto_largo
```

Si `N8N_WEBHOOK_URL` está vacío, la API funciona igual y solo omite los envíos.

## Workflows

| ID | Disparador | Acción |
|---|---|---|
| W1 | Webhook `banana-report` | Verifica HMAC, consulta el reporte y deja un nodo listo para Email/Telegram |
| W2 | Cron lunes 08:00 | Consulta resumen semanal y prepara el correo al admin |
| W3 | Cron diario | Busca pendientes sin asignar y reportes estancados |
| W4 | Webhook `banana-etl` | Recibe el resumen del ETL y prepara la notificación |

Los nodos de correo/Telegram son deliberadamente **placeholders** para no
versionar credenciales. Configúralos localmente en n8n.

## Seguridad

- Firma `X-Banana-Signature: sha256=<hex>` sobre el cuerpo crudo.
- Reintentos de la API: 3 con backoff exponencial; timeout 5 s.
- Service key solo permite GET sobre reportes, categorías, analytics y health.
- Los workflows exportados no contienen credenciales.
