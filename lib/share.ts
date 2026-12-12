import { Capacitor } from '@capacitor/core'

const blobToBase64 = (b: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',')[1] ?? '')
  r.onerror = () => reject(r.error)
  r.readAsDataURL(b)
})

/**
 * Save or share a file. In the native app (iOS/Android) blob downloads don't work inside the WebView,
 * so we write the file to the cache and open the system share sheet ("Save to Files", AirDrop, email…).
 * In a browser we use a normal download link.
 */
export async function saveFile(name: string, blob: Blob): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
    const written = await Filesystem.writeFile({ path: name, data: await blobToBase64(blob), directory: Directory.Cache })
    await Share.share({ title: name, url: written.uri })
    return
  }
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
