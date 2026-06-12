/** Convert byte array or Buffer-like object to base64 in the browser */
function bytesToBase64(bytes) {
  if (!bytes || bytes.length === 0) return ''
  const chunkSize = 0x8000
  let binary = ''
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.slice(i, i + chunkSize))
  }
  return btoa(binary)
}

export function formatNumber(value) {
  const number = Number(value || 0)
  if (Number.isNaN(number)) return '0'
  return number.toLocaleString()
}

export function ensureArray(value) {
  if (Array.isArray(value)) return value
  if (value == null) return []
  return [value]
}

/** Resolve a file URL for MongoDB stored files */
export function getFileUrl(file) {
  if (!file) return null
  if (typeof file === 'string') {
    if (file.startsWith('http')) return file
    return null
  }

  if (file.data && file.mimeType) {
    let binaryData = file.data

    if (typeof file.data === 'object') {
      if (file.data.$binary && typeof file.data.$binary === 'string') {
        return `data:${file.mimeType};base64,${file.data.$binary}`
      }
      if (Array.isArray(file.data)) {
        return `data:${file.mimeType};base64,${bytesToBase64(new Uint8Array(file.data))}`
      }
      if (file.data.type === 'Buffer' && Array.isArray(file.data.data)) {
        return `data:${file.mimeType};base64,${bytesToBase64(new Uint8Array(file.data.data))}`
      }
    }

    if (typeof binaryData === 'string') {
      return `data:${file.mimeType};base64,${binaryData}`
    }
  }

  return file.url || null
}

export function sortPaymentsDesc(payments) {
  const safePayments = Array.isArray(payments) ? payments : []
  return [...safePayments].sort((a, b) => {
    const dateDiff = new Date(b.paymentDate) - new Date(a.paymentDate)
    if (dateDiff !== 0) return dateDiff
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  })
}
