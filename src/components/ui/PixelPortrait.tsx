import { useEffect, useRef } from 'react'
import { GAME_PALETTE } from '../../core/palette'

export function PixelPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.imageSmoothingEnabled = false
    const pixel = (x: number, y: number, width: number, height: number, color: string) => {
      context.fillStyle = color
      context.fillRect(x * 3, y * 3, width * 3, height * 3)
    }

    pixel(0, 0, 32, 40, GAME_PALETTE.wine)
    // Hard-edged helmet silhouette.
    pixel(10, 2, 12, 1, GAME_PALETTE.ink)
    pixel(7, 3, 18, 1, GAME_PALETTE.ink)
    pixel(5, 4, 22, 1, GAME_PALETTE.ink)
    pixel(4, 5, 24, 14, GAME_PALETTE.ink)
    pixel(5, 19, 22, 2, GAME_PALETTE.ink)
    pixel(8, 21, 16, 2, GAME_PALETTE.ink)
    pixel(11, 23, 10, 1, GAME_PALETTE.ink)
    pixel(7, 4, 18, 1, GAME_PALETTE.pink)
    pixel(5, 5, 22, 14, GAME_PALETTE.cyan)
    pixel(6, 19, 20, 1, GAME_PALETTE.sea)
    pixel(9, 20, 14, 1, GAME_PALETTE.pink)
    // Face and visor in chunky pixels.
    pixel(9, 7, 14, 9, '#d49a6b')
    pixel(8, 8, 16, 7, '#f0bc7b')
    pixel(9, 10, 3, 2, GAME_PALETTE.ink)
    pixel(20, 10, 3, 2, GAME_PALETTE.ink)
    pixel(15, 12, 3, 1, '#9a573a')
    pixel(8, 6, 16, 1, GAME_PALETTE.cyan)
    pixel(4, 10, 2, 5, GAME_PALETTE.pink)
    pixel(26, 10, 2, 5, GAME_PALETTE.pink)
    pixel(14, 22, 4, 3, '#ddaa76')
    // Suit, bright chest plate and chunky shoulders.
    pixel(12, 24, 8, 2, GAME_PALETTE.ink)
    pixel(8, 25, 16, 2, GAME_PALETTE.ink)
    pixel(5, 27, 22, 7, GAME_PALETTE.ink)
    pixel(7, 26, 18, 2, GAME_PALETTE.teal)
    pixel(5, 28, 22, 6, GAME_PALETTE.sea)
    pixel(2, 29, 5, 5, GAME_PALETTE.ink)
    pixel(25, 29, 5, 5, GAME_PALETTE.ink)
    pixel(3, 30, 4, 3, GAME_PALETTE.pink)
    pixel(25, 30, 4, 3, GAME_PALETTE.pink)
    pixel(12, 27, 8, 6, GAME_PALETTE.cyan)
    pixel(14, 29, 4, 2, GAME_PALETTE.pink)
    pixel(8, 34, 16, 2, GAME_PALETTE.ink)
    pixel(10, 36, 5, 3, GAME_PALETTE.deepTeal)
    pixel(17, 36, 5, 3, GAME_PALETTE.deepTeal)
    pixel(9, 39, 6, 1, GAME_PALETTE.pink)
    pixel(17, 39, 6, 1, GAME_PALETTE.pink)
  }, [])

  return <canvas ref={canvasRef} width={96} height={120} className="pixel-max-portrait" role="img" aria-label="Пиксельный портрет Макса в скафандре" />
}
