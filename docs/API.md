# Documentación de la API

La API utiliza JSON para los cuerpos de solicitud. Las rutas administrativas requieren el encabezado:

```http
Authorization: Bearer TU_TOKEN
```

También se admite `token` en el cuerpo JSON para compatibilidad en operaciones que tienen cuerpo. Se recomienda utilizar el encabezado `Authorization`.

## Rutas públicas

| Método | Ruta | Función |
|---|---|---|
| `GET` | `/ping` | Comprueba que el servidor responde. Devuelve `pong`. |
| `GET` | `/:alias` | Redirige a la URL asociada al alias mediante HTTP 302. |

## Rutas administrativas

| Método | Ruta | Función |
|---|---|---|
| `POST` | `/pass` | Comprueba el token administrativo. |
| `GET` | `/all` | Devuelve todos los enlaces almacenados. |
| `GET` | `/aliases` | Devuelve los alias registrados. |
| `GET` | `/link/:id` | Devuelve un enlace por su identificador. |
| `GET` | `/clicks/:id` | Devuelve el contador de clics de un enlace. |
| `POST` | `/` | Crea un enlace. |
| `PATCH` | `/:id` | Actualiza parcialmente un enlace. |
| `DELETE` | `/:id` | Elimina un enlace. |

## Crear un enlace

Solicitud:

```http
POST / HTTP/1.1
Content-Type: application/json
Authorization: Bearer TU_TOKEN
```

```json
{
  "alias": "ejemplo",
  "url": "https://example.com"
}
```

El alias debe tener al menos tres caracteres y contener solamente letras o números. Se almacena en minúsculas. La URL debe ser válida y utilizar `http` o `https`.

## Actualizar un enlace

```http
PATCH /ID_DEL_ENLACE
Content-Type: application/json
Authorization: Bearer TU_TOKEN
```

```json
{
  "url": "https://example.org"
}
```

## Eliminar un enlace

```http
DELETE /ID_DEL_ENLACE
Authorization: Bearer TU_TOKEN
```

## Códigos de respuesta relevantes

- `200`: consulta o verificación correcta.
- `201`: enlace creado.
- `203`: operación de actualización o eliminación procesada.
- `302`: redirección a la URL asociada al alias.
- `400`: datos inválidos, alias repetido o ruta reservada.
- `401`: token ausente o incorrecto.
- `404`: enlace o alias no encontrado.
- `503`: el token administrativo no está configurado correctamente.
