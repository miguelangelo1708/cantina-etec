/**
 * utils/textFilter.js
 * Sistema de filtragem de texto com pontuação de toxicidade.
 *
 * Detecta:
 *   - palavrões e variações disfarçadas (l33t speak)
 *   - caps excessivo
 *   - repetição exagerada de caracteres
 *   - links suspeitos / encurtadores
 *   - texto muito curto sem conteúdo
 *
 * Score:
 *   palavrão detectado  → +3
 *   link suspeito       → +3
 *   texto muito curto   → +2
 *   caps excessivo      → +1
 *   repetição exagerada → +1
 *
 * Status pelo score:
 *   0–2 → visivel  (aprovado automaticamente)
 *   3–4 → pendente (aguarda revisão humana)
 *   5+  → recusado (bloqueado automaticamente)
 */

const leoProfanity = require('leo-profanity')

// Palavras ofensivas em português
const PALAVRAS_OFENSIVAS = [
  'idiota', 'imbecil', 'burro', 'retardado', 'cretino',
  'vagabundo', 'safado', 'nojento', 'inutil', 'lixo',
  'ridículo', 'ridiculamente', 'horrivel',
]

// CORRIGIDO: leo-profanity v1.8.0 só garante o dicionário 'en'.
// Carregar 'pt' causaria erro na inicialização do servidor.
// Solução: carrega inglês e adiciona as palavras portuguesas manualmente.
leoProfanity.loadDictionary('en')
leoProfanity.add(PALAVRAS_OFENSIVAS)

// Caracteres comuns usados para disfarçar palavrões
const SUBSTITUICOES = {
  '4': 'a', '@': 'a', '3': 'e', '1': 'i', '!': 'i',
  '0': 'o', '5': 's', '$': 's', '7': 't', '+': 't',
}

// Encurtadores de URL bloqueados
const DOMINIOS_SUSPEITOS = [
  'bit.ly', 'tinyurl.com', 'goo.gl', 'ow.ly', 't.co',
  'shorturl.at', 'rebrand.ly', 'cutt.ly',
]

/**
 * Remove acentos, converte para minúsculas e substitui
 * caracteres comuns usados para disfarçar palavrões.
 */
function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split('')
    .map(c => SUBSTITUICOES[c] ?? c)
    .join('')
}

/**
 * Caps excessivo: mais de 50% das letras em maiúsculo,
 * em textos com mais de 10 caracteres.
 */
function detectarCapsExcessivo(texto) {
  if (texto.length < 10) return false
  const letras = texto.replace(/[^a-zA-Z]/g, '')
  if (letras.length === 0) return false
  const maiusculas = letras.replace(/[^A-Z]/g, '').length
  return maiusculas / letras.length > 0.5
}

/**
 * Repetição exagerada: mesmo caractere 4+ vezes seguidas.
 * Ex: "bommmmm", "aaaaaaaa"
 */
function detectarRepeticao(texto) {
  return /(.)\1{3,}/.test(texto)
}

/**
 * Links suspeitos: qualquer URL HTTP ou domínio encurtador.
 */
function detectarLinksSpam(texto) {
  const temLink = /https?:\/\//i.test(texto)
  const temDominioSuspeito = DOMINIOS_SUSPEITOS.some(d =>
    texto.toLowerCase().includes(d)
  )
  return temLink || temDominioSuspeito
}

/**
 * Palavrões: verifica via leo-profanity (inglês + palavras PT adicionadas),
 * sobre o texto normalizado para capturar variações disfarçadas.
 */
function detectarPalavroes(textoNormalizado) {
  return leoProfanity.check(textoNormalizado)
}

/**
 * Calcula o score de toxicidade do texto.
 * Retorna o score numérico e lista de motivos detectados.
 */
function calcularScore(texto) {
  const normalizado = normalizarTexto(texto)
  let score = 0
  const motivos = []

  if (detectarPalavroes(normalizado)) {
    score += 3
    motivos.push('palavrao_detectado')
  }

  if (detectarLinksSpam(texto)) {
    score += 3
    motivos.push('link_suspeito')
  }

  const textoLimpo = texto.replace(/\s/g, '')
  if (textoLimpo.length < 3) {
    score += 2
    motivos.push('texto_muito_curto')
  }

  if (detectarCapsExcessivo(texto)) {
    score += 1
    motivos.push('caps_excessivo')
  }

  if (detectarRepeticao(texto)) {
    score += 1
    motivos.push('repeticao_exagerada')
  }

  return { score, motivos }
}

/**
 * Converte o score numérico em status de moderação.
 */
function resolverStatus(score) {
  if (score <= 2) return 'visivel'
  if (score <= 4) return 'pendente'
  return 'recusado'
}

module.exports = { calcularScore, resolverStatus, normalizarTexto }