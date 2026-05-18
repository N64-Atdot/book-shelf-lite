import { useEffect, useCallback } from 'react'
import { useBarcodeScanner, SCAN_AREA } from '../../hooks/useBarcodeScanner'

interface Props {
  onDetected: (isbn: string) => void
  onClose: () => void
}

export function BarcodeScannerModal({ onDetected, onClose }: Props) {
  const handleDetect = useCallback((isbn: string) => {
    onDetected(isbn)
    onClose()
  }, [onDetected, onClose])

  const { videoRef, error, isScanning, start, stop } = useBarcodeScanner(handleDetect)

  useEffect(() => {
    void start()
    return stop
  }, [start, stop])

  const handleClose = () => {
    stop()
    onClose()
  }

  return (
    <div style={styles.overlay} onClick={handleClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <span style={styles.title}>バーコードをスキャン</span>
          <button style={styles.closeButton} onClick={handleClose}>
            ✕
          </button>
        </div>

        <div style={styles.videoWrapper}>
          <video
            ref={videoRef}
            style={styles.video}
            muted
            playsInline
          />
          <div
            style={{
              position: 'absolute',
              left: `${SCAN_AREA.x * 100}%`,
              top: `${SCAN_AREA.y * 100}%`,
              width: `${SCAN_AREA.width * 100}%`,
              height: `${SCAN_AREA.height * 100}%`,
              boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.45)',
              border: '2px solid rgba(255, 255, 255, 0.85)',
              borderRadius: 4,
              pointerEvents: 'none',
            }}
          />
          {!isScanning && !error && (
            <div style={styles.placeholder}>カメラを起動中...</div>
          )}
        </div>

        {error ? (
          <p style={styles.error}>{error}</p>
        ) : (
          <p style={styles.hint}>本の裏表紙のバーコードをカメラに向けてください</p>
        )}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    width: '100%',
    maxWidth: 480,
    margin: '0 16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 600,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: 18,
    color: '#666',
    padding: '0 4px',
  },
  videoWrapper: {
    position: 'relative',
    width: '100%',
    aspectRatio: '4/3',
    backgroundColor: '#000',
    borderRadius: 4,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholder: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: 14,
  },
  hint: {
    marginTop: 12,
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
  },
  error: {
    marginTop: 12,
    fontSize: 13,
    color: '#ef4444',
    textAlign: 'center',
  },
}
