/**
 * config/cloudinary.js
 * Configuração da conexão com o Cloudinary.
 * As credenciais são lidas do .env — nunca hardcodadas.
 * Importado pelo uploadService para enviar imagens.
 */

const cloudinary = require('cloudinary').v2

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true, // sempre HTTPS
})

module.exports = cloudinary