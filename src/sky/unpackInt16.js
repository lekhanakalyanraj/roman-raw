/**
 * Fetch a packed file of 16-bit numbers. The low bytes are stored first, then the high bytes,
 * and the whole file is compressed, which makes it much smaller.
 */
export async function fetchInt16(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Missing data file ${url}`);
  const unpacked = response.body.pipeThrough(new DecompressionStream('deflate'));
  const bytes = new Uint8Array(await new Response(unpacked).arrayBuffer());
  const count = bytes.length / 2;
  const numbers = new Int16Array(count);
  for (let i = 0; i < count; i++) numbers[i] = bytes[i] | (bytes[i + count] << 8);
  return numbers;
}
