/**
 * services/uploadService.js
 * Responsável por enviar imagens ao Cloudinary usando o buffer
 * recebido pelo Multer. Retorna a URL segura (HTTPS) do arquivo.
 * Converte automaticamente para WebP e limita a 1200px de largura.
 */

const cloudinary = require('../config/cloudinary')

/**
 * Envia um buffer de imagem ao Cloudinary.
 *
 * @param {Buffer} buffer - Buffer do arquivo (req.file.buffer)
 * @param {string} pasta  - Pasta no Cloudinary
 * @returns {Promise<string>} URL segura da imagem
 */
async function enviarImagem(buffer, pasta = 'cantina/comentarios') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder:          pasta,
        resource_type:   'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [
          { width: 1200, crop: 'limit' },
          { format: 'webp', quality: 'auto:good' },
        ],
      },
      (error, resultado) => {
        if (error) return reject(new Error(`Cloudinary: ${error.message}`))
        resolve(resultado.secure_url)
      }
    )
    stream.end(buffer)
  })
}

/**
 * Remove uma imagem do Cloudinary pelo public_id.
 * Chamado quando um comentário com imagem é apagado.
 *
 * @param {string} publicId - ID público da imagem no Cloudinary
 */
async function removerImagem(publicId) {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (err) {
    console.error('[CLOUDINARY] Falha ao remover imagem:', err.message)
  }
}

module.exports = { enviarImagem, removerImagem }