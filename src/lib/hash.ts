/**
 * Calcula el SHA-256 (hex) sobre el contenido real del archivo.
 * Único comportamiento "real" de la demo: alimenta el control anti-duplicado.
 */
export async function sha256(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
