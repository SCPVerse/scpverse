// The one way to paint with the graphics card in here. Asking whether a shader is ready (COMPILE_STATUS, or drawing with it)
// right after sending it stops the whole page until the card answers: SCP-354 stayed frozen for almost three seconds.
// So the shader is sent, the page goes on, and `ready` is called when the card says that it has finished.
// Whatever shows before that has to be a page that can be read: a plain colour, never an empty place.

type GL = WebGLRenderingContext | WebGL2RenderingContext
const FLAT = 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'

export interface Brush {
  frag: string
  /** Only when the drawing needs one of its own. It gets the corner of the triangle in an attribute called `a`. */
  vert?: string
  /** The program is in use and one triangle covers the canvas: set the uniforms, then gl.drawArrays(gl.TRIANGLES, 0, 3). */
  ready: (program: WebGLProgram) => void
  /** The card refused it: the page stays as it was before. */
  fail?: () => void
}

/** Gives back the undo: call it when the page goes away, and neither `ready` nor `fail` will come. It does not free the context. */
export function brush(gl: GL, { frag, vert = FLAT, ready, fail }: Brush): () => void {
  const later = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null
  const pr = gl.createProgram()!
  const made = ([[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const).map(([type, src]) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(pr, s)
    return s
  })
  gl.linkProgram(pr)
  let timer = 0
  const look = () => {
    // a browser that cannot say waits here, but only after the page has been shown once
    if (later && !gl.isContextLost() && !gl.getProgramParameter(pr, later.COMPLETION_STATUS_KHR)) { timer = window.setTimeout(look, 30); return }
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) console.warn(made.map((s) => gl.getShaderInfoLog(s)).join('\n'), gl.getProgramInfoLog(pr))
      fail?.()
      return
    }
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(pr, 'a')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    ready(pr)
  }
  timer = window.setTimeout(look, 60)
  return () => clearTimeout(timer)
}

/** Gives the graphics card back. A page keeps a context only while it has something to paint. */
export const free = (gl: GL) => { gl.getExtension('WEBGL_lose_context')?.loseContext() }
