// Start both independent decoders during module evaluation, alongside textures.
async function decode(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error("Missing lighting data " + url);
  return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}
export const bakedLighting = Promise.all([
  decode(new URL("./shadows.bin", import.meta.url)),
  decode(new URL("./irradiance.bin", import.meta.url)),
]);

