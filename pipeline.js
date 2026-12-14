import { WebGLRenderer } from "three";
import { graphics, quality } from "./graphics.js";

export let renderer, compatible;
export let densityDivisor = 1;

export function checkSelection() {
  const gl = renderer.getContext();
  const limit = gl.getParameter(gl.MAX_3D_TEXTURE_SIZE);
  if (gl.isContextLost()) throw Error("Graphics context lost.");
  if (limit < 224)
    throw Error("The lighting volume requires 224 cells per axis.");
  if (graphics.renderer === "HDR") {
    if (
      !renderer.extensions.has("EXT_color_buffer_float") &&
      !renderer.extensions.has("EXT_color_buffer_half_float")
    )
      throw Error("HDR colour buffers are unavailable. Select Very Low.");
    if (limit < 576)
      throw Error(
        "Full lighting exceeds the 3D texture limit. Select Very Low.",
      );
  }
  const max = Math.min(
    renderer.capabilities.maxTextureSize,
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  );
  if (quality("shadows", [4096, 2048, 1024, 512]) > max)
    throw Error("Selected shadows exceed the GPU limit. Select Very Low.");
}

export function prepare() {
  try {
    renderer = new WebGLRenderer({ powerPreference: "high-performance" });
  } catch {
    throw Error(
      "Unable to create a WebGL 2 context. Check browser support or free graphics memory and retry.",
    );
  }
  checkSelection();
  compatible = graphics.renderer === "Compatible";
  if (compatible) {
    const gl = renderer.getContext();
    densityDivisor = gl.getParameter(gl.MAX_3D_TEXTURE_SIZE) >= 288 ? 2 : 4;
  }
}
