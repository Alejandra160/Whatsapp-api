import pkg from 'whatsapp-web.js'
import qrcode from 'qrcode-terminal'
import fetch from 'node-fetch'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const { Client, MessageMedia } = pkg

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// API Configuration
const API_BASE_URL = process.env.API_URL || 'http://localhost:3000'
const TOKENS_FILE = path.join(__dirname, 'tokens.json')

// Store for user tokens (phone -> token and user info)
let userTokens = {}

// Load tokens from file on startup
async function loadTokens() {
  try {
    const data = await fs.readFile(TOKENS_FILE, 'utf8')
    userTokens = JSON.parse(data)
    console.log('Tokens loaded successfully')
  } catch (error) {
    // File doesn't exist yet, that's okay
    userTokens = {}
  }
}

// Save tokens to file
async function saveTokens() {
  try {
    await fs.writeFile(TOKENS_FILE, JSON.stringify(userTokens, null, 2))
  } catch (error) {
    console.error('Error saving tokens:', error)
  }
}

// Get user's phone number from message
function getUserId(message) {
  return message.from.replace('@c.us', '')
}

// Get token for a user
function getUserToken(userId) {
  return userTokens[userId] || null
}

// Set token for a user
async function setUserToken(userId, token, userInfo) {
  userTokens[userId] = {
    token,
    user: userInfo,
    loginTime: new Date().toISOString()
  }
  await saveTokens()
}

// Remove token for a user
async function removeUserToken(userId) {
  delete userTokens[userId]
  await saveTokens()
}

const client = new Client()

client.on('qr', qr => {
  qrcode.generate(qr, { small: true })
})

client.on('ready', async () => {
  console.log('Client is ready!')
  await loadTokens()
})

client.on('message', async message => {
  const userId = getUserId(message)
  const messageBody = message.body.trim()

  // Ping command
  if (messageBody === '!ping') {
    await message.reply('pong')
    return
  }

  // Register command: !register <email> <password>
  if (messageBody.startsWith('!register ')) {
    const parts = messageBody.split(' ').slice(1)
    if (parts.length < 2) {
      await message.reply('❌ Uso: !register <email> <password>\nEjemplo: !register usuario@example.com mipassword123')
      return
    }

    const [email, password] = parts

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const json = await res.json()

      if (res.ok && json.success) {
        await message.reply(`✅ Usuario registrado exitosamente!\n📧 Email: ${json.user.email}\n🆔 ID: ${json.user.id}\n\nAhora puedes hacer login con: !login ${email} ${password}`)
      } else {
        await message.reply(`❌ Error: ${json.message || json.error || 'Error desconocido'}`)
      }
    } catch (err) {
      console.error('Registration error:', err)
      await message.reply('❌ Error: No se pudo conectar con la API. ¿Está el servidor corriendo?')
    }
    return
  }

  // Login command: !login <email> <password>
  if (messageBody.startsWith('!login ')) {
    const parts = messageBody.split(' ').slice(1)
    if (parts.length < 2) {
      await message.reply('❌ Uso: !login <email> <password>\nEjemplo: !login usuario@example.com mipassword123')
      return
    }

    const [email, password] = parts

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const json = await res.json()

      if (res.ok && json.success && json.token) {
        await setUserToken(userId, json.token, json.user)
        await message.reply(`✅ Login exitoso!\n📧 Email: ${json.user.email}\n🆔 ID: ${json.user.id}\n🔑 Token guardado\n\nUsa !me para ver tu información`)
      } else {
        await message.reply(`❌ Error de autenticación: ${json.message || json.error || 'Credenciales inválidas'}`)
      }
    } catch (err) {
      console.error('Login error:', err)
      await message.reply('❌ Error: No se pudo conectar con la API. ¿Está el servidor corriendo?')
    }
    return
  }

  // Me command: Show current user info
  if (messageBody === '!me') {
    const tokenData = getUserToken(userId)
    if (tokenData) {
      await message.reply(`👤 Tu información:\n📧 Email: ${tokenData.user.email}\n🆔 ID: ${tokenData.user.id}\n🔑 Autenticado: ✅\n🕐 Login: ${new Date(tokenData.loginTime).toLocaleString()}`)
    } else {
      await message.reply('❌ No estás autenticado. Usa !login <email> <password> para iniciar sesión.')
    }
    return
  }

  // Logout command
  if (messageBody === '!logout') {
    const tokenData = getUserToken(userId)
    if (tokenData) {
      await removeUserToken(userId)
      await message.reply('✅ Sesión cerrada exitosamente')
    } else {
      await message.reply('❌ No hay sesión activa')
    }
    return
  }

  // Help command
  if (messageBody === '!help') {
    const helpText = `🤖 *Comandos disponibles:*\n\n` +
      `*Autenticación:*\n` +
      `!register <email> <password> - Registra un nuevo usuario\n` +
      `!login <email> <password> - Inicia sesión\n` +
      `!me - Muestra tu información de usuario\n` +
      `!logout - Cierra tu sesión\n\n` +
      `*Otros:*\n` +
      `!ping - Prueba de conexión\n` +
      `!dog - Muestra una imagen aleatoria de perro 🔒 (requiere autenticación)\n` +
      `!help - Muestra esta ayuda`
    await message.reply(helpText)
    return
  }

  // Dog command (requires authentication)
  if (messageBody === '!dog') {
    // Check if user is authenticated
    const tokenData = getUserToken(userId)
    if (!tokenData) {
      await message.reply('🔒 Para ver fotos de perros, primero debes registrarte e iniciar sesión.\n\n📝 Usa:\n!register <email> <password> - Para registrarte\n!login <email> <password> - Para iniciar sesión\n\nUsa !help para ver todos los comandos disponibles.')
      return
    }

    try {
      const res = await fetch('https://dog.ceo/api/breeds/image/random')
      const json = await res.json()
      if (json && json.status === 'success' && json.message) {
        // Try to fetch the image and send as media
        try {
          const imageRes = await fetch(json.message)
          const contentType = imageRes.headers.get('content-type') || 'image/jpeg'
          const arrayBuffer = await imageRes.arrayBuffer()
          const base64 = Buffer.from(arrayBuffer).toString('base64')
          // Extract mime subtype for filename
          const ext = contentType.split('/')[1] || 'jpg'
          const media = new MessageMedia(contentType, base64, `dog.${ext}`)
          await message.reply(media)
        } catch (mediaErr) {
          console.warn('Could not send image media, falling back to URL:', mediaErr)
          // Fallback: send the image URL
          await message.reply(json.message)
        }
      } else {
        await message.reply('No dog found right now 😢')
      }
    } catch (err) {
      console.error('Error fetching dog image:', err)
      await message.reply('Error: no pude obtener una imagen de perro ahora mismo.')
    }
    return
  }
})

client.initialize()
