const stems = ['gravel-run']

const effects = {
  jump: 0.34,
  land: 0.5,
  carve: 0.26,
  ring: 0.56,
  impact: 0.63,
}

export function createSoundtrack(context, destination) {
  const master = context.createGain(),
    filter = context.createBiquadFilter(),
    send = context.createGain()
  const delay = context.createDelay(0.24),
    echo = context.createGain()
  master.gain.value = 0
  master.connect(destination)
  filter.type = 'lowpass'
  filter.frequency.value = 15500
  filter.connect(master)
  send.connect(delay)
  delay.delayTime.value = 0.115
  delay.connect(echo)
  echo.gain.value = 0
  echo.connect(master)
  const gains = stems.map(() => {
    const g = context.createGain()
    g.gain.value = 0
    g.connect(filter)
    return g
  })
  const buffers = new Map()
  let voices = [],
    offset = 0,
    started = 0,
    active = !1,
    scene = '',
    enabled = !1
  const loaded = Promise.all(
    Object.keys(effects).map(async (name) => {
      try {
        const res = await fetch('./audio/' + name + '.mp3')
        if (!res.ok) {
          return
        }
        buffers.set(name, await context.decodeAudioData(await res.arrayBuffer()))
      } catch {}
    }),
  ).then(sync)
  let stemsPromise = null
  function sync() {
    if (active && enabled && 'running' === context.state) {
      if (!voices.length && stems.every((k) => buffers.has(k))) {
        started = context.currentTime + 0.025
        stems.forEach((k, i) => {
          const s = context.createBufferSource()
          s.buffer = buffers.get(k)
          s.loop = !0
          s.loopEnd = Math.min(48, s.buffer.duration)
          s.connect(gains[i])
          s.start(started, offset % s.loopEnd)
          voices.push(s)
        })
      }
    } else if (voices.length) {
      offset = (offset + Math.max(0, context.currentTime - started)) % 48
      for (const v of voices) {
        v.stop()
      }
      voices = []
    }
  }
  let motor, motorGain
  const harmonics = new Float32Array([0, 0.9, 0.35, 0.5, 0.18, 0.12, 0.19, 0.09])
  const firing = context.createPeriodicWave(new Float32Array(harmonics.length), harmonics)
  return {
    update: function update(on, area, finished) {
      const now = context.currentTime
      active = on && !finished
      if (on !== enabled) {
        enabled = on
        master.gain.cancelScheduledValues(now)
        master.gain.setTargetAtTime(on ? 0.84 : 0, now, 0.012)
      }
      if (scene !== area) {
        scene = area
        const level = 'planet' === area ? 0.42 : 0.52
        gains.forEach((g) => g.gain.setTargetAtTime(level, now, 0.28))
        echo.gain.setTargetAtTime(0.045, now, 0.16)
      }
      sync()
    },
    drive: function drive(on, speed, airborne, tuck) {
      if (!on) {
        if (motor) {
          motor.stop()
          motor.disconnect()
          motorGain.disconnect()
          motor = motorGain = null
        }
        return
      }
      if (!motor) {
        motor = context.createOscillator()
        motor.setPeriodicWave(firing)
        motorGain = context.createGain()
        motorGain.gain.value = 0
        motor.connect(motorGain)
        motorGain.connect(filter)
        motor.start()
      }
      const now = context.currentTime
      const gear = Math.min(3, Math.max(0, Math.floor((speed - 20) / 4)))
      const revs = 75 + 5 * (speed - 20) - 11 * gear + (airborne ? 21 : 0)
      motor.frequency.setTargetAtTime(revs, now, airborne ? 0.065 : 0.15)
      motorGain.gain.setTargetAtTime(tuck ? 0.08 : 0.11, now, 0.055)
    },
    play: function play(name) {
      const buf = buffers.get(name)
      if (!enabled || 'running' !== context.state) {
        return
      }
      if (!buf) {
        if ('ring' === name) {
          const tone = context.createOscillator(),
            gain = context.createGain(),
            now = context.currentTime
          tone.frequency.setValueAtTime(1046.5, now)
          tone.frequency.setValueAtTime(1568, now + 0.055)
          gain.gain.setValueAtTime(0.14, now)
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19)
          tone.connect(gain)
          gain.connect(master)
          tone.onended = () => {
            tone.disconnect()
            gain.disconnect()
          }
          tone.start(now)
          tone.stop(now + 0.2)
        }
        return
      }
      const v = context.createBufferSource(),
        g = context.createGain()
      v.buffer = buf
      g.gain.value = effects[name]
      v.connect(g)
      g.connect(master)
      g.connect(send)
      v.onended = () => {
        v.disconnect()
        g.disconnect()
      }
      v.start()
    },
    loadStems: function loadStems() {
      stemsPromise ||
        stems.every((k) => buffers.has(k)) ||
        (stemsPromise = Promise.all(
          stems.map(async (name) => {
            if (!buffers.has(name)) {
              try {
                const raw = await fetch('./packs/' + name + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null))
                if (!raw) {
                  return
                }
                buffers.set(name, await context.decodeAudioData(raw.slice(0)))
              } catch {}
            }
          }),
        ).then(() => {
          stems.every((k) => buffers.has(k)) || (stemsPromise = null)
          sync()
        }))
    },
    loaded,
  }
}
