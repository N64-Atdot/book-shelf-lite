import { useRef, useState, useCallback } from 'react'
import { readBarcodes } from 'zxing-wasm/reader'

// スキャン枠の位置・サイズ（映像全体に対する比率）
// BarcodeScannerModal の視覚オーバーレイと共有する
export const SCAN_AREA = {
  x: 0.05,
  y: 0.25,
  width: 0.9,
  height: 0.5,
} as const

interface UseBarcodeScanner {
  videoRef: React.RefObject<HTMLVideoElement | null>
  error: string | null
  isScanning: boolean
  start: () => Promise<void>
  stop: () => void
}

function isIsbn13(text: string): boolean {
  return /^97[89]\d{10}$/.test(text)
}

/**
 * くっきり化: トーン正規化
 * 最暗ピクセルを黒(0)、輝度128以上のピクセルの平均を白(255)として
 * 階調を線形伸張する。
 * 参考: https://qiita.com/Teramonte4/items/83c4de7275245ded4fcc
 */
function applyKukkiri(data: Uint8ClampedArray): void {
  let blackness = 255
  let whitenessSum = 0
  let whitenessCount = 0

  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3
    if (avg < blackness) blackness = avg
    if (avg >= 128) {
      whitenessSum += avg
      whitenessCount++
    }
  }

  const whiteness = whitenessCount > 0 ? whitenessSum / whitenessCount : 255
  if (whiteness <= blackness) return

  const step = 255 / (whiteness - blackness)
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - blackness) * step)))
    }
  }
}

/**
 * はっきり化: 閾値コントラスト強調
 * 輝度範囲を3等分し、下1/3より暗いピクセルを純黒(0)、
 * 上1/3より明るいピクセルを純白(255)、中間を線形伸張する。
 * 参考: https://qiita.com/Teramonte4/items/83c4de7275245ded4fcc
 */
function applyHakkiri(data: Uint8ClampedArray): void {
  let min = 255
  let max = 0

  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3
    if (avg < min) min = avg
    if (avg > max) max = avg
  }

  const range = max - min
  if (range === 0) return

  const lower = min + range / 3
  const upper = max - range / 3
  const mid = upper - lower

  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const v = data[i + c]
      let newVal: number
      if (v <= lower) {
        newVal = 0
      } else if (v >= upper) {
        newVal = 255
      } else {
        newVal = ((v - lower) / mid) * 255
      }
      data[i + c] = Math.max(0, Math.min(255, Math.round(newVal)))
    }
  }
}

export function useBarcodeScanner(onDetected: (isbn: string) => void): UseBarcodeScanner {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number>(0)
  const detectedRef = useRef(false)
  const frameCountRef = useRef(0)

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    rafRef.current = 0

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    detectedRef.current = false
    setIsScanning(false)
  }, [])

  const start = useCallback(async () => {
    setError(null)
    detectedRef.current = false

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      })
    } catch (e) {
      const name = e instanceof Error ? e.name : ''
      if (name === 'NotAllowedError') {
        setError('カメラへのアクセスが拒否されました。ブラウザの設定を確認してください。')
      } else if (name === 'NotFoundError') {
        setError('カメラが見つかりませんでした。')
      } else {
        setError('カメラの起動に失敗しました。')
      }
      return
    }

    streamRef.current = stream

    const video = videoRef.current
    if (video) {
      video.srcObject = stream
      try {
        await video.play()
      } catch {
        // AbortError など一部ブラウザで発生するが映像は表示されるため無視する
      }
    }

    setIsScanning(true)

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    const decode = () => {
      void (async () => {
        const v = videoRef.current
        if (!v || detectedRef.current || !ctx) return

        frameCountRef.current = (frameCountRef.current + 1) % 2
        if (frameCountRef.current !== 0) {
          rafRef.current = requestAnimationFrame(decode)
          return
        }

        if (v.readyState >= 2 && v.videoWidth > 0) {
          const vw = v.videoWidth
          const vh = v.videoHeight
          const sx = Math.floor(SCAN_AREA.x * vw)
          const sy = Math.floor(SCAN_AREA.y * vh)
          const sw = Math.floor(SCAN_AREA.width * vw)
          const sh = Math.floor(SCAN_AREA.height * vh)

          const tw = 640
          const th = Math.round(sh * (tw / sw))
          canvas.width = tw
          canvas.height = th
          ctx.drawImage(v, sx, sy, sw, sh, 0, 0, tw, th)

          const imageData = ctx.getImageData(0, 0, tw, th)
          applyKukkiri(imageData.data)
          applyHakkiri(imageData.data)

          try {
            const results = await readBarcodes(imageData, {
              formats: ['EAN-13'],
              tryHarder: true,
            })

            // stop() が await 中に呼ばれた場合は中断する
            if (!streamRef.current) return

            for (const result of results) {
              if (result.isValid && isIsbn13(result.text) && !detectedRef.current) {
                detectedRef.current = true
                stop()
                onDetected(result.text)
                return
              }
            }
          } catch {
            // ignore, retry next frame
          }
        }

        if (!detectedRef.current) {
          rafRef.current = requestAnimationFrame(decode)
        }
      })()
    }

    rafRef.current = requestAnimationFrame(decode)
  }, [onDetected, stop])

  return { videoRef, error, isScanning, start, stop }
}
