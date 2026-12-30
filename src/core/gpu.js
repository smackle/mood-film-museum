// The museum only runs with hardware acceleration. A page cannot switch it on,
// but it can tell when the browser is drawing on the processor instead.
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export function hasHardwareAcceleration() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;

  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !SOFTWARE.test(name);
}
