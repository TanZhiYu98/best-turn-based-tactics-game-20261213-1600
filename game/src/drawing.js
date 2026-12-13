import { PALETTE as P } from './config.js'

export function shape(c, d, fill, edge, width = 1.5) {
  const path = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(path)
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.stroke(path)
  }
}

export function rect(c, x, y, w, h, fill, edge, width = 1) {
  if (fill) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.strokeRect(x, y, w, h)
  }
}

export function oval(c, x, y, rx, ry, fill, edge, width = 1) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}

export function glow(c, x, y, radius, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  rect(c, x - radius, y - radius, radius * 2, radius * 2, g)
}

export function wash(c, y, h, top, bottom) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, top)
  g.addColorStop(1, bottom)
  return g
}

export function label(c, words, x, y, size, color = P.ivory, style = '', align = 'left', maxWidth = 1200) {
  const family = style.includes('title') ? '"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif'
    : '"Trebuchet MS","Segoe UI",sans-serif'
  c.font = (style ? 'bold ' : '') + size + 'px ' + family
  c.textBaseline = 'middle'
  c.textAlign = align
  c.fillStyle = color
  c.fillText(words, x, y, maxWidth)
}

export function diamond(c, x, y, radius, fill, edge) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.PI / 4)
  const r = radius * Math.SQRT1_2
  rect(c, -r, -r, r * 2, r * 2, fill, edge, 1.5)
  c.restore()
}
