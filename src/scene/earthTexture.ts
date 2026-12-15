import * as THREE from 'three'
import { geoEquirectangular, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import land50 from 'world-atlas/land-50m.json'
import { CITIES } from './stations'

/**
 * Draws the globe surface at runtime, so there are no image textures to ship.
 * Red holds land, green holds the coastline glow and blue holds city lights.
 */
export function makeEarthTexture(width: number) {
  const height = width / 2
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)

  const topo = land50 as unknown as Topology<{ land: GeometryCollection }>
  const land = feature(topo, topo.objects.land)
  const projection = geoEquirectangular().scale(width / (2 * Math.PI)).translate([width / 2, height / 2]).precision(0.1)
  const path = new Path2D(geoPath(projection)(land) ?? '')

  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = '#f00'
  ctx.fill(path)

  ctx.lineJoin = 'round'
  const px = width / 4096
  for (const [w, a] of [[26, 0.05], [17, 0.07], [10, 0.1], [5.5, 0.16], [2, 0.6]]) {
    ctx.lineWidth = w * px
    ctx.strokeStyle = `rgba(0,255,0,${a})`
    ctx.stroke(path)
  }

  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const spot = (x: number, y: number, r: number, stretch: number, a: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(stretch, 1)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, `rgba(0,0,255,${a})`)
    g.addColorStop(0.3, `rgba(0,0,255,${a * 0.3})`)
    g.addColorStop(1, 'rgba(0,0,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(-r, -r, r * 2, r * 2)
    ctx.restore()
  }
  for (const [lat, lon, weight] of CITIES) {
    const x = ((lon + 180) / 360) * width, y = ((90 - lat) / 180) * height
    const stretch = 1 / Math.cos((lat * Math.PI) / 180)
    spot(x, y, 7 * weight * px, stretch, 0.75)
    for (let i = 0; i < weight * 14; i++) {
      const d = Math.pow(rand(), 1.6) * 17 * weight * px, t = rand() * Math.PI * 2
      spot(x + Math.cos(t) * d * stretch, y + Math.sin(t) * d, (1.6 + rand() * 1.8) * px, stretch, 0.4 + rand() * 0.5)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.NoColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.anisotropy = 8
  return tex
}
