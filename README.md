# WhatsApp Bot con Autenticación JWT

Bot de WhatsApp que se integra con una API de autenticación JWT para gestionar usuarios y proporcionar funcionalidades protegidas.

## 🚀 Características

- ✅ Autenticación de usuarios mediante JWT
- ✅ Registro e inicio de sesión desde WhatsApp
- ✅ Comandos protegidos (requieren autenticación)
- ✅ Gestión de sesiones de usuario
- ✅ Integración con API REST

## 📋 Requisitos Previos

- Node.js (v14 o superior)
- npm o yarn
- Cuenta de WhatsApp
- API de autenticación JWT corriendo (ver [API](../API))

## 🛠️ Instalación

1. Clona el repositorio:
```bash
git clone <tu-repositorio>
cd "Proyecto node"
```

2. Instala las dependencias:
```bash
npm install
```

3. Asegúrate de que la API esté corriendo en `http://localhost:3000`

## ▶️ Uso

1. Inicia el bot:
```bash
npm start
```

2. Escanea el código QR que aparece en la terminal con WhatsApp

3. Cuando veas "Client is ready!", el bot estará funcionando

## 📱 Comandos Disponibles

### Autenticación
- `!register <email> <password>` - Registra un nuevo usuario
- `!login <email> <password>` - Inicia sesión
- `!me` - Muestra tu información de usuario
- `!logout` - Cierra tu sesión

### Otros
- `!ping` - Prueba de conexión
- `!dog` 🔒 - Muestra una imagen aleatoria de perro (requiere autenticación)
- `!help` - Muestra todos los comandos disponibles

## ⚙️ Configuración

Puedes configurar la URL de la API mediante la variable de entorno:

```bash
export API_URL=http://localhost:3000
```

O crea un archivo `.env`:
```
API_URL=http://localhost:3000
```

## 📁 Estructura del Proyecto

```
Proyecto node/
├── index.js          # Código principal del bot
├── package.json      # Dependencias y scripts
├── tokens.json       # Almacenamiento de tokens (no se sube a git)
├── .gitignore        # Archivos ignorados por git
└── README.md         # Este archivo
```

## 🔒 Seguridad

- Los tokens JWT se almacenan localmente en `tokens.json`
- El archivo `tokens.json` está en `.gitignore` para proteger información sensible
- Las contraseñas nunca se almacenan, solo se envían a la API para autenticación

## 📝 Notas

- El bot requiere que la API de autenticación esté corriendo para funcionar correctamente
- Los tokens se guardan por número de teléfono, permitiendo múltiples usuarios
- La sesión de WhatsApp se mantiene en `.wwebjs_cache/` (no se sube a git)

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

ISC

