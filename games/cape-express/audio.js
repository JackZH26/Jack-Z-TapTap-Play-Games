const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

export class RailAudio {
  constructor(ctx, output) {
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 1.35
    this.master.connect(output)
    this.music = ctx.createGain()
    this.music.connect(this.master)
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 6200
    this.filter.connect(this.music)
    this.echo = ctx.createDelay(0.5)
    this.echo.delayTime.value = 0.155
    this.wet = ctx.createGain()
    this.wet.gain.value = 0.05
    this.echo.connect(this.wet).connect(this.music)
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const samples = this.noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) {
      samples[i] = 2 * Math.random() - 1
    }
    this.piano = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, 0.47, 0.21, 0.09, 0.04]))
    this.on = !1
    this.trackOffset = 0
    this.trackGain = ctx.createGain()
    this.trackGain.gain.value = 0.36
    this.trackGain.connect(this.filter)
    fetch(new URL('./horizon.m4a', import.meta.url))
      .then((response) => {
        if (!response.ok) {
          throw Error('score unavailable')
        }
        return response.arrayBuffer()
      })
      .then((bytes) => ctx.decodeAudioData(bytes))
      .then((buffer) => {
        this.track = buffer
        this.syncTrack()
      })
      .catch(() => {})
    this.lastJoint = -1
    this.pass = -1
  }
  syncTrack() {
    if (this.on && this.track && !this.source) {
      this.source = this.ctx.createBufferSource()
      this.source.buffer = this.track
      this.source.loop = !0
      this.source.connect(this.trackGain)
      this.trackStarted = this.ctx.currentTime
      this.source.start(0, this.trackOffset)
    } else if (!this.on && this.source) {
      this.trackOffset = (this.trackOffset + this.ctx.currentTime - this.trackStarted) % this.track.duration
      this.source.stop()
      this.source.disconnect()
      this.source = null
    }
  }
  gate(on, audible) {
    if (this.audible !== audible) {
      this.audible = audible
      this.master.gain.setTargetAtTime(audible ? 1.35 : 0, this.ctx.currentTime, 0.015)
    }
    if (this.on !== on) {
      this.on = on
      this.music.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.025)
      this.syncTrack()
    }
  }
  voice(f, t, d, level, shape, attack = 0.012, to, fx = !1) {
    const c = this.ctx,
      o = c.createOscillator(),
      g = c.createGain()
    'string' === typeof shape ? (o.type = shape) : o.setPeriodicWave(shape)
    o.frequency.setValueAtTime(f, t)
    to && o.frequency.exponentialRampToValueAtTime(to, t + d)
    g.gain.setValueAtTime(0.00001, t)
    g.gain.exponentialRampToValueAtTime(level, t + attack)
    g.gain.exponentialRampToValueAtTime(0.00001, t + d)
    o.connect(g)
    g.connect(fx ? this.master : this.filter)
    g.connect(this.echo)
    o.start(t)
    o.stop(t + d + 0.02)
    o.onended = () => {
      o.disconnect()
      g.disconnect()
    }
  }
  noiseHit(t, d, level, f, to) {
    const c = this.ctx,
      src = c.createBufferSource(),
      bp = c.createBiquadFilter(),
      g = c.createGain()
    src.buffer = this.noise
    bp.type = 'bandpass'
    bp.Q.value = 0.8
    bp.frequency.setValueAtTime(f, t)
    bp.frequency.exponentialRampToValueAtTime(to, t + d)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + Math.min(0.29 * d, 0.16))
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    src.connect(bp).connect(g)
    g.connect(this.master)
    g.connect(this.echo)
    src.start(t)
    src.stop(t + d)
    src.onended = () => {
      src.disconnect()
      bp.disconnect()
      g.disconnect()
    }
  }
  excursion(prev, next, t = this.ctx.currentTime + 0.006) {
    const crossed = (interval) => Math.floor(next / interval) !== Math.floor(prev / interval)
    ;(next < 3.6 || (next >= 6.8 && next < 10.2)) && crossed(0.8) && this.effect('crossing', t)
    prev < 5.81 && next >= 5.81 && this.effect('pass', t)
    if (next >= 15.2 && crossed(2.8)) {
      const surf = next < 20 ? 0.115 : 0.038
      this.noiseHit(t, 2.56, surf, 1430, 377)
      this.noiseHit(t + 0.118, 1.62, 0.58 * surf, 3780, 760)
    }
    if ((next < 15.2 || next >= 20) && crossed(0.62)) {
      const level = next < 15.2 ? 0.067 : 0.031
      this.noiseHit(t, 0.094, level, 649, 216)
      this.noiseHit(t + 0.101, 0.074, 0.64 * level, 831, 374)
    }
  }
  effect(kind, t = this.ctx.currentTime + 0.006) {
    if ('select' === kind || 'cancel' === kind) {
      this.noiseHit(t, 0.024, 0.18, 3600, 1450)
      const notes = 'select' === kind ? [81, 86] : [81, 74]
      notes.forEach((m, i) => this.voice(hz(m), t + 0.043 * i, 0.18, 0.12, this.piano, 0.003, void 0, !0))
      return
    }
    if ('stop' !== kind) {
      if ('points' !== kind) {
        if ('collision' !== kind) {
          if ('whistle' !== kind) {
            if ('crossing' !== kind) {
              if ('pass' !== kind) {
                ;(
                  ({
                    start: [62, 69],
                    bell: [86, 90, 93],
                    green: [83, 90],
                    slow: [74, 69],
                    station: [74, 78, 81, 86],
                  })[kind] || []
                ).forEach((m, i) => this.voice(hz(m), t + 0.085 * i, 0.28, 0.1, this.piano, 0.008, void 0, !0))
              } else {
                this.noiseHit(t, 0.94, 0.34, 680, 2550)
                this.voice(254, t, 0.85, 0.094, 'triangle', 0.14, 162, !0)
              }
            } else {
              for (const dt of [0, 0.38]) {
                this.voice(891, t + dt, 0.24, 0.032, 'sine', 0.006, 887, !0)
                this.voice(1580, t + dt, 0.19, 0.012, 'sine', 0.006, 1574, !0)
              }
            }
          } else {
            for (const freq of [370, 466, 554]) {
              this.voice(freq, t, 0.52, 0.048, 'triangle', 0.035, 0.969 * freq, !0)
            }
          }
        } else {
          this.noiseHit(t, 0.55, 0.32, 1800, 145)
          this.voice(120, t, 0.68, 0.25, 'sine', 0.012, 40, !0)
        }
      } else {
        for (const offset of [0, 0.075]) {
          this.noiseHit(t + offset, 0.075, 0.17, 2600, 900)
          this.voice(167, t + offset, 0.1, 0.12, 'triangle', 0.002, 79, !0)
        }
      }
    } else {
      this.voice(280, t, 0.1, 0.095, 'triangle', 0.003, 143, !0)
    }
  }
  update(meters, section, station) {
    if (!this.on || 'running' !== this.ctx.state) {
      return
    }
    const t = this.ctx.currentTime,
      night = 2 === section.theme
    if (this.station !== station || this.night !== night) {
      this.station = station
      this.night = night
      this.wet.gain.setTargetAtTime(station ? 0.3 : 0.065, t, 0.2)
      this.filter.frequency.setTargetAtTime(station ? 2100 : night ? 3800 : 5900, t, 0.2)
    }
    const joint = Math.floor(meters / 8.7)
    if (joint !== this.lastJoint) {
      this.lastJoint = joint
      for (const o of [0, 0.078]) {
        this.noiseHit(t + o, 0.052, station ? 0.094 : 0.058, 1850, 620)
      }
    }
    const local = meters - 144 * section.i
    if (section.train && local >= section.barrier - 7 && local < section.barrier + 6 && this.pass !== section.i) {
      this.pass = section.i
      this.effect('pass')
    }
  }
}
