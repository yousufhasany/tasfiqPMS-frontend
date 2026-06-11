/** Resolve a cloud file URL from metadata object or legacy string path */
export function getFileUrl(file) {
  if (!file) return null
  if (typeof file === 'string') {
    if (file.startsWith('http')) return file
    return null
  }
  return file.url || null
}

export function sortPaymentsDesc(payments) {
  return [...payments].sort((a, b) => {
    const dateDiff = new Date(b.paymentDate) - new Date(a.paymentDate)
    if (dateDiff !== 0) return dateDiff
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  })
}
