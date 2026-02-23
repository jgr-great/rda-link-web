# IAM OpenAPI Specifications

OpenAPI 3.0 specs for Authn, Authz, and Identity APIs.

| File | Server | Paths | Description |
|------|--------|-------|-------------|
| `authn.yaml` | `/api/v1` | `/auth/*` | Authentication (password, SIWE) and session management |
| `authz.yaml` | `/api/v1` | `/admin/authz/*` | Authorization (scopes, roles, permissions, RBAC+OPA) |
| `identity.yaml` | `/api/v1` | `/identity/*`, `/admin/*` | Identity profile, accounts, identities |

## Viewing

Use [Swagger UI](https://swagger.io/tools/swagger-ui/) or [Redoc](https://redocly.com/redoc/) to render:

```bash
# Swagger UI (docker)
docker run -p 8080:8080 -e SWAGGER_JSON_URL=/authn.yaml -v $(pwd):/usr/share/nginx/html swaggerapi/swagger-ui

# Or use npx
npx @redocly/cli preview-docs internal/iam/openapi/authn.yaml
```
