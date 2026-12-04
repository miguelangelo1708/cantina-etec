/**
 * middlewares/upload.js
 * Middleware de upload de imagens com Multer.
 * Valida MIME type, extensão e tamanho antes de aceitar o arquivo.
 * Armazena em memória (buffer) para envio direto ao Cloudinary —
 * nenhum arquivo é salvo em disco no servidor.
 *
 * Aceita: jpg, jpeg, png, webp
 * Limite: 5 MB
 * Vídeos: NÃO permitidos
 */

const multer = require('multer')
const path   = require('path')

const MIME_TYPES_PERMITIDOS = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]

const EXTENSOES_PERMITIDAS = ['.jpg', '.jpeg', '.png', '.webp']
const TAMANHO_MAXIMO       = 5 * 1024 * 1024 // 5 MB

/**
 * Rejeita arquivos com MIME type ou extensão inválidos.
 * A dupla verificação impede renomear um arquivo malicioso para .jpg.
 */
function filtrarArquivo(req, file, cb) {
  const mimeValido = MIME_TYPES_PERMITIDOS.includes(file.mimetype)
  const ext        = path.extname(file.originalname).toLowerCase()
  const extValida  = EXTENSOES_PERMITIDAS.includes(ext)

  if (!mimeValido || !extValida) {
    return cb(
      new Error('Tipo de arquivo inválido. Aceitos: jpg, jpeg, png, webp'),
      false
    )
  }

  cb(null, true)
}

const upload = multer({
  storage:    multer.memoryStorage(),
  limits:     { fileSize: TAMANHO_MAXIMO },
  fileFilter: filtrarArquivo,
})

/**
 * Wrapper que trata erros do Multer de forma amigável,
 * convertendo-os em respostas JSON padronizadas.
 * O campo do formulário deve se chamar 'imagem'.
 */
function middlewareUpload(req, res, next) {
  upload.single('imagem')(req, res, err => {
    if (!err) return next()

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ erro: 'Imagem muito grande. Máximo: 5 MB' })
      }
      return res.status(400).json({ erro: `Erro no upload: ${err.message}` })
    }

    return res.status(400).json({ erro: err.message })
  })
}

module.exports = middlewareUpload