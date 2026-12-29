function clipUrl(name) {
  return './packs/parade/' + name + '.mp3'
}

export async function decoded(ctx, name, { signal } = {}) {
  const res = await fetch(clipUrl(name), {
    signal,
  })
  if (!res.ok) {
    throw Error('Audio unavailable')
  }
  const samples = await res.arrayBuffer()
  if (signal?.aborted) {
    throw new DOMException('Paused', 'AbortError')
  }
  return ctx.decodeAudioData(samples)
}
