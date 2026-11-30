# Notas de seguridad

## Advertencia importante sobre Firebase

La configuración `apiKey` del SDK web de Firebase no equivale a una contraseña de administrador, pero identifica la aplicación/proyecto. La protección real de los datos depende de las reglas de seguridad de Firebase Realtime Database y de la arquitectura de autenticación.

El código recibido utiliza el SDK cliente `firebase/database`; no incluye Firebase Admin SDK ni autenticación Firebase de servidor. Por lo tanto, el token `AUTH_TOKEN` protege las rutas de esta API, pero **no constituye por sí mismo una barrera de acceso directo a la base de datos**. No configures reglas públicas de lectura y escritura para una base de datos con información real. Para producción, se recomienda migrar las operaciones del servidor a Firebase Admin SDK con una cuenta de servicio almacenada fuera del proyecto y reglas de base de datos adecuadas.

Si la clave de configuración Firebase original corresponde a un proyecto activo, revisa las restricciones de la clave y las reglas de Realtime Database desde la consola de Firebase. Si sospechas que la base de datos estuvo expuesta, revisa sus registros y rota/revoca las credenciales que correspondan. No publiques una exportación de datos reales.

## Otras recomendaciones

- No compartas `.env`, tokens, URI de MongoDB, claves privadas ni archivos de cuenta de servicio.
- Utiliza HTTPS al desplegar el servidor.
- Configura límites de solicitudes y monitoreo antes de exponerlo públicamente.
- Mantén las dependencias actualizadas y revisa vulnerabilidades antes de cada despliegue.
