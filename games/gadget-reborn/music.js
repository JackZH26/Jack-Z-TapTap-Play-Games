const tracks = ['cream.mp3', 'soda.mp3', 'midnight.mp3']

export function soundtrack(ctx, master) {
  const music = ctx.createGain()
  music.connect(master)
  music.gain.value = 0.15
  let last,
    round,
    buffer,
    loading,
    source,
    started,
    pool = [],
    enabled = !1,
    offset = 0
  function pick() {
    pool.length || (pool = tracks.slice())
    const choices = pool.filter((name) => name !== last)
    last = choices[Math.floor(Math.random() * choices.length)]
    pool.splice(pool.indexOf(last), 1)
    return last
  }
  function pause() {
    if (source) {
      offset = Math.max(0, ctx.currentTime - started)
      source.onended = null
      source.stop()
      source.disconnect()
      source = null
    }
  }
  async function play() {
    if (enabled && !source && !loading) {
      if (!buffer) {
        const request = new AbortController()
        loading = request
        for (let i = 0; i < tracks.length; i++) {
          try {
            const track = pick()
            const raw = await fetch('packs/' + track, {
              signal: request.signal,
            }).then((r) => {
              if (!r.ok) {
                throw Error('Audio unavailable')
              }
              return r.arrayBuffer()
            })
            const decoded = await ctx.decodeAudioData(raw)
            if (request !== loading) {
              return
            }
            buffer = decoded
            break
          } catch {
            if (request !== loading) {
              return
            }
          }
        }
        loading = null
        if (!buffer || !enabled) {
          return
        }
      }
      source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(music)
      source.onended = () => {
        source.disconnect()
        source = buffer = null
        offset = 0
        play()
      }
      started = ctx.currentTime - offset
      source.start(0, offset)
    }
  }
  return {
    update(on, nextRound) {
      if (round !== nextRound) {
        pause()
        loading?.abort()
        loading = buffer = null
        offset = 0
        round = nextRound
      } else if (enabled === on) {
        return
      }
      enabled = on
      enabled ? play() : pause()
    },
    duck() {
      if (!source) {
        return
      }
      const t = ctx.currentTime
      const volume = music.gain
      volume.cancelScheduledValues(t)
      volume.setTargetAtTime(0.072, t, 0.012)
      volume.setTargetAtTime(0.15, t + 0.21, 0.11)
    },
  }
}
