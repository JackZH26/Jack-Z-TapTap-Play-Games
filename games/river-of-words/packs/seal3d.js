(() => {
  var ln = 0, Me = 1, $e = 2, bn = 100, Yo = 101, Zo = 102, Ko = 200, Qo = 201, jo = 202, tl = 203, Is = 204, Ps = 205, el = 206, nl = 207, il = 208, sl = 209, rl = 210, al = 211, ol = 212, ll = 213, cl = 214, tr = 0, er = 1, nr = 2, kn = 3, ir = 4, sr = 5, rr = 6, ar = 7;
  var Ls = 1e3, Sn = 1001, Ds = 1002, Fe = 1003, vl = 1004;
  var es = 1005;
  var He = 1006, cr = 1007;
  var Rn = 1008;
  var Xe = 1009, xi = 1012, In = 1014, Ke = 1015, vi = 1016, yi = 1020, Oe = 1023, hi = 1026, Mi = 1027;
  var ns = 33776, is = 33777, ss = 33778, rs = 33779;
  var ge = 'srgb', Vn = 'srgb-linear', Ui = 'linear', qt = 'srgb';
  var Bn = 7680;
  var bl = 512, El = 513, Tl = 514, Za = 515, Al = 516, wl = 517, Cl = 518, Rl = 519;
  var Ve = 2e3;
  var cn = class {
    addEventListener(t, e) {
      void 0 === this._listeners && (this._listeners = {});
      let n = this._listeners;
      void 0 === n[t] && (n[t] = []), -1 === n[t].indexOf(e) && n[t].push(e);
    }
    hasEventListener(t, e) {
      let n = this._listeners;
      return void 0 !== n && void 0 !== n[t] && -1 !== n[t].indexOf(e);
    }
    removeEventListener(t, e) {
      let n = this._listeners;
      if (void 0 === n) {
        return;
      }
      let s = n[t];
      if (void 0 !== s) {
        let r = s.indexOf(e);
        -1 !== r && s.splice(r, 1);
      }
    }
    dispatchEvent(t) {
      let e = this._listeners;
      if (void 0 === e) {
        return;
      }
      let n = e[t.type];
      if (void 0 !== n) {
        t.target = this;
        let s = n.slice(0);
        for (let r = 0, a = s.length; r < a; r++) {
          s[r].call(this, t);
        }
        t.target = null;
      }
    }
  }, pe = [ '00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '0a', '0b', '0c', '0d', '0e', '0f', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '1a', '1b', '1c', '1d', '1e', '1f', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '2a', '2b', '2c', '2d', '2e', '2f', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '3a', '3b', '3c', '3d', '3e', '3f', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '4a', '4b', '4c', '4d', '4e', '4f', '50', '51', '52', '53', '54', '55', '56', '57', '58', '59', '5a', '5b', '5c', '5d', '5e', '5f', '60', '61', '62', '63', '64', '65', '66', '67', '68', '69', '6a', '6b', '6c', '6d', '6e', '6f', '70', '71', '72', '73', '74', '75', '76', '77', '78', '79', '7a', '7b', '7c', '7d', '7e', '7f', '80', '81', '82', '83', '84', '85', '86', '87', '88', '89', '8a', '8b', '8c', '8d', '8e', '8f', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99', '9a', '9b', '9c', '9d', '9e', '9f', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'aa', 'ab', 'ac', 'ad', 'ae', 'af', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'ba', 'bb', 'bc', 'bd', 'be', 'bf', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'ca', 'cb', 'cc', 'cd', 'ce', 'cf', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'da', 'db', 'dc', 'dd', 'de', 'df', 'e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'ea', 'eb', 'ec', 'ed', 'ee', 'ef', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'fa', 'fb', 'fc', 'fd', 'fe', 'ff' ];
  var ta = Math.PI / 180, Ns = 180 / Math.PI;
  function as() {
    let i = 4294967295 * Math.random() | 0, t = 4294967295 * Math.random() | 0, e = 4294967295 * Math.random() | 0, n = 4294967295 * Math.random() | 0;
    return (pe[255 & i] + pe[i >> 8 & 255] + pe[i >> 16 & 255] + pe[i >> 24 & 255] + '-' + pe[255 & t] + pe[t >> 8 & 255] + '-' + pe[t >> 16 & 15 | 64] + pe[t >> 24 & 255] + '-' + pe[63 & e | 128] + pe[e >> 8 & 255] + '-' + pe[e >> 16 & 255] + pe[e >> 24 & 255] + pe[255 & n] + pe[n >> 8 & 255] + pe[n >> 16 & 255] + pe[n >> 24 & 255]).toLowerCase();
  }
  function Bt(i, t, e) {
    return Math.max(t, Math.min(e, i));
  }
  function gc(i, t) {
    return (i % t + t) % t;
  }
  function ea(i, t, e) {
    return (1 - e) * i + e * t;
  }
  function Ci(i, t) {
    switch (t.constructor) {
     case Float32Array:
      return i;

     case Uint32Array:
      return i / 4294967295;

     case Uint16Array:
      return i / 65535;

     case Uint8Array:
      return i / 255;

     case Int32Array:
      return Math.max(i / 2147483647, -1);

     case Int16Array:
      return Math.max(i / 32767, -1);

     case Int8Array:
      return Math.max(i / 127, -1);

     default:
      throw new Error('Invalid component type.');
    }
  }
  function be(i, t) {
    switch (t.constructor) {
     case Float32Array:
      return i;

     case Uint32Array:
      return Math.round(4294967295 * i);

     case Uint16Array:
      return Math.round(65535 * i);

     case Uint8Array:
      return Math.round(255 * i);

     case Int32Array:
      return Math.round(2147483647 * i);

     case Int16Array:
      return Math.round(32767 * i);

     case Int8Array:
      return Math.round(127 * i);

     default:
      throw new Error('Invalid component type.');
    }
  }
  var Gt = class i {
    constructor(t = 0, e = 0) {
      i.prototype.isVector2 = !0, this.x = t, this.y = e;
    }
    get width() {
      return this.x;
    }
    set width(t) {
      this.x = t;
    }
    get height() {
      return this.y;
    }
    set height(t) {
      this.y = t;
    }
    set(t, e) {
      return this.x = t, this.y = e, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setComponent(t, e) {
      switch (t) {
       case 0:
        this.x = e;
        break;

       case 1:
        this.y = e;
        break;

       default:
        throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
       case 0:
        return this.x;

       case 1:
        return this.y;

       default:
        throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    applyMatrix3(t) {
      let e = this.x, n = this.y, s = t.elements;
      return this.x = s[0] * e + s[3] * n + s[6], this.y = s[1] * e + s[4] * n + s[7], 
      this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
    }
    clamp(t, e) {
      return this.x = Bt(this.x, t.x, e.x), this.y = Bt(this.y, t.y, e.y), this;
    }
    clampScalar(t, e) {
      return this.x = Bt(this.x, t, e), this.y = Bt(this.y, t, e), this;
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Bt(n, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y;
    }
    cross(t) {
      return this.x * t.y - this.y * t.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t) {
      let e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (0 === e) {
        return Math.PI / 2;
      }
      let n = this.dot(t) / e;
      return Math.acos(Bt(n, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let e = this.x - t.x, n = this.y - t.y;
      return e * e + n * n;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this;
    }
    lerpVectors(t, e, n) {
      return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this;
    }
    rotateAround(t, e) {
      let n = Math.cos(e), s = Math.sin(e), r = this.x - t.x, a = this.y - t.y;
      return this.x = r * n - a * s + t.x, this.y = r * s + a * n + t.y, this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this;
    }
    * [Symbol.iterator]() {
      yield this.x, yield this.y;
    }
  }, hn = class {
    constructor(t = 0, e = 0, n = 0, s = 1) {
      this.isQuaternion = !0, this._x = t, this._y = e, this._z = n, this._w = s;
    }
    static slerpFlat(t, e, n, s, r, a, o) {
      let c = n[s + 0], l = n[s + 1], h = n[s + 2], d = n[s + 3], f = r[a + 0], p = r[a + 1], _ = r[a + 2], v = r[a + 3];
      if (0 !== o) {
        if (1 !== o) {
          if (d !== v || c !== f || l !== p || h !== _) {
            let m = 1 - o, u = c * f + l * p + h * _ + d * v, A = u >= 0 ? 1 : -1, T = 1 - u * u;
            if (T > Number.EPSILON) {
              let R = Math.sqrt(T), w = Math.atan2(R, u * A);
              m = Math.sin(m * w) / R, o = Math.sin(o * w) / R;
            }
            let b = o * A;
            if (c = c * m + f * b, l = l * m + p * b, h = h * m + _ * b, d = d * m + v * b, 
            m === 1 - o) {
              let R = 1 / Math.sqrt(c * c + l * l + h * h + d * d);
              c *= R, l *= R, h *= R, d *= R;
            }
          }
          t[e] = c, t[e + 1] = l, t[e + 2] = h, t[e + 3] = d;
        } else {
          t[e + 0] = f, t[e + 1] = p, t[e + 2] = _, t[e + 3] = v;
        }
      } else {
        t[e + 0] = c, t[e + 1] = l, t[e + 2] = h, t[e + 3] = d;
      }
    }
    static multiplyQuaternionsFlat(t, e, n, s, r, a) {
      let o = n[s], c = n[s + 1], l = n[s + 2], h = n[s + 3], d = r[a], f = r[a + 1], p = r[a + 2], _ = r[a + 3];
      return t[e] = o * _ + h * d + c * p - l * f, t[e + 1] = c * _ + h * f + l * d - o * p, 
      t[e + 2] = l * _ + h * p + o * f - c * d, t[e + 3] = h * _ - o * d - c * f - l * p, 
      t;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get w() {
      return this._w;
    }
    set w(t) {
      this._w = t, this._onChangeCallback();
    }
    set(t, e, n, s) {
      return this._x = t, this._y = e, this._z = n, this._w = s, this._onChangeCallback(), 
      this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t) {
      return this._x = t.x, this._y = t.y, this._z = t.z, this._w = t.w, this._onChangeCallback(), 
      this;
    }
    setFromEuler(t, e = !0) {
      let n = t._x, s = t._y, r = t._z, a = t._order, o = Math.cos, c = Math.sin, l = o(n / 2), h = o(s / 2), d = o(r / 2), f = c(n / 2), p = c(s / 2), _ = c(r / 2);
      switch (a) {
       case 'XYZ':
        this._x = f * h * d + l * p * _, this._y = l * p * d - f * h * _, this._z = l * h * _ + f * p * d, 
        this._w = l * h * d - f * p * _;
        break;

       case 'YXZ':
        this._x = f * h * d + l * p * _, this._y = l * p * d - f * h * _, this._z = l * h * _ - f * p * d, 
        this._w = l * h * d + f * p * _;
        break;

       case 'ZXY':
        this._x = f * h * d - l * p * _, this._y = l * p * d + f * h * _, this._z = l * h * _ + f * p * d, 
        this._w = l * h * d - f * p * _;
        break;

       case 'ZYX':
        this._x = f * h * d - l * p * _, this._y = l * p * d + f * h * _, this._z = l * h * _ - f * p * d, 
        this._w = l * h * d + f * p * _;
        break;

       case 'YZX':
        this._x = f * h * d + l * p * _, this._y = l * p * d + f * h * _, this._z = l * h * _ - f * p * d, 
        this._w = l * h * d - f * p * _;
        break;

       case 'XZY':
        this._x = f * h * d - l * p * _, this._y = l * p * d - f * h * _, this._z = l * h * _ + f * p * d, 
        this._w = l * h * d + f * p * _;
        break;

       default:
        console.warn('THREE.Quaternion: .setFromEuler() encountered an unknown order: ' + a);
      }
      return !0 === e && this._onChangeCallback(), this;
    }
    setFromAxisAngle(t, e) {
      let n = e / 2, s = Math.sin(n);
      return this._x = t.x * s, this._y = t.y * s, this._z = t.z * s, this._w = Math.cos(n), 
      this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t) {
      let e = t.elements, n = e[0], s = e[4], r = e[8], a = e[1], o = e[5], c = e[9], l = e[2], h = e[6], d = e[10], f = n + o + d;
      if (f > 0) {
        let p = .5 / Math.sqrt(f + 1);
        this._w = .25 / p, this._x = (h - c) * p, this._y = (r - l) * p, this._z = (a - s) * p;
      } else if (n > o && n > d) {
        let p = 2 * Math.sqrt(1 + n - o - d);
        this._w = (h - c) / p, this._x = .25 * p, this._y = (s + a) / p, this._z = (r + l) / p;
      } else if (o > d) {
        let p = 2 * Math.sqrt(1 + o - n - d);
        this._w = (r - l) / p, this._x = (s + a) / p, this._y = .25 * p, this._z = (c + h) / p;
      } else {
        let p = 2 * Math.sqrt(1 + d - n - o);
        this._w = (a - s) / p, this._x = (r + l) / p, this._y = (c + h) / p, this._z = .25 * p;
      }
      return this._onChangeCallback(), this;
    }
    setFromUnitVectors(t, e) {
      let n = t.dot(e) + 1;
      return n < 1e-8 ? (n = 0, Math.abs(t.x) > Math.abs(t.z) ? (this._x = -t.y, this._y = t.x, 
      this._z = 0, this._w = n) : (this._x = 0, this._y = -t.z, this._z = t.y, this._w = n)) : (this._x = t.y * e.z - t.z * e.y, 
      this._y = t.z * e.x - t.x * e.z, this._z = t.x * e.y - t.y * e.x, this._w = n), 
      this.normalize();
    }
    angleTo(t) {
      return 2 * Math.acos(Math.abs(Bt(this.dot(t), -1, 1)));
    }
    rotateTowards(t, e) {
      let n = this.angleTo(t);
      if (0 === n) {
        return this;
      }
      let s = Math.min(1, e / n);
      return this.slerp(t, s), this;
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
    }
    dot(t) {
      return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t = this.length();
      return 0 === t ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (t = 1 / t, 
      this._x = this._x * t, this._y = this._y * t, this._z = this._z * t, this._w = this._w * t), 
      this._onChangeCallback(), this;
    }
    multiply(t) {
      return this.multiplyQuaternions(this, t);
    }
    premultiply(t) {
      return this.multiplyQuaternions(t, this);
    }
    multiplyQuaternions(t, e) {
      let n = t._x, s = t._y, r = t._z, a = t._w, o = e._x, c = e._y, l = e._z, h = e._w;
      return this._x = n * h + a * o + s * l - r * c, this._y = s * h + a * c + r * o - n * l, 
      this._z = r * h + a * l + n * c - s * o, this._w = a * h - n * o - s * c - r * l, 
      this._onChangeCallback(), this;
    }
    slerp(t, e) {
      if (0 === e) {
        return this;
      }
      if (1 === e) {
        return this.copy(t);
      }
      let n = this._x, s = this._y, r = this._z, a = this._w, o = a * t._w + n * t._x + s * t._y + r * t._z;
      if (o < 0 ? (this._w = -t._w, this._x = -t._x, this._y = -t._y, this._z = -t._z, 
      o = -o) : this.copy(t), o >= 1) {
        return this._w = a, this._x = n, this._y = s, this._z = r, this;
      }
      let c = 1 - o * o;
      if (c <= Number.EPSILON) {
        let p = 1 - e;
        return this._w = p * a + e * this._w, this._x = p * n + e * this._x, this._y = p * s + e * this._y, 
        this._z = p * r + e * this._z, this.normalize(), this;
      }
      let l = Math.sqrt(c), h = Math.atan2(l, o), d = Math.sin((1 - e) * h) / l, f = Math.sin(e * h) / l;
      return this._w = a * d + this._w * f, this._x = n * d + this._x * f, this._y = s * d + this._y * f, 
      this._z = r * d + this._z * f, this._onChangeCallback(), this;
    }
    slerpQuaternions(t, e, n) {
      return this.copy(t).slerp(e, n);
    }
    random() {
      let t = 2 * Math.PI * Math.random(), e = 2 * Math.PI * Math.random(), n = Math.random(), s = Math.sqrt(1 - n), r = Math.sqrt(n);
      return this.set(s * Math.sin(t), s * Math.cos(t), r * Math.sin(e), r * Math.cos(e));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
    }
    fromArray(t, e = 0) {
      return this._x = t[e], this._y = t[e + 1], this._z = t[e + 2], this._w = t[e + 3], 
      this._onChangeCallback(), this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._w, 
      t;
    }
    fromBufferAttribute(t, e) {
      return this._x = t.getX(e), this._y = t.getY(e), this._z = t.getZ(e), this._w = t.getW(e), 
      this._onChangeCallback(), this;
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {}
    * [Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._w;
    }
  }, F = class i {
    constructor(t = 0, e = 0, n = 0) {
      i.prototype.isVector3 = !0, this.x = t, this.y = e, this.z = n;
    }
    set(t, e, n) {
      return void 0 === n && (n = this.z), this.x = t, this.y = e, this.z = n, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setComponent(t, e) {
      switch (t) {
       case 0:
        this.x = e;
        break;

       case 1:
        this.y = e;
        break;

       case 2:
        this.z = e;
        break;

       default:
        throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
       case 0:
        return this.x;

       case 1:
        return this.y;

       case 2:
        return this.z;

       default:
        throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this;
    }
    multiplyVectors(t, e) {
      return this.x = t.x * e.x, this.y = t.y * e.y, this.z = t.z * e.z, this;
    }
    applyEuler(t) {
      return this.applyQuaternion(Eo.setFromEuler(t));
    }
    applyAxisAngle(t, e) {
      return this.applyQuaternion(Eo.setFromAxisAngle(t, e));
    }
    applyMatrix3(t) {
      let e = this.x, n = this.y, s = this.z, r = t.elements;
      return this.x = r[0] * e + r[3] * n + r[6] * s, this.y = r[1] * e + r[4] * n + r[7] * s, 
      this.z = r[2] * e + r[5] * n + r[8] * s, this;
    }
    applyNormalMatrix(t) {
      return this.applyMatrix3(t).normalize();
    }
    applyMatrix4(t) {
      let e = this.x, n = this.y, s = this.z, r = t.elements, a = 1 / (r[3] * e + r[7] * n + r[11] * s + r[15]);
      return this.x = (r[0] * e + r[4] * n + r[8] * s + r[12]) * a, this.y = (r[1] * e + r[5] * n + r[9] * s + r[13]) * a, 
      this.z = (r[2] * e + r[6] * n + r[10] * s + r[14]) * a, this;
    }
    applyQuaternion(t) {
      let e = this.x, n = this.y, s = this.z, r = t.x, a = t.y, o = t.z, c = t.w, l = 2 * (a * s - o * n), h = 2 * (o * e - r * s), d = 2 * (r * n - a * e);
      return this.x = e + c * l + a * d - o * h, this.y = n + c * h + o * l - r * d, this.z = s + c * d + r * h - a * l, 
      this;
    }
    project(t) {
      return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
    }
    unproject(t) {
      return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
    }
    transformDirection(t) {
      let e = this.x, n = this.y, s = this.z, r = t.elements;
      return this.x = r[0] * e + r[4] * n + r[8] * s, this.y = r[1] * e + r[5] * n + r[9] * s, 
      this.z = r[2] * e + r[6] * n + r[10] * s, this.normalize();
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), 
      this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), 
      this;
    }
    clamp(t, e) {
      return this.x = Bt(this.x, t.x, e.x), this.y = Bt(this.y, t.y, e.y), this.z = Bt(this.z, t.z, e.z), 
      this;
    }
    clampScalar(t, e) {
      return this.x = Bt(this.x, t, e), this.y = Bt(this.y, t, e), this.z = Bt(this.z, t, e), 
      this;
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Bt(n, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), 
      this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), 
      this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), 
      this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), 
      this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, 
      this;
    }
    lerpVectors(t, e, n) {
      return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this.z = t.z + (e.z - t.z) * n, 
      this;
    }
    cross(t) {
      return this.crossVectors(this, t);
    }
    crossVectors(t, e) {
      let n = t.x, s = t.y, r = t.z, a = e.x, o = e.y, c = e.z;
      return this.x = s * c - r * o, this.y = r * a - n * c, this.z = n * o - s * a, this;
    }
    projectOnVector(t) {
      let e = t.lengthSq();
      if (0 === e) {
        return this.set(0, 0, 0);
      }
      let n = t.dot(this) / e;
      return this.copy(t).multiplyScalar(n);
    }
    projectOnPlane(t) {
      return na.copy(this).projectOnVector(t), this.sub(na);
    }
    reflect(t) {
      return this.sub(na.copy(t).multiplyScalar(2 * this.dot(t)));
    }
    angleTo(t) {
      let e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (0 === e) {
        return Math.PI / 2;
      }
      let n = this.dot(t) / e;
      return Math.acos(Bt(n, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let e = this.x - t.x, n = this.y - t.y, s = this.z - t.z;
      return e * e + n * n + s * s;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
    }
    setFromSpherical(t) {
      return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
    }
    setFromSphericalCoords(t, e, n) {
      let s = Math.sin(e) * t;
      return this.x = s * Math.sin(n), this.y = Math.cos(e) * t, this.z = s * Math.cos(n), 
      this;
    }
    setFromCylindrical(t) {
      return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
    }
    setFromCylindricalCoords(t, e, n) {
      return this.x = t * Math.sin(e), this.y = n, this.z = t * Math.cos(e), this;
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return this.x = e[12], this.y = e[13], this.z = e[14], this;
    }
    setFromMatrixScale(t) {
      let e = this.setFromMatrixColumn(t, 0).length(), n = this.setFromMatrixColumn(t, 1).length(), s = this.setFromMatrixColumn(t, 2).length();
      return this.x = e, this.y = n, this.z = s, this;
    }
    setFromMatrixColumn(t, e) {
      return this.fromArray(t.elements, 4 * e);
    }
    setFromMatrix3Column(t, e) {
      return this.fromArray(t.elements, 3 * e);
    }
    setFromEuler(t) {
      return this.x = t._x, this.y = t._y, this.z = t._z, this;
    }
    setFromColor(t) {
      return this.x = t.r, this.y = t.g, this.z = t.b, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
    }
    randomDirection() {
      let t = Math.random() * Math.PI * 2, e = 2 * Math.random() - 1, n = Math.sqrt(1 - e * e);
      return this.x = n * Math.cos(t), this.y = e, this.z = n * Math.sin(t), this;
    }
    * [Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z;
    }
  }, na = new F, Eo = new hn, Lt = class i {
    constructor(t, e, n, s, r, a, o, c, l) {
      i.prototype.isMatrix3 = !0, this.elements = [ 1, 0, 0, 0, 1, 0, 0, 0, 1 ], void 0 !== t && this.set(t, e, n, s, r, a, o, c, l);
    }
    set(t, e, n, s, r, a, o, c, l) {
      let h = this.elements;
      return h[0] = t, h[1] = s, h[2] = o, h[3] = e, h[4] = r, h[5] = c, h[6] = n, h[7] = a, 
      h[8] = l, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
    }
    copy(t) {
      let e = this.elements, n = t.elements;
      return e[0] = n[0], e[1] = n[1], e[2] = n[2], e[3] = n[3], e[4] = n[4], e[5] = n[5], 
      e[6] = n[6], e[7] = n[7], e[8] = n[8], this;
    }
    extractBasis(t, e, n) {
      return t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), 
      this;
    }
    setFromMatrix4(t) {
      let e = t.elements;
      return this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let n = t.elements, s = e.elements, r = this.elements, a = n[0], o = n[3], c = n[6], l = n[1], h = n[4], d = n[7], f = n[2], p = n[5], _ = n[8], v = s[0], m = s[3], u = s[6], A = s[1], T = s[4], b = s[7], R = s[2], w = s[5], P = s[8];
      return r[0] = a * v + o * A + c * R, r[3] = a * m + o * T + c * w, r[6] = a * u + o * b + c * P, 
      r[1] = l * v + h * A + d * R, r[4] = l * m + h * T + d * w, r[7] = l * u + h * b + d * P, 
      r[2] = f * v + p * A + _ * R, r[5] = f * m + p * T + _ * w, r[8] = f * u + p * b + _ * P, 
      this;
    }
    multiplyScalar(t) {
      let e = this.elements;
      return e[0] *= t, e[3] *= t, e[6] *= t, e[1] *= t, e[4] *= t, e[7] *= t, e[2] *= t, 
      e[5] *= t, e[8] *= t, this;
    }
    determinant() {
      let t = this.elements, e = t[0], n = t[1], s = t[2], r = t[3], a = t[4], o = t[5], c = t[6], l = t[7], h = t[8];
      return e * a * h - e * o * l - n * r * h + n * o * c + s * r * l - s * a * c;
    }
    invert() {
      let t = this.elements, e = t[0], n = t[1], s = t[2], r = t[3], a = t[4], o = t[5], c = t[6], l = t[7], h = t[8], d = h * a - o * l, f = o * c - h * r, p = l * r - a * c, _ = e * d + n * f + s * p;
      if (0 === _) {
        return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      }
      let v = 1 / _;
      return t[0] = d * v, t[1] = (s * l - h * n) * v, t[2] = (o * n - s * a) * v, t[3] = f * v, 
      t[4] = (h * e - s * c) * v, t[5] = (s * r - o * e) * v, t[6] = p * v, t[7] = (n * c - l * e) * v, 
      t[8] = (a * e - n * r) * v, this;
    }
    transpose() {
      let t, e = this.elements;
      return t = e[1], e[1] = e[3], e[3] = t, t = e[2], e[2] = e[6], e[6] = t, t = e[5], 
      e[5] = e[7], e[7] = t, this;
    }
    getNormalMatrix(t) {
      return this.setFromMatrix4(t).invert().transpose();
    }
    transposeIntoArray(t) {
      let e = this.elements;
      return t[0] = e[0], t[1] = e[3], t[2] = e[6], t[3] = e[1], t[4] = e[4], t[5] = e[7], 
      t[6] = e[2], t[7] = e[5], t[8] = e[8], this;
    }
    setUvTransform(t, e, n, s, r, a, o) {
      let c = Math.cos(r), l = Math.sin(r);
      return this.set(n * c, n * l, -n * (c * a + l * o) + a + t, -s * l, s * c, -s * (-l * a + c * o) + o + e, 0, 0, 1), 
      this;
    }
    scale(t, e) {
      return this.premultiply(ia.makeScale(t, e)), this;
    }
    rotate(t) {
      return this.premultiply(ia.makeRotation(-t)), this;
    }
    translate(t, e) {
      return this.premultiply(ia.makeTranslation(t, e)), this;
    }
    makeTranslation(t, e) {
      return t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), 
      this;
    }
    makeRotation(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(e, -n, 0, n, e, 0, 0, 0, 1), this;
    }
    makeScale(t, e) {
      return this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this;
    }
    equals(t) {
      let e = this.elements, n = t.elements;
      for (let s = 0; s < 9; s++) {
        if (e[s] !== n[s]) {
          return !1;
        }
      }
      return !0;
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 9; n++) {
        this.elements[n] = t[n + e];
      }
      return this;
    }
    toArray(t = [], e = 0) {
      let n = this.elements;
      return t[e] = n[0], t[e + 1] = n[1], t[e + 2] = n[2], t[e + 3] = n[3], t[e + 4] = n[4], 
      t[e + 5] = n[5], t[e + 6] = n[6], t[e + 7] = n[7], t[e + 8] = n[8], t;
    }
    clone() {
      return (new this.constructor).fromArray(this.elements);
    }
  }, ia = new Lt;
  function $a(i) {
    for (let t = i.length - 1; t >= 0; --t) {
      if (i[t] >= 65535) {
        return !0;
      }
    }
    return !1;
  }
  function Fi(i) {
    return document.createElementNS('http://www.w3.org/1999/xhtml', i);
  }
  function Il() {
    let i = Fi('canvas');
    return i.style.display = 'block', i;
  }
  var To = {};
  function ui(i) {
    i in To || (To[i] = !0, console.warn(i));
  }
  function Pl(i, t, e) {
    return new Promise(function(n, s) {
      setTimeout(function r() {
        switch (i.clientWaitSync(t, i.SYNC_FLUSH_COMMANDS_BIT, 0)) {
         case i.WAIT_FAILED:
          s();
          break;

         case i.TIMEOUT_EXPIRED:
          setTimeout(r, e);
          break;

         default:
          n();
        }
      }, e);
    });
  }
  var Ao = (new Lt).set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), wo = (new Lt).set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
  var Vt = function _c() {
    let i = {
      enabled: !0,
      workingColorSpace: Vn,
      spaces: {},
      convert: function(s, r, a) {
        return !1 === this.enabled || r === a || !r || !a || (this.spaces[r].transfer === qt && (s.r = on(s.r), 
        s.g = on(s.g), s.b = on(s.b)), this.spaces[r].primaries !== this.spaces[a].primaries && (s.applyMatrix3(this.spaces[r].toXYZ), 
        s.applyMatrix3(this.spaces[a].fromXYZ)), this.spaces[a].transfer === qt && (s.r = ci(s.r), 
        s.g = ci(s.g), s.b = ci(s.b))), s;
      },
      workingToColorSpace: function(s, r) {
        return this.convert(s, this.workingColorSpace, r);
      },
      colorSpaceToWorking: function(s, r) {
        return this.convert(s, r, this.workingColorSpace);
      },
      getPrimaries: function(s) {
        return this.spaces[s].primaries;
      },
      getTransfer: function(s) {
        return '' === s ? Ui : this.spaces[s].transfer;
      },
      getToneMappingMode: function(s) {
        return this.spaces[s].outputColorSpaceConfig.toneMappingMode || 'standard';
      },
      getLuminanceCoefficients: function(s, r = this.workingColorSpace) {
        return s.fromArray(this.spaces[r].luminanceCoefficients);
      },
      define: function(s) {
        Object.assign(this.spaces, s);
      },
      _getMatrix: function(s, r, a) {
        return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ);
      },
      _getDrawingBufferColorSpace: function(s) {
        return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
      },
      _getUnpackColorSpace: function(s = this.workingColorSpace) {
        return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
      },
      fromWorkingColorSpace: function(s, r) {
        return ui('THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().'), 
        i.workingToColorSpace(s, r);
      },
      toWorkingColorSpace: function(s, r) {
        return ui('THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().'), 
        i.colorSpaceToWorking(s, r);
      }
    }, t = [ .64, .33, .3, .6, .15, .06 ], e = [ .2126, .7152, .0722 ], n = [ .3127, .329 ];
    return i.define({
      [Vn]: {
        primaries: t,
        whitePoint: n,
        transfer: Ui,
        toXYZ: Ao,
        fromXYZ: wo,
        luminanceCoefficients: e,
        workingColorSpaceConfig: {
          unpackColorSpace: ge
        },
        outputColorSpaceConfig: {
          drawingBufferColorSpace: ge
        }
      },
      [ge]: {
        primaries: t,
        whitePoint: n,
        transfer: qt,
        toXYZ: Ao,
        fromXYZ: wo,
        luminanceCoefficients: e,
        outputColorSpaceConfig: {
          drawingBufferColorSpace: ge
        }
      }
    }), i;
  }();
  function on(i) {
    return i < .04045 ? .0773993808 * i : Math.pow(.9478672986 * i + .0521327014, 2.4);
  }
  function ci(i) {
    return i < .0031308 ? 12.92 * i : 1.055 * Math.pow(i, .41666) - .055;
  }
  var Kn, Fs = class {
    static getDataURL(t, e = 'image/png') {
      if (/^data:/i.test(t.src) || typeof HTMLCanvasElement > 'u') {
        return t.src;
      }
      let n;
      if (t instanceof HTMLCanvasElement) {
        n = t;
      } else {
        void 0 === Kn && (Kn = Fi('canvas')), Kn.width = t.width, Kn.height = t.height;
        let s = Kn.getContext('2d');
        t instanceof ImageData ? s.putImageData(t, 0, 0) : s.drawImage(t, 0, 0, t.width, t.height), 
        n = Kn;
      }
      return n.toDataURL(e);
    }
    static sRGBToLinear(t) {
      if (typeof HTMLImageElement < 'u' && t instanceof HTMLImageElement || typeof HTMLCanvasElement < 'u' && t instanceof HTMLCanvasElement || typeof ImageBitmap < 'u' && t instanceof ImageBitmap) {
        let e = Fi('canvas');
        e.width = t.width, e.height = t.height;
        let n = e.getContext('2d');
        n.drawImage(t, 0, 0, t.width, t.height);
        let s = n.getImageData(0, 0, t.width, t.height), r = s.data;
        for (let a = 0; a < r.length; a++) {
          r[a] = 255 * on(r[a] / 255);
        }
        return n.putImageData(s, 0, 0), e;
      }
      if (t.data) {
        let e = t.data.slice(0);
        for (let n = 0; n < e.length; n++) {
          e instanceof Uint8Array || e instanceof Uint8ClampedArray ? e[n] = Math.floor(255 * on(e[n] / 255)) : e[n] = on(e[n]);
        }
        return {
          data: e,
          width: t.width,
          height: t.height
        };
      }
      return console.warn('THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.'), 
      t;
    }
  }, xc = 0, di = class {
    constructor(t = null) {
      this.isSource = !0, Object.defineProperty(this, 'id', {
        value: xc++
      }), this.uuid = as(), this.data = t, this.dataReady = !0, this.version = 0;
    }
    getSize(t) {
      let e = this.data;
      return typeof HTMLVideoElement < 'u' && e instanceof HTMLVideoElement ? t.set(e.videoWidth, e.videoHeight, 0) : e instanceof VideoFrame ? t.set(e.displayHeight, e.displayWidth, 0) : null !== e ? t.set(e.width, e.height, e.depth || 0) : t.set(0, 0, 0), 
      t;
    }
    set needsUpdate(t) {
      !0 === t && this.version++;
    }
    toJSON(t) {
      let e = void 0 === t || 'string' == typeof t;
      if (!e && void 0 !== t.images[this.uuid]) {
        return t.images[this.uuid];
      }
      let n = {
        uuid: this.uuid,
        url: ''
      }, s = this.data;
      if (null !== s) {
        let r;
        if (Array.isArray(s)) {
          r = [];
          for (let a = 0, o = s.length; a < o; a++) {
            s[a].isDataTexture ? r.push(sa(s[a].image)) : r.push(sa(s[a]));
          }
        } else {
          r = sa(s);
        }
        n.url = r;
      }
      return e || (t.images[this.uuid] = n), n;
    }
  };
  function sa(i) {
    return typeof HTMLImageElement < 'u' && i instanceof HTMLImageElement || typeof HTMLCanvasElement < 'u' && i instanceof HTMLCanvasElement || typeof ImageBitmap < 'u' && i instanceof ImageBitmap ? Fs.getDataURL(i) : i.data ? {
      data: Array.from(i.data),
      width: i.width,
      height: i.height,
      type: i.data.constructor.name
    } : (console.warn('THREE.Texture: Unable to serialize Texture.'), {});
  }
  var vc = 0, ra = new F, Ee = class i extends cn {
    constructor(t = i.DEFAULT_IMAGE, e = i.DEFAULT_MAPPING, n = Sn, s = Sn, r = He, a = Rn, o = Oe, c = Xe, l = i.DEFAULT_ANISOTROPY, h = '') {
      super(), this.isTexture = !0, Object.defineProperty(this, 'id', {
        value: vc++
      }), this.uuid = as(), this.name = '', this.source = new di(t), this.mipmaps = [], 
      this.mapping = e, this.channel = 0, this.wrapS = n, this.wrapT = s, this.magFilter = r, 
      this.minFilter = a, this.anisotropy = l, this.format = o, this.internalFormat = null, 
      this.type = c, this.offset = new Gt(0, 0), this.repeat = new Gt(1, 1), this.center = new Gt(0, 0), 
      this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new Lt, this.generateMipmaps = !0, 
      this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = h, 
      this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, 
      this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), 
      this.pmremVersion = 0;
    }
    get width() {
      return this.source.getSize(ra).x;
    }
    get height() {
      return this.source.getSize(ra).y;
    }
    get depth() {
      return this.source.getSize(ra).z;
    }
    get image() {
      return this.source.data;
    }
    set image(t = null) {
      this.source.data = t;
    }
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({
        start: t,
        count: e
      });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    copy(t) {
      return this.name = t.name, this.source = t.source, this.mipmaps = t.mipmaps.slice(0), 
      this.mapping = t.mapping, this.channel = t.channel, this.wrapS = t.wrapS, this.wrapT = t.wrapT, 
      this.magFilter = t.magFilter, this.minFilter = t.minFilter, this.anisotropy = t.anisotropy, 
      this.format = t.format, this.internalFormat = t.internalFormat, this.type = t.type, 
      this.offset.copy(t.offset), this.repeat.copy(t.repeat), this.center.copy(t.center), 
      this.rotation = t.rotation, this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrix.copy(t.matrix), 
      this.generateMipmaps = t.generateMipmaps, this.premultiplyAlpha = t.premultiplyAlpha, 
      this.flipY = t.flipY, this.unpackAlignment = t.unpackAlignment, this.colorSpace = t.colorSpace, 
      this.renderTarget = t.renderTarget, this.isRenderTargetTexture = t.isRenderTargetTexture, 
      this.isArrayTexture = t.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t.userData)), 
      this.needsUpdate = !0, this;
    }
    setValues(t) {
      for (let e in t) {
        let n = t[e];
        if (void 0 === n) {
          console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);
          continue;
        }
        let s = this[e];
        void 0 !== s ? s && n && s.isVector2 && n.isVector2 || s && n && s.isVector3 && n.isVector3 || s && n && s.isMatrix3 && n.isMatrix3 ? s.copy(n) : this[e] = n : console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);
      }
    }
    toJSON(t) {
      let e = void 0 === t || 'string' == typeof t;
      if (!e && void 0 !== t.textures[this.uuid]) {
        return t.textures[this.uuid];
      }
      let n = {
        metadata: {
          version: 4.7,
          type: 'Texture',
          generator: 'Texture.toJSON'
        },
        uuid: this.uuid,
        name: this.name,
        image: this.source.toJSON(t).uuid,
        mapping: this.mapping,
        channel: this.channel,
        repeat: [ this.repeat.x, this.repeat.y ],
        offset: [ this.offset.x, this.offset.y ],
        center: [ this.center.x, this.center.y ],
        rotation: this.rotation,
        wrap: [ this.wrapS, this.wrapT ],
        format: this.format,
        internalFormat: this.internalFormat,
        type: this.type,
        colorSpace: this.colorSpace,
        minFilter: this.minFilter,
        magFilter: this.magFilter,
        anisotropy: this.anisotropy,
        flipY: this.flipY,
        generateMipmaps: this.generateMipmaps,
        premultiplyAlpha: this.premultiplyAlpha,
        unpackAlignment: this.unpackAlignment
      };
      return Object.keys(this.userData).length > 0 && (n.userData = this.userData), e || (t.textures[this.uuid] = n), 
      n;
    }
    dispose() {
      this.dispatchEvent({
        type: 'dispose'
      });
    }
    transformUv(t) {
      if (300 !== this.mapping) {
        return t;
      }
      if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1) {
        switch (this.wrapS) {
         case 1e3:
          t.x = t.x - Math.floor(t.x);
          break;

         case Sn:
          t.x = t.x < 0 ? 0 : 1;
          break;

         case 1002:
          1 === Math.abs(Math.floor(t.x) % 2) ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
        }
      }
      if (t.y < 0 || t.y > 1) {
        switch (this.wrapT) {
         case 1e3:
          t.y = t.y - Math.floor(t.y);
          break;

         case Sn:
          t.y = t.y < 0 ? 0 : 1;
          break;

         case 1002:
          1 === Math.abs(Math.floor(t.y) % 2) ? t.y = Math.ceil(t.y) - t.y : t.y = t.y - Math.floor(t.y);
        }
      }
      return this.flipY && (t.y = 1 - t.y), t;
    }
    set needsUpdate(t) {
      !0 === t && (this.version++, this.source.needsUpdate = !0);
    }
    set needsPMREMUpdate(t) {
      !0 === t && this.pmremVersion++;
    }
  };
  Ee.DEFAULT_IMAGE = null;
  Ee.DEFAULT_MAPPING = 300;
  Ee.DEFAULT_ANISOTROPY = 1;
  var se = class i {
    constructor(t = 0, e = 0, n = 0, s = 1) {
      i.prototype.isVector4 = !0, this.x = t, this.y = e, this.z = n, this.w = s;
    }
    get width() {
      return this.z;
    }
    set width(t) {
      this.z = t;
    }
    get height() {
      return this.w;
    }
    set height(t) {
      this.w = t;
    }
    set(t, e, n, s) {
      return this.x = t, this.y = e, this.z = n, this.w = s, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this.w = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setW(t) {
      return this.w = t, this;
    }
    setComponent(t, e) {
      switch (t) {
       case 0:
        this.x = e;
        break;

       case 1:
        this.y = e;
        break;

       case 2:
        this.z = e;
        break;

       case 3:
        this.w = e;
        break;

       default:
        throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
       case 0:
        return this.x;

       case 1:
        return this.y;

       case 2:
        return this.z;

       case 3:
        return this.w;

       default:
        throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this.w = void 0 !== t.w ? t.w : 1, 
      this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this.w += t.w, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this.w += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this.w = t.w + e.w, 
      this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this.w += t.w * e, 
      this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this.w -= t.w, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this.w -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this.w = t.w - e.w, 
      this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this.w *= t.w, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this.w *= t, this;
    }
    applyMatrix4(t) {
      let e = this.x, n = this.y, s = this.z, r = this.w, a = t.elements;
      return this.x = a[0] * e + a[4] * n + a[8] * s + a[12] * r, this.y = a[1] * e + a[5] * n + a[9] * s + a[13] * r, 
      this.z = a[2] * e + a[6] * n + a[10] * s + a[14] * r, this.w = a[3] * e + a[7] * n + a[11] * s + a[15] * r, 
      this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this.w /= t.w, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    setAxisAngleFromQuaternion(t) {
      this.w = 2 * Math.acos(t.w);
      let e = Math.sqrt(1 - t.w * t.w);
      return e < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t.x / e, this.y = t.y / e, 
      this.z = t.z / e), this;
    }
    setAxisAngleFromRotationMatrix(t) {
      let e, n, s, r, c = t.elements, l = c[0], h = c[4], d = c[8], f = c[1], p = c[5], _ = c[9], v = c[2], m = c[6], u = c[10];
      if (Math.abs(h - f) < .01 && Math.abs(d - v) < .01 && Math.abs(_ - m) < .01) {
        if (Math.abs(h + f) < .1 && Math.abs(d + v) < .1 && Math.abs(_ + m) < .1 && Math.abs(l + p + u - 3) < .1) {
          return this.set(1, 0, 0, 0), this;
        }
        e = Math.PI;
        let T = (l + 1) / 2, b = (p + 1) / 2, R = (u + 1) / 2, w = (h + f) / 4, P = (d + v) / 4, N = (_ + m) / 4;
        return T > b && T > R ? T < .01 ? (n = 0, s = .707106781, r = .707106781) : (n = Math.sqrt(T), 
        s = w / n, r = P / n) : b > R ? b < .01 ? (n = .707106781, s = 0, r = .707106781) : (s = Math.sqrt(b), 
        n = w / s, r = N / s) : R < .01 ? (n = .707106781, s = .707106781, r = 0) : (r = Math.sqrt(R), 
        n = P / r, s = N / r), this.set(n, s, r, e), this;
      }
      let A = Math.sqrt((m - _) * (m - _) + (d - v) * (d - v) + (f - h) * (f - h));
      return Math.abs(A) < .001 && (A = 1), this.x = (m - _) / A, this.y = (d - v) / A, 
      this.z = (f - h) / A, this.w = Math.acos((l + p + u - 1) / 2), this;
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return this.x = e[12], this.y = e[13], this.z = e[14], this.w = e[15], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), 
      this.w = Math.min(this.w, t.w), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), 
      this.w = Math.max(this.w, t.w), this;
    }
    clamp(t, e) {
      return this.x = Bt(this.x, t.x, e.x), this.y = Bt(this.y, t.y, e.y), this.z = Bt(this.z, t.z, e.z), 
      this.w = Bt(this.w, t.w, e.w), this;
    }
    clampScalar(t, e) {
      return this.x = Bt(this.x, t, e), this.y = Bt(this.y, t, e), this.z = Bt(this.z, t, e), 
      this.w = Bt(this.w, t, e), this;
    }
    clampLength(t, e) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(Bt(n, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), 
      this.w = Math.floor(this.w), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), 
      this.w = Math.ceil(this.w), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), 
      this.w = Math.round(this.w), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), 
      this.w = Math.trunc(this.w), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, 
      this.w += (t.w - this.w) * e, this;
    }
    lerpVectors(t, e, n) {
      return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this.z = t.z + (e.z - t.z) * n, 
      this.w = t.w + (e.w - t.w) * n, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this.w = t[e + 3], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t[e + 3] = this.w, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this.w = t.getW(e), 
      this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), 
      this;
    }
    * [Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z, yield this.w;
    }
  }, Os = class extends cn {
    constructor(t = 1, e = 1, n = {}) {
      super(), n = Object.assign({
        generateMipmaps: !1,
        internalFormat: null,
        minFilter: He,
        depthBuffer: !0,
        stencilBuffer: !1,
        resolveDepthBuffer: !0,
        resolveStencilBuffer: !0,
        depthTexture: null,
        samples: 0,
        count: 1,
        depth: 1,
        multiview: !1
      }, n), this.isRenderTarget = !0, this.width = t, this.height = e, this.depth = n.depth, 
      this.scissor = new se(0, 0, t, e), this.scissorTest = !1, this.viewport = new se(0, 0, t, e);
      let s = {
        width: t,
        height: e,
        depth: n.depth
      }, r = new Ee(s);
      this.textures = [];
      let a = n.count;
      for (let o = 0; o < a; o++) {
        this.textures[o] = r.clone(), this.textures[o].isRenderTargetTexture = !0, this.textures[o].renderTarget = this;
      }
      this._setTextureOptions(n), this.depthBuffer = n.depthBuffer, this.stencilBuffer = n.stencilBuffer, 
      this.resolveDepthBuffer = n.resolveDepthBuffer, this.resolveStencilBuffer = n.resolveStencilBuffer, 
      this._depthTexture = null, this.depthTexture = n.depthTexture, this.samples = n.samples, 
      this.multiview = n.multiview;
    }
    _setTextureOptions(t = {}) {
      let e = {
        minFilter: He,
        generateMipmaps: !1,
        flipY: !1,
        internalFormat: null
      };
      void 0 !== t.mapping && (e.mapping = t.mapping), void 0 !== t.wrapS && (e.wrapS = t.wrapS), 
      void 0 !== t.wrapT && (e.wrapT = t.wrapT), void 0 !== t.wrapR && (e.wrapR = t.wrapR), 
      void 0 !== t.magFilter && (e.magFilter = t.magFilter), void 0 !== t.minFilter && (e.minFilter = t.minFilter), 
      void 0 !== t.format && (e.format = t.format), void 0 !== t.type && (e.type = t.type), 
      void 0 !== t.anisotropy && (e.anisotropy = t.anisotropy), void 0 !== t.colorSpace && (e.colorSpace = t.colorSpace), 
      void 0 !== t.flipY && (e.flipY = t.flipY), void 0 !== t.generateMipmaps && (e.generateMipmaps = t.generateMipmaps), 
      void 0 !== t.internalFormat && (e.internalFormat = t.internalFormat);
      for (let n = 0; n < this.textures.length; n++) {
        this.textures[n].setValues(e);
      }
    }
    get texture() {
      return this.textures[0];
    }
    set texture(t) {
      this.textures[0] = t;
    }
    set depthTexture(t) {
      null !== this._depthTexture && (this._depthTexture.renderTarget = null), null !== t && (t.renderTarget = this), 
      this._depthTexture = t;
    }
    get depthTexture() {
      return this._depthTexture;
    }
    setSize(t, e, n = 1) {
      if (this.width !== t || this.height !== e || this.depth !== n) {
        this.width = t, this.height = e, this.depth = n;
        for (let s = 0, r = this.textures.length; s < r; s++) {
          this.textures[s].image.width = t, this.textures[s].image.height = e, this.textures[s].image.depth = n, 
          this.textures[s].isArrayTexture = this.textures[s].image.depth > 1;
        }
        this.dispose();
      }
      this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e);
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    copy(t) {
      this.width = t.width, this.height = t.height, this.depth = t.depth, this.scissor.copy(t.scissor), 
      this.scissorTest = t.scissorTest, this.viewport.copy(t.viewport), this.textures.length = 0;
      for (let e = 0, n = t.textures.length; e < n; e++) {
        this.textures[e] = t.textures[e].clone(), this.textures[e].isRenderTargetTexture = !0, 
        this.textures[e].renderTarget = this;
        let s = Object.assign({}, t.textures[e].image);
        this.textures[e].source = new di(s);
      }
      return this.depthBuffer = t.depthBuffer, this.stencilBuffer = t.stencilBuffer, this.resolveDepthBuffer = t.resolveDepthBuffer, 
      this.resolveStencilBuffer = t.resolveStencilBuffer, null !== t.depthTexture && (this.depthTexture = t.depthTexture.clone()), 
      this.samples = t.samples, this;
    }
    dispose() {
      this.dispatchEvent({
        type: 'dispose'
      });
    }
  }, Ze = class extends Os {
    constructor(t = 1, e = 1, n = {}) {
      super(t, e, n), this.isWebGLRenderTarget = !0;
    }
  }, Oi = class extends Ee {
    constructor(t = null, e = 1, n = 1, s = 1) {
      super(null), this.isDataArrayTexture = !0, this.image = {
        data: t,
        width: e,
        height: n,
        depth: s
      }, this.magFilter = Fe, this.minFilter = Fe, this.wrapR = Sn, this.generateMipmaps = !1, 
      this.flipY = !1, this.unpackAlignment = 1, this.layerUpdates = new Set;
    }
    addLayerUpdate(t) {
      this.layerUpdates.add(t);
    }
    clearLayerUpdates() {
      this.layerUpdates.clear();
    }
  };
  var En = class {
    constructor(t = new F(1 / 0, 1 / 0, 1 / 0), e = new F(-1 / 0, -1 / 0, -1 / 0)) {
      this.isBox3 = !0, this.min = t, this.max = e;
    }
    set(t, e) {
      return this.min.copy(t), this.max.copy(e), this;
    }
    setFromArray(t) {
      this.makeEmpty();
      for (let e = 0, n = t.length; e < n; e += 3) {
        this.expandByPoint(Be.fromArray(t, e));
      }
      return this;
    }
    setFromBufferAttribute(t) {
      this.makeEmpty();
      for (let e = 0, n = t.count; e < n; e++) {
        this.expandByPoint(Be.fromBufferAttribute(t, e));
      }
      return this;
    }
    setFromPoints(t) {
      this.makeEmpty();
      for (let e = 0, n = t.length; e < n; e++) {
        this.expandByPoint(t[e]);
      }
      return this;
    }
    setFromCenterAndSize(t, e) {
      let n = Be.copy(e).multiplyScalar(.5);
      return this.min.copy(t).sub(n), this.max.copy(t).add(n), this;
    }
    setFromObject(t, e = !1) {
      return this.makeEmpty(), this.expandByObject(t, e);
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    copy(t) {
      return this.min.copy(t.min), this.max.copy(t.max), this;
    }
    makeEmpty() {
      return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, 
      this;
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(.5);
    }
    getSize(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
    }
    expandByPoint(t) {
      return this.min.min(t), this.max.max(t), this;
    }
    expandByVector(t) {
      return this.min.sub(t), this.max.add(t), this;
    }
    expandByScalar(t) {
      return this.min.addScalar(-t), this.max.addScalar(t), this;
    }
    expandByObject(t, e = !1) {
      t.updateWorldMatrix(!1, !1);
      let n = t.geometry;
      if (void 0 !== n) {
        let r = n.getAttribute('position');
        if (!0 === e && void 0 !== r && !0 !== t.isInstancedMesh) {
          for (let a = 0, o = r.count; a < o; a++) {
            !0 === t.isMesh ? t.getVertexPosition(a, Be) : Be.fromBufferAttribute(r, a), Be.applyMatrix4(t.matrixWorld), 
            this.expandByPoint(Be);
          }
        } else {
          void 0 !== t.boundingBox ? (null === t.boundingBox && t.computeBoundingBox(), us.copy(t.boundingBox)) : (null === n.boundingBox && n.computeBoundingBox(), 
          us.copy(n.boundingBox)), us.applyMatrix4(t.matrixWorld), this.union(us);
        }
      }
      let s = t.children;
      for (let r = 0, a = s.length; r < a; r++) {
        this.expandByObject(s[r], e);
      }
      return this;
    }
    containsPoint(t) {
      return t.x >= this.min.x && t.x <= this.max.x && t.y >= this.min.y && t.y <= this.max.y && t.z >= this.min.z && t.z <= this.max.z;
    }
    containsBox(t) {
      return this.min.x <= t.min.x && t.max.x <= this.max.x && this.min.y <= t.min.y && t.max.y <= this.max.y && this.min.z <= t.min.z && t.max.z <= this.max.z;
    }
    getParameter(t, e) {
      return e.set((t.x - this.min.x) / (this.max.x - this.min.x), (t.y - this.min.y) / (this.max.y - this.min.y), (t.z - this.min.z) / (this.max.z - this.min.z));
    }
    intersectsBox(t) {
      return t.max.x >= this.min.x && t.min.x <= this.max.x && t.max.y >= this.min.y && t.min.y <= this.max.y && t.max.z >= this.min.z && t.min.z <= this.max.z;
    }
    intersectsSphere(t) {
      return this.clampPoint(t.center, Be), Be.distanceToSquared(t.center) <= t.radius * t.radius;
    }
    intersectsPlane(t) {
      let e, n;
      return t.normal.x > 0 ? (e = t.normal.x * this.min.x, n = t.normal.x * this.max.x) : (e = t.normal.x * this.max.x, 
      n = t.normal.x * this.min.x), t.normal.y > 0 ? (e += t.normal.y * this.min.y, n += t.normal.y * this.max.y) : (e += t.normal.y * this.max.y, 
      n += t.normal.y * this.min.y), t.normal.z > 0 ? (e += t.normal.z * this.min.z, n += t.normal.z * this.max.z) : (e += t.normal.z * this.max.z, 
      n += t.normal.z * this.min.z), e <= -t.constant && n >= -t.constant;
    }
    intersectsTriangle(t) {
      if (this.isEmpty()) {
        return !1;
      }
      this.getCenter(Ri), ds.subVectors(this.max, Ri), Qn.subVectors(t.a, Ri), jn.subVectors(t.b, Ri), 
      ti.subVectors(t.c, Ri), mn.subVectors(jn, Qn), gn.subVectors(ti, jn), Un.subVectors(Qn, ti);
      let e = [ 0, -mn.z, mn.y, 0, -gn.z, gn.y, 0, -Un.z, Un.y, mn.z, 0, -mn.x, gn.z, 0, -gn.x, Un.z, 0, -Un.x, -mn.y, mn.x, 0, -gn.y, gn.x, 0, -Un.y, Un.x, 0 ];
      return !(!aa(e, Qn, jn, ti, ds) || (e = [ 1, 0, 0, 0, 1, 0, 0, 0, 1 ], !aa(e, Qn, jn, ti, ds))) && (fs.crossVectors(mn, gn), 
      e = [ fs.x, fs.y, fs.z ], aa(e, Qn, jn, ti, ds));
    }
    clampPoint(t, e) {
      return e.copy(t).clamp(this.min, this.max);
    }
    distanceToPoint(t) {
      return this.clampPoint(t, Be).distanceTo(t);
    }
    getBoundingSphere(t) {
      return this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), t.radius = .5 * this.getSize(Be).length()), 
      t;
    }
    intersect(t) {
      return this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), 
      this;
    }
    union(t) {
      return this.min.min(t.min), this.max.max(t.max), this;
    }
    applyMatrix4(t) {
      return this.isEmpty() || (tn[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t), 
      tn[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t), tn[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t), 
      tn[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t), tn[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t), 
      tn[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t), tn[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t), 
      tn[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t), this.setFromPoints(tn)), 
      this;
    }
    translate(t) {
      return this.min.add(t), this.max.add(t), this;
    }
    equals(t) {
      return t.min.equals(this.min) && t.max.equals(this.max);
    }
    toJSON() {
      return {
        min: this.min.toArray(),
        max: this.max.toArray()
      };
    }
    fromJSON(t) {
      return this.min.fromArray(t.min), this.max.fromArray(t.max), this;
    }
  }, tn = [ new F, new F, new F, new F, new F, new F, new F, new F ], Be = new F, us = new En, Qn = new F, jn = new F, ti = new F, mn = new F, gn = new F, Un = new F, Ri = new F, ds = new F, fs = new F, Nn = new F;
  function aa(i, t, e, n, s) {
    for (let r = 0, a = i.length - 3; r <= a; r += 3) {
      Nn.fromArray(i, r);
      let o = s.x * Math.abs(Nn.x) + s.y * Math.abs(Nn.y) + s.z * Math.abs(Nn.z), c = t.dot(Nn), l = e.dot(Nn), h = n.dot(Nn);
      if (Math.max(-Math.max(c, l, h), Math.min(c, l, h)) > o) {
        return !1;
      }
    }
    return !0;
  }
  var yc = new En, Ii = new F, oa = new F, fi = class {
    constructor(t = new F, e = -1) {
      this.isSphere = !0, this.center = t, this.radius = e;
    }
    set(t, e) {
      return this.center.copy(t), this.radius = e, this;
    }
    setFromPoints(t, e) {
      let n = this.center;
      void 0 !== e ? n.copy(e) : yc.setFromPoints(t).getCenter(n);
      let s = 0;
      for (let r = 0, a = t.length; r < a; r++) {
        s = Math.max(s, n.distanceToSquared(t[r]));
      }
      return this.radius = Math.sqrt(s), this;
    }
    copy(t) {
      return this.center.copy(t.center), this.radius = t.radius, this;
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return this.center.set(0, 0, 0), this.radius = -1, this;
    }
    containsPoint(t) {
      return t.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(t) {
      return t.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(t) {
      let e = this.radius + t.radius;
      return t.center.distanceToSquared(this.center) <= e * e;
    }
    intersectsBox(t) {
      return t.intersectsSphere(this);
    }
    intersectsPlane(t) {
      return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(t, e) {
      let n = this.center.distanceToSquared(t);
      return e.copy(t), n > this.radius * this.radius && (e.sub(this.center).normalize(), 
      e.multiplyScalar(this.radius).add(this.center)), e;
    }
    getBoundingBox(t) {
      return this.isEmpty() ? (t.makeEmpty(), t) : (t.set(this.center, this.center), t.expandByScalar(this.radius), 
      t);
    }
    applyMatrix4(t) {
      return this.center.applyMatrix4(t), this.radius = this.radius * t.getMaxScaleOnAxis(), 
      this;
    }
    translate(t) {
      return this.center.add(t), this;
    }
    expandByPoint(t) {
      if (this.isEmpty()) {
        return this.center.copy(t), this.radius = 0, this;
      }
      Ii.subVectors(t, this.center);
      let e = Ii.lengthSq();
      if (e > this.radius * this.radius) {
        let n = Math.sqrt(e), s = .5 * (n - this.radius);
        this.center.addScaledVector(Ii, s / n), this.radius += s;
      }
      return this;
    }
    union(t) {
      return t.isEmpty() ? this : this.isEmpty() ? (this.copy(t), this) : (!0 === this.center.equals(t.center) ? this.radius = Math.max(this.radius, t.radius) : (oa.subVectors(t.center, this.center).setLength(t.radius), 
      this.expandByPoint(Ii.copy(t.center).add(oa)), this.expandByPoint(Ii.copy(t.center).sub(oa))), 
      this);
    }
    equals(t) {
      return t.center.equals(this.center) && t.radius === this.radius;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    toJSON() {
      return {
        radius: this.radius,
        center: this.center.toArray()
      };
    }
    fromJSON(t) {
      return this.radius = t.radius, this.center.fromArray(t.center), this;
    }
  }, en = new F, la = new F, ps = new F, _n = new F, ca = new F, ms = new F, ha = new F, oe = class i {
    constructor(t, e, n, s, r, a, o, c, l, h, d, f, p, _, v, m) {
      i.prototype.isMatrix4 = !0, this.elements = [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ], 
      void 0 !== t && this.set(t, e, n, s, r, a, o, c, l, h, d, f, p, _, v, m);
    }
    set(t, e, n, s, r, a, o, c, l, h, d, f, p, _, v, m) {
      let u = this.elements;
      return u[0] = t, u[4] = e, u[8] = n, u[12] = s, u[1] = r, u[5] = a, u[9] = o, u[13] = c, 
      u[2] = l, u[6] = h, u[10] = d, u[14] = f, u[3] = p, u[7] = _, u[11] = v, u[15] = m, 
      this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    clone() {
      return (new i).fromArray(this.elements);
    }
    copy(t) {
      let e = this.elements, n = t.elements;
      return e[0] = n[0], e[1] = n[1], e[2] = n[2], e[3] = n[3], e[4] = n[4], e[5] = n[5], 
      e[6] = n[6], e[7] = n[7], e[8] = n[8], e[9] = n[9], e[10] = n[10], e[11] = n[11], 
      e[12] = n[12], e[13] = n[13], e[14] = n[14], e[15] = n[15], this;
    }
    copyPosition(t) {
      let e = this.elements, n = t.elements;
      return e[12] = n[12], e[13] = n[13], e[14] = n[14], this;
    }
    setFromMatrix3(t) {
      let e = t.elements;
      return this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), 
      this;
    }
    extractBasis(t, e, n) {
      return t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), 
      this;
    }
    makeBasis(t, e, n) {
      return this.set(t.x, e.x, n.x, 0, t.y, e.y, n.y, 0, t.z, e.z, n.z, 0, 0, 0, 0, 1), 
      this;
    }
    extractRotation(t) {
      let e = this.elements, n = t.elements, s = 1 / ei.setFromMatrixColumn(t, 0).length(), r = 1 / ei.setFromMatrixColumn(t, 1).length(), a = 1 / ei.setFromMatrixColumn(t, 2).length();
      return e[0] = n[0] * s, e[1] = n[1] * s, e[2] = n[2] * s, e[3] = 0, e[4] = n[4] * r, 
      e[5] = n[5] * r, e[6] = n[6] * r, e[7] = 0, e[8] = n[8] * a, e[9] = n[9] * a, e[10] = n[10] * a, 
      e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
    }
    makeRotationFromEuler(t) {
      let e = this.elements, n = t.x, s = t.y, r = t.z, a = Math.cos(n), o = Math.sin(n), c = Math.cos(s), l = Math.sin(s), h = Math.cos(r), d = Math.sin(r);
      if ('XYZ' === t.order) {
        let f = a * h, p = a * d, _ = o * h, v = o * d;
        e[0] = c * h, e[4] = -c * d, e[8] = l, e[1] = p + _ * l, e[5] = f - v * l, e[9] = -o * c, 
        e[2] = v - f * l, e[6] = _ + p * l, e[10] = a * c;
      } else if ('YXZ' === t.order) {
        let f = c * h, p = c * d, _ = l * h, v = l * d;
        e[0] = f + v * o, e[4] = _ * o - p, e[8] = a * l, e[1] = a * d, e[5] = a * h, e[9] = -o, 
        e[2] = p * o - _, e[6] = v + f * o, e[10] = a * c;
      } else if ('ZXY' === t.order) {
        let f = c * h, p = c * d, _ = l * h, v = l * d;
        e[0] = f - v * o, e[4] = -a * d, e[8] = _ + p * o, e[1] = p + _ * o, e[5] = a * h, 
        e[9] = v - f * o, e[2] = -a * l, e[6] = o, e[10] = a * c;
      } else if ('ZYX' === t.order) {
        let f = a * h, p = a * d, _ = o * h, v = o * d;
        e[0] = c * h, e[4] = _ * l - p, e[8] = f * l + v, e[1] = c * d, e[5] = v * l + f, 
        e[9] = p * l - _, e[2] = -l, e[6] = o * c, e[10] = a * c;
      } else if ('YZX' === t.order) {
        let f = a * c, p = a * l, _ = o * c, v = o * l;
        e[0] = c * h, e[4] = v - f * d, e[8] = _ * d + p, e[1] = d, e[5] = a * h, e[9] = -o * h, 
        e[2] = -l * h, e[6] = p * d + _, e[10] = f - v * d;
      } else if ('XZY' === t.order) {
        let f = a * c, p = a * l, _ = o * c, v = o * l;
        e[0] = c * h, e[4] = -d, e[8] = l * h, e[1] = f * d + v, e[5] = a * h, e[9] = p * d - _, 
        e[2] = _ * d - p, e[6] = o * h, e[10] = v * d + f;
      }
      return e[3] = 0, e[7] = 0, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, 
      this;
    }
    makeRotationFromQuaternion(t) {
      return this.compose(Mc, t, Sc);
    }
    lookAt(t, e, n) {
      let s = this.elements;
      return Ce.subVectors(t, e), 0 === Ce.lengthSq() && (Ce.z = 1), Ce.normalize(), xn.crossVectors(n, Ce), 
      0 === xn.lengthSq() && (1 === Math.abs(n.z) ? Ce.x += 1e-4 : Ce.z += 1e-4, Ce.normalize(), 
      xn.crossVectors(n, Ce)), xn.normalize(), gs.crossVectors(Ce, xn), s[0] = xn.x, s[4] = gs.x, 
      s[8] = Ce.x, s[1] = xn.y, s[5] = gs.y, s[9] = Ce.y, s[2] = xn.z, s[6] = gs.z, s[10] = Ce.z, 
      this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let n = t.elements, s = e.elements, r = this.elements, a = n[0], o = n[4], c = n[8], l = n[12], h = n[1], d = n[5], f = n[9], p = n[13], _ = n[2], v = n[6], m = n[10], u = n[14], A = n[3], T = n[7], b = n[11], R = n[15], w = s[0], P = s[4], N = s[8], M = s[12], y = s[1], I = s[5], z = s[9], H = s[13], X = s[2], Z = s[6], W = s[10], et = s[14], k = s[3], rt = s[7], ct = s[11], St = s[15];
      return r[0] = a * w + o * y + c * X + l * k, r[4] = a * P + o * I + c * Z + l * rt, 
      r[8] = a * N + o * z + c * W + l * ct, r[12] = a * M + o * H + c * et + l * St, 
      r[1] = h * w + d * y + f * X + p * k, r[5] = h * P + d * I + f * Z + p * rt, r[9] = h * N + d * z + f * W + p * ct, 
      r[13] = h * M + d * H + f * et + p * St, r[2] = _ * w + v * y + m * X + u * k, r[6] = _ * P + v * I + m * Z + u * rt, 
      r[10] = _ * N + v * z + m * W + u * ct, r[14] = _ * M + v * H + m * et + u * St, 
      r[3] = A * w + T * y + b * X + R * k, r[7] = A * P + T * I + b * Z + R * rt, r[11] = A * N + T * z + b * W + R * ct, 
      r[15] = A * M + T * H + b * et + R * St, this;
    }
    multiplyScalar(t) {
      let e = this.elements;
      return e[0] *= t, e[4] *= t, e[8] *= t, e[12] *= t, e[1] *= t, e[5] *= t, e[9] *= t, 
      e[13] *= t, e[2] *= t, e[6] *= t, e[10] *= t, e[14] *= t, e[3] *= t, e[7] *= t, 
      e[11] *= t, e[15] *= t, this;
    }
    determinant() {
      let t = this.elements, e = t[0], n = t[4], s = t[8], r = t[12], a = t[1], o = t[5], c = t[9], l = t[13], h = t[2], d = t[6], f = t[10], p = t[14], _ = t[3], v = t[7], m = t[11], u = t[15];
      return _ * (+r * c * d - s * l * d - r * o * f + n * l * f + s * o * p - n * c * p) + v * (+e * c * p - e * l * f + r * a * f - s * a * p + s * l * h - r * c * h) + m * (+e * l * d - e * o * p - r * a * d + n * a * p + r * o * h - n * l * h) + u * (-s * o * h - e * c * d + e * o * f + s * a * d - n * a * f + n * c * h);
    }
    transpose() {
      let e, t = this.elements;
      return e = t[1], t[1] = t[4], t[4] = e, e = t[2], t[2] = t[8], t[8] = e, e = t[6], 
      t[6] = t[9], t[9] = e, e = t[3], t[3] = t[12], t[12] = e, e = t[7], t[7] = t[13], 
      t[13] = e, e = t[11], t[11] = t[14], t[14] = e, this;
    }
    setPosition(t, e, n) {
      let s = this.elements;
      return t.isVector3 ? (s[12] = t.x, s[13] = t.y, s[14] = t.z) : (s[12] = t, s[13] = e, 
      s[14] = n), this;
    }
    invert() {
      let t = this.elements, e = t[0], n = t[1], s = t[2], r = t[3], a = t[4], o = t[5], c = t[6], l = t[7], h = t[8], d = t[9], f = t[10], p = t[11], _ = t[12], v = t[13], m = t[14], u = t[15], A = d * m * l - v * f * l + v * c * p - o * m * p - d * c * u + o * f * u, T = _ * f * l - h * m * l - _ * c * p + a * m * p + h * c * u - a * f * u, b = h * v * l - _ * d * l + _ * o * p - a * v * p - h * o * u + a * d * u, R = _ * d * c - h * v * c - _ * o * f + a * v * f + h * o * m - a * d * m, w = e * A + n * T + s * b + r * R;
      if (0 === w) {
        return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      }
      let P = 1 / w;
      return t[0] = A * P, t[1] = (v * f * r - d * m * r - v * s * p + n * m * p + d * s * u - n * f * u) * P, 
      t[2] = (o * m * r - v * c * r + v * s * l - n * m * l - o * s * u + n * c * u) * P, 
      t[3] = (d * c * r - o * f * r - d * s * l + n * f * l + o * s * p - n * c * p) * P, 
      t[4] = T * P, t[5] = (h * m * r - _ * f * r + _ * s * p - e * m * p - h * s * u + e * f * u) * P, 
      t[6] = (_ * c * r - a * m * r - _ * s * l + e * m * l + a * s * u - e * c * u) * P, 
      t[7] = (a * f * r - h * c * r + h * s * l - e * f * l - a * s * p + e * c * p) * P, 
      t[8] = b * P, t[9] = (_ * d * r - h * v * r - _ * n * p + e * v * p + h * n * u - e * d * u) * P, 
      t[10] = (a * v * r - _ * o * r + _ * n * l - e * v * l - a * n * u + e * o * u) * P, 
      t[11] = (h * o * r - a * d * r - h * n * l + e * d * l + a * n * p - e * o * p) * P, 
      t[12] = R * P, t[13] = (h * v * s - _ * d * s + _ * n * f - e * v * f - h * n * m + e * d * m) * P, 
      t[14] = (_ * o * s - a * v * s - _ * n * c + e * v * c + a * n * m - e * o * m) * P, 
      t[15] = (a * d * s - h * o * s + h * n * c - e * d * c - a * n * f + e * o * f) * P, 
      this;
    }
    scale(t) {
      let e = this.elements, n = t.x, s = t.y, r = t.z;
      return e[0] *= n, e[4] *= s, e[8] *= r, e[1] *= n, e[5] *= s, e[9] *= r, e[2] *= n, 
      e[6] *= s, e[10] *= r, e[3] *= n, e[7] *= s, e[11] *= r, this;
    }
    getMaxScaleOnAxis() {
      let t = this.elements, e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], s = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(e, n, s));
    }
    makeTranslation(t, e, n) {
      return t.isVector3 ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1) : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, n, 0, 0, 0, 1), 
      this;
    }
    makeRotationX(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(1, 0, 0, 0, 0, e, -n, 0, 0, n, e, 0, 0, 0, 0, 1), this;
    }
    makeRotationY(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(e, 0, n, 0, 0, 1, 0, 0, -n, 0, e, 0, 0, 0, 0, 1), this;
    }
    makeRotationZ(t) {
      let e = Math.cos(t), n = Math.sin(t);
      return this.set(e, -n, 0, 0, n, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    makeRotationAxis(t, e) {
      let n = Math.cos(e), s = Math.sin(e), r = 1 - n, a = t.x, o = t.y, c = t.z, l = r * a, h = r * o;
      return this.set(l * a + n, l * o - s * c, l * c + s * o, 0, l * o + s * c, h * o + n, h * c - s * a, 0, l * c - s * o, h * c + s * a, r * c * c + n, 0, 0, 0, 0, 1), 
      this;
    }
    makeScale(t, e, n) {
      return this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
    }
    makeShear(t, e, n, s, r, a) {
      return this.set(1, n, r, 0, t, 1, a, 0, e, s, 1, 0, 0, 0, 0, 1), this;
    }
    compose(t, e, n) {
      let s = this.elements, r = e._x, a = e._y, o = e._z, c = e._w, l = r + r, h = a + a, d = o + o, f = r * l, p = r * h, _ = r * d, v = a * h, m = a * d, u = o * d, A = c * l, T = c * h, b = c * d, R = n.x, w = n.y, P = n.z;
      return s[0] = (1 - (v + u)) * R, s[1] = (p + b) * R, s[2] = (_ - T) * R, s[3] = 0, 
      s[4] = (p - b) * w, s[5] = (1 - (f + u)) * w, s[6] = (m + A) * w, s[7] = 0, s[8] = (_ + T) * P, 
      s[9] = (m - A) * P, s[10] = (1 - (f + v)) * P, s[11] = 0, s[12] = t.x, s[13] = t.y, 
      s[14] = t.z, s[15] = 1, this;
    }
    decompose(t, e, n) {
      let s = this.elements, r = ei.set(s[0], s[1], s[2]).length(), a = ei.set(s[4], s[5], s[6]).length(), o = ei.set(s[8], s[9], s[10]).length();
      this.determinant() < 0 && (r = -r), t.x = s[12], t.y = s[13], t.z = s[14], ze.copy(this);
      let l = 1 / r, h = 1 / a, d = 1 / o;
      return ze.elements[0] *= l, ze.elements[1] *= l, ze.elements[2] *= l, ze.elements[4] *= h, 
      ze.elements[5] *= h, ze.elements[6] *= h, ze.elements[8] *= d, ze.elements[9] *= d, 
      ze.elements[10] *= d, e.setFromRotationMatrix(ze), n.x = r, n.y = a, n.z = o, this;
    }
    makePerspective(t, e, n, s, r, a, o = Ve, c = !1) {
      let _, v, l = this.elements, h = 2 * r / (e - t), d = 2 * r / (n - s), f = (e + t) / (e - t), p = (n + s) / (n - s);
      if (c) {
        _ = r / (a - r), v = a * r / (a - r);
      } else if (o === Ve) {
        _ = -(a + r) / (a - r), v = -2 * a * r / (a - r);
      } else {
        if (2001 !== o) {
          throw new Error('THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + o);
        }
        _ = -a / (a - r), v = -a * r / (a - r);
      }
      return l[0] = h, l[4] = 0, l[8] = f, l[12] = 0, l[1] = 0, l[5] = d, l[9] = p, l[13] = 0, 
      l[2] = 0, l[6] = 0, l[10] = _, l[14] = v, l[3] = 0, l[7] = 0, l[11] = -1, l[15] = 0, 
      this;
    }
    makeOrthographic(t, e, n, s, r, a, o = Ve, c = !1) {
      let _, v, l = this.elements, h = 2 / (e - t), d = 2 / (n - s), f = -(e + t) / (e - t), p = -(n + s) / (n - s);
      if (c) {
        _ = 1 / (a - r), v = a / (a - r);
      } else if (o === Ve) {
        _ = -2 / (a - r), v = -(a + r) / (a - r);
      } else {
        if (2001 !== o) {
          throw new Error('THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + o);
        }
        _ = -1 / (a - r), v = -r / (a - r);
      }
      return l[0] = h, l[4] = 0, l[8] = 0, l[12] = f, l[1] = 0, l[5] = d, l[9] = 0, l[13] = p, 
      l[2] = 0, l[6] = 0, l[10] = _, l[14] = v, l[3] = 0, l[7] = 0, l[11] = 0, l[15] = 1, 
      this;
    }
    equals(t) {
      let e = this.elements, n = t.elements;
      for (let s = 0; s < 16; s++) {
        if (e[s] !== n[s]) {
          return !1;
        }
      }
      return !0;
    }
    fromArray(t, e = 0) {
      for (let n = 0; n < 16; n++) {
        this.elements[n] = t[n + e];
      }
      return this;
    }
    toArray(t = [], e = 0) {
      let n = this.elements;
      return t[e] = n[0], t[e + 1] = n[1], t[e + 2] = n[2], t[e + 3] = n[3], t[e + 4] = n[4], 
      t[e + 5] = n[5], t[e + 6] = n[6], t[e + 7] = n[7], t[e + 8] = n[8], t[e + 9] = n[9], 
      t[e + 10] = n[10], t[e + 11] = n[11], t[e + 12] = n[12], t[e + 13] = n[13], t[e + 14] = n[14], 
      t[e + 15] = n[15], t;
    }
  }, ei = new F, ze = new oe, Mc = new F(0, 0, 0), Sc = new F(1, 1, 1), xn = new F, gs = new F, Ce = new F, Co = new oe, Ro = new hn, Ge = class i {
    constructor(t = 0, e = 0, n = 0, s = i.DEFAULT_ORDER) {
      this.isEuler = !0, this._x = t, this._y = e, this._z = n, this._order = s;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get order() {
      return this._order;
    }
    set order(t) {
      this._order = t, this._onChangeCallback();
    }
    set(t, e, n, s = this._order) {
      return this._x = t, this._y = e, this._z = n, this._order = s, this._onChangeCallback(), 
      this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(t) {
      return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), 
      this;
    }
    setFromRotationMatrix(t, e = this._order, n = !0) {
      let s = t.elements, r = s[0], a = s[4], o = s[8], c = s[1], l = s[5], h = s[9], d = s[2], f = s[6], p = s[10];
      switch (e) {
       case 'XYZ':
        this._y = Math.asin(Bt(o, -1, 1)), Math.abs(o) < .9999999 ? (this._x = Math.atan2(-h, p), 
        this._z = Math.atan2(-a, r)) : (this._x = Math.atan2(f, l), this._z = 0);
        break;

       case 'YXZ':
        this._x = Math.asin(-Bt(h, -1, 1)), Math.abs(h) < .9999999 ? (this._y = Math.atan2(o, p), 
        this._z = Math.atan2(c, l)) : (this._y = Math.atan2(-d, r), this._z = 0);
        break;

       case 'ZXY':
        this._x = Math.asin(Bt(f, -1, 1)), Math.abs(f) < .9999999 ? (this._y = Math.atan2(-d, p), 
        this._z = Math.atan2(-a, l)) : (this._y = 0, this._z = Math.atan2(c, r));
        break;

       case 'ZYX':
        this._y = Math.asin(-Bt(d, -1, 1)), Math.abs(d) < .9999999 ? (this._x = Math.atan2(f, p), 
        this._z = Math.atan2(c, r)) : (this._x = 0, this._z = Math.atan2(-a, l));
        break;

       case 'YZX':
        this._z = Math.asin(Bt(c, -1, 1)), Math.abs(c) < .9999999 ? (this._x = Math.atan2(-h, l), 
        this._y = Math.atan2(-d, r)) : (this._x = 0, this._y = Math.atan2(o, p));
        break;

       case 'XZY':
        this._z = Math.asin(-Bt(a, -1, 1)), Math.abs(a) < .9999999 ? (this._x = Math.atan2(f, l), 
        this._y = Math.atan2(o, r)) : (this._x = Math.atan2(-h, p), this._y = 0);
        break;

       default:
        console.warn('THREE.Euler: .setFromRotationMatrix() encountered an unknown order: ' + e);
      }
      return this._order = e, !0 === n && this._onChangeCallback(), this;
    }
    setFromQuaternion(t, e, n) {
      return Co.makeRotationFromQuaternion(t), this.setFromRotationMatrix(Co, e, n);
    }
    setFromVector3(t, e = this._order) {
      return this.set(t.x, t.y, t.z, e);
    }
    reorder(t) {
      return Ro.setFromEuler(this), this.setFromQuaternion(Ro, t);
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
    }
    fromArray(t) {
      return this._x = t[0], this._y = t[1], this._z = t[2], void 0 !== t[3] && (this._order = t[3]), 
      this._onChangeCallback(), this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._order, 
      t;
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {}
    * [Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._order;
    }
  };
  Ge.DEFAULT_ORDER = 'XYZ';
  var Bi = class {
    constructor() {
      this.mask = 1;
    }
    set(t) {
      this.mask = 1 << t >>> 0;
    }
    enable(t) {
      this.mask |= 1 << t;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(t) {
      this.mask ^= 1 << t;
    }
    disable(t) {
      this.mask &= ~(1 << t);
    }
    disableAll() {
      this.mask = 0;
    }
    test(t) {
      return 0 !== (this.mask & t.mask);
    }
    isEnabled(t) {
      return 0 !== (this.mask & 1 << t);
    }
  }, bc = 0, Io = new F, ni = new hn, nn = new oe, _s = new F, Pi = new F, Ec = new F, Tc = new hn, Po = new F(1, 0, 0), Lo = new F(0, 1, 0), Do = new F(0, 0, 1), Uo = {
    type: 'added'
  }, Ac = {
    type: 'removed'
  }, ii = {
    type: 'childadded',
    child: null
  }, ua = {
    type: 'childremoved',
    child: null
  }, ye = class i extends cn {
    constructor() {
      super(), this.isObject3D = !0, Object.defineProperty(this, 'id', {
        value: bc++
      }), this.uuid = as(), this.name = '', this.type = 'Object3D', this.parent = null, 
      this.children = [], this.up = i.DEFAULT_UP.clone();
      let t = new F, e = new Ge, n = new hn, s = new F(1, 1, 1);
      e._onChange(function r() {
        n.setFromEuler(e, !1);
      }), n._onChange(function a() {
        e.setFromQuaternion(n, void 0, !1);
      }), Object.defineProperties(this, {
        position: {
          configurable: !0,
          enumerable: !0,
          value: t
        },
        rotation: {
          configurable: !0,
          enumerable: !0,
          value: e
        },
        quaternion: {
          configurable: !0,
          enumerable: !0,
          value: n
        },
        scale: {
          configurable: !0,
          enumerable: !0,
          value: s
        },
        modelViewMatrix: {
          value: new oe
        },
        normalMatrix: {
          value: new Lt
        }
      }), this.matrix = new oe, this.matrixWorld = new oe, this.matrixAutoUpdate = i.DEFAULT_MATRIX_AUTO_UPDATE, 
      this.matrixWorldAutoUpdate = i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, 
      this.layers = new Bi, this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, 
      this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, 
      this.customDistanceMaterial = void 0, this.userData = {};
    }
    onBeforeShadow() {}
    onAfterShadow() {}
    onBeforeRender() {}
    onAfterRender() {}
    applyMatrix4(t) {
      this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t), this.matrix.decompose(this.position, this.quaternion, this.scale);
    }
    applyQuaternion(t) {
      return this.quaternion.premultiply(t), this;
    }
    setRotationFromAxisAngle(t, e) {
      this.quaternion.setFromAxisAngle(t, e);
    }
    setRotationFromEuler(t) {
      this.quaternion.setFromEuler(t, !0);
    }
    setRotationFromMatrix(t) {
      this.quaternion.setFromRotationMatrix(t);
    }
    setRotationFromQuaternion(t) {
      this.quaternion.copy(t);
    }
    rotateOnAxis(t, e) {
      return ni.setFromAxisAngle(t, e), this.quaternion.multiply(ni), this;
    }
    rotateOnWorldAxis(t, e) {
      return ni.setFromAxisAngle(t, e), this.quaternion.premultiply(ni), this;
    }
    rotateX(t) {
      return this.rotateOnAxis(Po, t);
    }
    rotateY(t) {
      return this.rotateOnAxis(Lo, t);
    }
    rotateZ(t) {
      return this.rotateOnAxis(Do, t);
    }
    translateOnAxis(t, e) {
      return Io.copy(t).applyQuaternion(this.quaternion), this.position.add(Io.multiplyScalar(e)), 
      this;
    }
    translateX(t) {
      return this.translateOnAxis(Po, t);
    }
    translateY(t) {
      return this.translateOnAxis(Lo, t);
    }
    translateZ(t) {
      return this.translateOnAxis(Do, t);
    }
    localToWorld(t) {
      return this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld);
    }
    worldToLocal(t) {
      return this.updateWorldMatrix(!0, !1), t.applyMatrix4(nn.copy(this.matrixWorld).invert());
    }
    lookAt(t, e, n) {
      t.isVector3 ? _s.copy(t) : _s.set(t, e, n);
      let s = this.parent;
      this.updateWorldMatrix(!0, !1), Pi.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? nn.lookAt(Pi, _s, this.up) : nn.lookAt(_s, Pi, this.up), 
      this.quaternion.setFromRotationMatrix(nn), s && (nn.extractRotation(s.matrixWorld), 
      ni.setFromRotationMatrix(nn), this.quaternion.premultiply(ni.invert()));
    }
    add(t) {
      if (arguments.length > 1) {
        for (let e = 0; e < arguments.length; e++) {
          this.add(arguments[e]);
        }
        return this;
      }
      return t === this ? (console.error('THREE.Object3D.add: object can\'t be added as a child of itself.', t), 
      this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), 
      t.dispatchEvent(Uo), ii.child = t, this.dispatchEvent(ii), ii.child = null) : console.error('THREE.Object3D.add: object not an instance of THREE.Object3D.', t), 
      this);
    }
    remove(t) {
      if (arguments.length > 1) {
        for (let n = 0; n < arguments.length; n++) {
          this.remove(arguments[n]);
        }
        return this;
      }
      let e = this.children.indexOf(t);
      return -1 !== e && (t.parent = null, this.children.splice(e, 1), t.dispatchEvent(Ac), 
      ua.child = t, this.dispatchEvent(ua), ua.child = null), this;
    }
    removeFromParent() {
      let t = this.parent;
      return null !== t && t.remove(this), this;
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(t) {
      return this.updateWorldMatrix(!0, !1), nn.copy(this.matrixWorld).invert(), null !== t.parent && (t.parent.updateWorldMatrix(!0, !1), 
      nn.multiply(t.parent.matrixWorld)), t.applyMatrix4(nn), t.removeFromParent(), t.parent = this, 
      this.children.push(t), t.updateWorldMatrix(!1, !0), t.dispatchEvent(Uo), ii.child = t, 
      this.dispatchEvent(ii), ii.child = null, this;
    }
    getObjectById(t) {
      return this.getObjectByProperty('id', t);
    }
    getObjectByName(t) {
      return this.getObjectByProperty('name', t);
    }
    getObjectByProperty(t, e) {
      if (this[t] === e) {
        return this;
      }
      for (let n = 0, s = this.children.length; n < s; n++) {
        let a = this.children[n].getObjectByProperty(t, e);
        if (void 0 !== a) {
          return a;
        }
      }
    }
    getObjectsByProperty(t, e, n = []) {
      this[t] === e && n.push(this);
      let s = this.children;
      for (let r = 0, a = s.length; r < a; r++) {
        s[r].getObjectsByProperty(t, e, n);
      }
      return n;
    }
    getWorldPosition(t) {
      return this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld);
    }
    getWorldQuaternion(t) {
      return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Pi, t, Ec), t;
    }
    getWorldScale(t) {
      return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Pi, Tc, t), t;
    }
    getWorldDirection(t) {
      this.updateWorldMatrix(!0, !1);
      let e = this.matrixWorld.elements;
      return t.set(e[8], e[9], e[10]).normalize();
    }
    raycast() {}
    traverse(t) {
      t(this);
      let e = this.children;
      for (let n = 0, s = e.length; n < s; n++) {
        e[n].traverse(t);
      }
    }
    traverseVisible(t) {
      if (!1 === this.visible) {
        return;
      }
      t(this);
      let e = this.children;
      for (let n = 0, s = e.length; n < s; n++) {
        e[n].traverseVisible(t);
      }
    }
    traverseAncestors(t) {
      let e = this.parent;
      null !== e && (t(e), e.traverseAncestors(t));
    }
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale), this.matrixWorldNeedsUpdate = !0;
    }
    updateMatrixWorld(t) {
      this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (!0 === this.matrixWorldAutoUpdate && (null === this.parent ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), 
      this.matrixWorldNeedsUpdate = !1, t = !0);
      let e = this.children;
      for (let n = 0, s = e.length; n < s; n++) {
        e[n].updateMatrixWorld(t);
      }
    }
    updateWorldMatrix(t, e) {
      let n = this.parent;
      if (!0 === t && null !== n && n.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), 
      !0 === this.matrixWorldAutoUpdate && (null === this.parent ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), 
      !0 === e) {
        let s = this.children;
        for (let r = 0, a = s.length; r < a; r++) {
          s[r].updateWorldMatrix(!1, !0);
        }
      }
    }
    toJSON(t) {
      let e = void 0 === t || 'string' == typeof t, n = {};
      e && (t = {
        geometries: {},
        materials: {},
        textures: {},
        images: {},
        shapes: {},
        skeletons: {},
        animations: {},
        nodes: {}
      }, n.metadata = {
        version: 4.7,
        type: 'Object',
        generator: 'Object3D.toJSON'
      });
      let s = {};
      s.uuid = this.uuid, s.type = this.type, '' !== this.name && (s.name = this.name), 
      !0 === this.castShadow && (s.castShadow = !0), !0 === this.receiveShadow && (s.receiveShadow = !0), 
      !1 === this.visible && (s.visible = !1), !1 === this.frustumCulled && (s.frustumCulled = !1), 
      0 !== this.renderOrder && (s.renderOrder = this.renderOrder), Object.keys(this.userData).length > 0 && (s.userData = this.userData), 
      s.layers = this.layers.mask, s.matrix = this.matrix.toArray(), s.up = this.up.toArray(), 
      !1 === this.matrixAutoUpdate && (s.matrixAutoUpdate = !1), this.isInstancedMesh && (s.type = 'InstancedMesh', 
      s.count = this.count, s.instanceMatrix = this.instanceMatrix.toJSON(), null !== this.instanceColor && (s.instanceColor = this.instanceColor.toJSON())), 
      this.isBatchedMesh && (s.type = 'BatchedMesh', s.perObjectFrustumCulled = this.perObjectFrustumCulled, 
      s.sortObjects = this.sortObjects, s.drawRanges = this._drawRanges, s.reservedRanges = this._reservedRanges, 
      s.geometryInfo = this._geometryInfo.map(o => ({
        ...o,
        boundingBox: o.boundingBox ? o.boundingBox.toJSON() : void 0,
        boundingSphere: o.boundingSphere ? o.boundingSphere.toJSON() : void 0
      })), s.instanceInfo = this._instanceInfo.map(o => ({
        ...o
      })), s.availableInstanceIds = this._availableInstanceIds.slice(), s.availableGeometryIds = this._availableGeometryIds.slice(), 
      s.nextIndexStart = this._nextIndexStart, s.nextVertexStart = this._nextVertexStart, 
      s.geometryCount = this._geometryCount, s.maxInstanceCount = this._maxInstanceCount, 
      s.maxVertexCount = this._maxVertexCount, s.maxIndexCount = this._maxIndexCount, 
      s.geometryInitialized = this._geometryInitialized, s.matricesTexture = this._matricesTexture.toJSON(t), 
      s.indirectTexture = this._indirectTexture.toJSON(t), null !== this._colorsTexture && (s.colorsTexture = this._colorsTexture.toJSON(t)), 
      null !== this.boundingSphere && (s.boundingSphere = this.boundingSphere.toJSON()), 
      null !== this.boundingBox && (s.boundingBox = this.boundingBox.toJSON()));
      function r(o, c) {
        return void 0 === o[c.uuid] && (o[c.uuid] = c.toJSON(t)), c.uuid;
      }
      if (this.isScene) {
        this.background && (this.background.isColor ? s.background = this.background.toJSON() : this.background.isTexture && (s.background = this.background.toJSON(t).uuid)), 
        this.environment && this.environment.isTexture && !0 !== this.environment.isRenderTargetTexture && (s.environment = this.environment.toJSON(t).uuid);
      } else if (this.isMesh || this.isLine || this.isPoints) {
        s.geometry = r(t.geometries, this.geometry);
        let o = this.geometry.parameters;
        if (void 0 !== o && void 0 !== o.shapes) {
          let c = o.shapes;
          if (Array.isArray(c)) {
            for (let l = 0, h = c.length; l < h; l++) {
              let d = c[l];
              r(t.shapes, d);
            }
          } else {
            r(t.shapes, c);
          }
        }
      }
      if (this.isSkinnedMesh && (s.bindMode = this.bindMode, s.bindMatrix = this.bindMatrix.toArray(), 
      void 0 !== this.skeleton && (r(t.skeletons, this.skeleton), s.skeleton = this.skeleton.uuid)), 
      void 0 !== this.material) {
        if (Array.isArray(this.material)) {
          let o = [];
          for (let c = 0, l = this.material.length; c < l; c++) {
            o.push(r(t.materials, this.material[c]));
          }
          s.material = o;
        } else {
          s.material = r(t.materials, this.material);
        }
      }
      if (this.children.length > 0) {
        s.children = [];
        for (let o = 0; o < this.children.length; o++) {
          s.children.push(this.children[o].toJSON(t).object);
        }
      }
      if (this.animations.length > 0) {
        s.animations = [];
        for (let o = 0; o < this.animations.length; o++) {
          let c = this.animations[o];
          s.animations.push(r(t.animations, c));
        }
      }
      if (e) {
        let o = a(t.geometries), c = a(t.materials), l = a(t.textures), h = a(t.images), d = a(t.shapes), f = a(t.skeletons), p = a(t.animations), _ = a(t.nodes);
        o.length > 0 && (n.geometries = o), c.length > 0 && (n.materials = c), l.length > 0 && (n.textures = l), 
        h.length > 0 && (n.images = h), d.length > 0 && (n.shapes = d), f.length > 0 && (n.skeletons = f), 
        p.length > 0 && (n.animations = p), _.length > 0 && (n.nodes = _);
      }
      return n.object = s, n;
      function a(o) {
        let c = [];
        for (let l in o) {
          let h = o[l];
          delete h.metadata, c.push(h);
        }
        return c;
      }
    }
    clone(t) {
      return (new this.constructor).copy(this, t);
    }
    copy(t, e = !0) {
      if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, 
      this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), this.matrix.copy(t.matrix), 
      this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, 
      this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, 
      this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, 
      this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, 
      this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), 
      !0 === e) {
        for (let n = 0; n < t.children.length; n++) {
          let s = t.children[n];
          this.add(s.clone());
        }
      }
      return this;
    }
  };
  ye.DEFAULT_UP = new F(0, 1, 0);
  ye.DEFAULT_MATRIX_AUTO_UPDATE = !0;
  ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
  var ke = new F, sn = new F, da = new F, rn = new F, si = new F, ri = new F, No = new F, fa = new F, pa = new F, ma = new F, ga = new se, _a = new se, xa = new se, Mn = class i {
    constructor(t = new F, e = new F, n = new F) {
      this.a = t, this.b = e, this.c = n;
    }
    static getNormal(t, e, n, s) {
      s.subVectors(n, e), ke.subVectors(t, e), s.cross(ke);
      let r = s.lengthSq();
      return r > 0 ? s.multiplyScalar(1 / Math.sqrt(r)) : s.set(0, 0, 0);
    }
    static getBarycoord(t, e, n, s, r) {
      ke.subVectors(s, e), sn.subVectors(n, e), da.subVectors(t, e);
      let a = ke.dot(ke), o = ke.dot(sn), c = ke.dot(da), l = sn.dot(sn), h = sn.dot(da), d = a * l - o * o;
      if (0 === d) {
        return r.set(0, 0, 0), null;
      }
      let f = 1 / d, p = (l * c - o * h) * f, _ = (a * h - o * c) * f;
      return r.set(1 - p - _, _, p);
    }
    static containsPoint(t, e, n, s) {
      return null !== this.getBarycoord(t, e, n, s, rn) && rn.x >= 0 && rn.y >= 0 && rn.x + rn.y <= 1;
    }
    static getInterpolation(t, e, n, s, r, a, o, c) {
      return null === this.getBarycoord(t, e, n, s, rn) ? (c.x = 0, c.y = 0, 'z' in c && (c.z = 0), 
      'w' in c && (c.w = 0), null) : (c.setScalar(0), c.addScaledVector(r, rn.x), c.addScaledVector(a, rn.y), 
      c.addScaledVector(o, rn.z), c);
    }
    static getInterpolatedAttribute(t, e, n, s, r, a) {
      return ga.setScalar(0), _a.setScalar(0), xa.setScalar(0), ga.fromBufferAttribute(t, e), 
      _a.fromBufferAttribute(t, n), xa.fromBufferAttribute(t, s), a.setScalar(0), a.addScaledVector(ga, r.x), 
      a.addScaledVector(_a, r.y), a.addScaledVector(xa, r.z), a;
    }
    static isFrontFacing(t, e, n, s) {
      return ke.subVectors(n, e), sn.subVectors(t, e), ke.cross(sn).dot(s) < 0;
    }
    set(t, e, n) {
      return this.a.copy(t), this.b.copy(e), this.c.copy(n), this;
    }
    setFromPointsAndIndices(t, e, n, s) {
      return this.a.copy(t[e]), this.b.copy(t[n]), this.c.copy(t[s]), this;
    }
    setFromAttributeAndIndices(t, e, n, s) {
      return this.a.fromBufferAttribute(t, e), this.b.fromBufferAttribute(t, n), this.c.fromBufferAttribute(t, s), 
      this;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    copy(t) {
      return this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this;
    }
    getArea() {
      return ke.subVectors(this.c, this.b), sn.subVectors(this.a, this.b), .5 * ke.cross(sn).length();
    }
    getMidpoint(t) {
      return t.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
    }
    getNormal(t) {
      return i.getNormal(this.a, this.b, this.c, t);
    }
    getPlane(t) {
      return t.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(t, e) {
      return i.getBarycoord(t, this.a, this.b, this.c, e);
    }
    getInterpolation(t, e, n, s, r) {
      return i.getInterpolation(t, this.a, this.b, this.c, e, n, s, r);
    }
    containsPoint(t) {
      return i.containsPoint(t, this.a, this.b, this.c);
    }
    isFrontFacing(t) {
      return i.isFrontFacing(this.a, this.b, this.c, t);
    }
    intersectsBox(t) {
      return t.intersectsTriangle(this);
    }
    closestPointToPoint(t, e) {
      let a, o, n = this.a, s = this.b, r = this.c;
      si.subVectors(s, n), ri.subVectors(r, n), fa.subVectors(t, n);
      let c = si.dot(fa), l = ri.dot(fa);
      if (c <= 0 && l <= 0) {
        return e.copy(n);
      }
      pa.subVectors(t, s);
      let h = si.dot(pa), d = ri.dot(pa);
      if (h >= 0 && d <= h) {
        return e.copy(s);
      }
      let f = c * d - h * l;
      if (f <= 0 && c >= 0 && h <= 0) {
        return a = c / (c - h), e.copy(n).addScaledVector(si, a);
      }
      ma.subVectors(t, r);
      let p = si.dot(ma), _ = ri.dot(ma);
      if (_ >= 0 && p <= _) {
        return e.copy(r);
      }
      let v = p * l - c * _;
      if (v <= 0 && l >= 0 && _ <= 0) {
        return o = l / (l - _), e.copy(n).addScaledVector(ri, o);
      }
      let m = h * _ - p * d;
      if (m <= 0 && d - h >= 0 && p - _ >= 0) {
        return No.subVectors(r, s), o = (d - h) / (d - h + (p - _)), e.copy(s).addScaledVector(No, o);
      }
      let u = 1 / (m + v + f);
      return a = v * u, o = f * u, e.copy(n).addScaledVector(si, a).addScaledVector(ri, o);
    }
    equals(t) {
      return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
    }
  }, Ll = {
    aliceblue: 15792383,
    antiquewhite: 16444375,
    aqua: 65535,
    aquamarine: 8388564,
    azure: 15794175,
    beige: 16119260,
    bisque: 16770244,
    black: 0,
    blanchedalmond: 16772045,
    blue: 255,
    blueviolet: 9055202,
    brown: 10824234,
    burlywood: 14596231,
    cadetblue: 6266528,
    chartreuse: 8388352,
    chocolate: 13789470,
    coral: 16744272,
    cornflowerblue: 6591981,
    cornsilk: 16775388,
    crimson: 14423100,
    cyan: 65535,
    darkblue: 139,
    darkcyan: 35723,
    darkgoldenrod: 12092939,
    darkgray: 11119017,
    darkgreen: 25600,
    darkgrey: 11119017,
    darkkhaki: 12433259,
    darkmagenta: 9109643,
    darkolivegreen: 5597999,
    darkorange: 16747520,
    darkorchid: 10040012,
    darkred: 9109504,
    darksalmon: 15308410,
    darkseagreen: 9419919,
    darkslateblue: 4734347,
    darkslategray: 3100495,
    darkslategrey: 3100495,
    darkturquoise: 52945,
    darkviolet: 9699539,
    deeppink: 16716947,
    deepskyblue: 49151,
    dimgray: 6908265,
    dimgrey: 6908265,
    dodgerblue: 2003199,
    firebrick: 11674146,
    floralwhite: 16775920,
    forestgreen: 2263842,
    fuchsia: 16711935,
    gainsboro: 14474460,
    ghostwhite: 16316671,
    gold: 16766720,
    goldenrod: 14329120,
    gray: 8421504,
    green: 32768,
    greenyellow: 11403055,
    grey: 8421504,
    honeydew: 15794160,
    hotpink: 16738740,
    indianred: 13458524,
    indigo: 4915330,
    ivory: 16777200,
    khaki: 15787660,
    lavender: 15132410,
    lavenderblush: 16773365,
    lawngreen: 8190976,
    lemonchiffon: 16775885,
    lightblue: 11393254,
    lightcoral: 15761536,
    lightcyan: 14745599,
    lightgoldenrodyellow: 16448210,
    lightgray: 13882323,
    lightgreen: 9498256,
    lightgrey: 13882323,
    lightpink: 16758465,
    lightsalmon: 16752762,
    lightseagreen: 2142890,
    lightskyblue: 8900346,
    lightslategray: 7833753,
    lightslategrey: 7833753,
    lightsteelblue: 11584734,
    lightyellow: 16777184,
    lime: 65280,
    limegreen: 3329330,
    linen: 16445670,
    magenta: 16711935,
    maroon: 8388608,
    mediumaquamarine: 6737322,
    mediumblue: 205,
    mediumorchid: 12211667,
    mediumpurple: 9662683,
    mediumseagreen: 3978097,
    mediumslateblue: 8087790,
    mediumspringgreen: 64154,
    mediumturquoise: 4772300,
    mediumvioletred: 13047173,
    midnightblue: 1644912,
    mintcream: 16121850,
    mistyrose: 16770273,
    moccasin: 16770229,
    navajowhite: 16768685,
    navy: 128,
    oldlace: 16643558,
    olive: 8421376,
    olivedrab: 7048739,
    orange: 16753920,
    orangered: 16729344,
    orchid: 14315734,
    palegoldenrod: 15657130,
    palegreen: 10025880,
    paleturquoise: 11529966,
    palevioletred: 14381203,
    papayawhip: 16773077,
    peachpuff: 16767673,
    peru: 13468991,
    pink: 16761035,
    plum: 14524637,
    powderblue: 11591910,
    purple: 8388736,
    rebeccapurple: 6697881,
    red: 16711680,
    rosybrown: 12357519,
    royalblue: 4286945,
    saddlebrown: 9127187,
    salmon: 16416882,
    sandybrown: 16032864,
    seagreen: 3050327,
    seashell: 16774638,
    sienna: 10506797,
    silver: 12632256,
    skyblue: 8900331,
    slateblue: 6970061,
    slategray: 7372944,
    slategrey: 7372944,
    snow: 16775930,
    springgreen: 65407,
    steelblue: 4620980,
    tan: 13808780,
    teal: 32896,
    thistle: 14204888,
    tomato: 16737095,
    turquoise: 4251856,
    violet: 15631086,
    wheat: 16113331,
    white: 16777215,
    whitesmoke: 16119285,
    yellow: 16776960,
    yellowgreen: 10145074
  }, vn = {
    h: 0,
    s: 0,
    l: 0
  }, xs = {
    h: 0,
    s: 0,
    l: 0
  };
  function va(i, t, e) {
    return e < 0 && (e += 1), e > 1 && (e -= 1), e < 1 / 6 ? i + 6 * (t - i) * e : e < .5 ? t : e < 2 / 3 ? i + 6 * (t - i) * (2 / 3 - e) : i;
  }
  var kt = class {
    constructor(t, e, n) {
      return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(t, e, n);
    }
    set(t, e, n) {
      if (void 0 === e && void 0 === n) {
        let s = t;
        s && s.isColor ? this.copy(s) : 'number' == typeof s ? this.setHex(s) : 'string' == typeof s && this.setStyle(s);
      } else {
        this.setRGB(t, e, n);
      }
      return this;
    }
    setScalar(t) {
      return this.r = t, this.g = t, this.b = t, this;
    }
    setHex(t, e = ge) {
      return t = Math.floor(t), this.r = (t >> 16 & 255) / 255, this.g = (t >> 8 & 255) / 255, 
      this.b = (255 & t) / 255, Vt.colorSpaceToWorking(this, e), this;
    }
    setRGB(t, e, n, s = Vt.workingColorSpace) {
      return this.r = t, this.g = e, this.b = n, Vt.colorSpaceToWorking(this, s), this;
    }
    setHSL(t, e, n, s = Vt.workingColorSpace) {
      if (t = gc(t, 1), e = Bt(e, 0, 1), n = Bt(n, 0, 1), 0 === e) {
        this.r = this.g = this.b = n;
      } else {
        let r = n <= .5 ? n * (1 + e) : n + e - n * e, a = 2 * n - r;
        this.r = va(a, r, t + 1 / 3), this.g = va(a, r, t), this.b = va(a, r, t - 1 / 3);
      }
      return Vt.colorSpaceToWorking(this, s), this;
    }
    setStyle(t, e = ge) {
      function n(r) {
        void 0 !== r && parseFloat(r) < 1 && console.warn('THREE.Color: Alpha component of ' + t + ' will be ignored.');
      }
      let s;
      if (s = /^(\w+)\(([^\)]*)\)/.exec(t)) {
        let r, a = s[1], o = s[2];
        switch (a) {
         case 'rgb':
         case 'rgba':
          if (r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) {
            return n(r[4]), this.setRGB(Math.min(255, parseInt(r[1], 10)) / 255, Math.min(255, parseInt(r[2], 10)) / 255, Math.min(255, parseInt(r[3], 10)) / 255, e);
          }
          if (r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) {
            return n(r[4]), this.setRGB(Math.min(100, parseInt(r[1], 10)) / 100, Math.min(100, parseInt(r[2], 10)) / 100, Math.min(100, parseInt(r[3], 10)) / 100, e);
          }
          break;

         case 'hsl':
         case 'hsla':
          if (r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)) {
            return n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, e);
          }
          break;

         default:
          console.warn('THREE.Color: Unknown color model ' + t);
        }
      } else if (s = /^\#([A-Fa-f\d]+)$/.exec(t)) {
        let r = s[1], a = r.length;
        if (3 === a) {
          return this.setRGB(parseInt(r.charAt(0), 16) / 15, parseInt(r.charAt(1), 16) / 15, parseInt(r.charAt(2), 16) / 15, e);
        }
        if (6 === a) {
          return this.setHex(parseInt(r, 16), e);
        }
        console.warn('THREE.Color: Invalid hex color ' + t);
      } else if (t && t.length > 0) {
        return this.setColorName(t, e);
      }
      return this;
    }
    setColorName(t, e = ge) {
      let n = Ll[t.toLowerCase()];
      return void 0 !== n ? this.setHex(n, e) : console.warn('THREE.Color: Unknown color ' + t), 
      this;
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(t) {
      return this.r = t.r, this.g = t.g, this.b = t.b, this;
    }
    copySRGBToLinear(t) {
      return this.r = on(t.r), this.g = on(t.g), this.b = on(t.b), this;
    }
    copyLinearToSRGB(t) {
      return this.r = ci(t.r), this.g = ci(t.g), this.b = ci(t.b), this;
    }
    convertSRGBToLinear() {
      return this.copySRGBToLinear(this), this;
    }
    convertLinearToSRGB() {
      return this.copyLinearToSRGB(this), this;
    }
    getHex(t = ge) {
      return Vt.workingToColorSpace(me.copy(this), t), 65536 * Math.round(Bt(255 * me.r, 0, 255)) + 256 * Math.round(Bt(255 * me.g, 0, 255)) + Math.round(Bt(255 * me.b, 0, 255));
    }
    getHexString(t = ge) {
      return ('000000' + this.getHex(t).toString(16)).slice(-6);
    }
    getHSL(t, e = Vt.workingColorSpace) {
      Vt.workingToColorSpace(me.copy(this), e);
      let c, l, n = me.r, s = me.g, r = me.b, a = Math.max(n, s, r), o = Math.min(n, s, r), h = (o + a) / 2;
      if (o === a) {
        c = 0, l = 0;
      } else {
        let d = a - o;
        switch (l = h <= .5 ? d / (a + o) : d / (2 - a - o), a) {
         case n:
          c = (s - r) / d + (s < r ? 6 : 0);
          break;

         case s:
          c = (r - n) / d + 2;
          break;

         case r:
          c = (n - s) / d + 4;
        }
        c /= 6;
      }
      return t.h = c, t.s = l, t.l = h, t;
    }
    getRGB(t, e = Vt.workingColorSpace) {
      return Vt.workingToColorSpace(me.copy(this), e), t.r = me.r, t.g = me.g, t.b = me.b, 
      t;
    }
    getStyle(t = ge) {
      Vt.workingToColorSpace(me.copy(this), t);
      let e = me.r, n = me.g, s = me.b;
      return t !== ge ? `color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})` : `rgb(${Math.round(255 * e)},${Math.round(255 * n)},${Math.round(255 * s)})`;
    }
    offsetHSL(t, e, n) {
      return this.getHSL(vn), this.setHSL(vn.h + t, vn.s + e, vn.l + n);
    }
    add(t) {
      return this.r += t.r, this.g += t.g, this.b += t.b, this;
    }
    addColors(t, e) {
      return this.r = t.r + e.r, this.g = t.g + e.g, this.b = t.b + e.b, this;
    }
    addScalar(t) {
      return this.r += t, this.g += t, this.b += t, this;
    }
    sub(t) {
      return this.r = Math.max(0, this.r - t.r), this.g = Math.max(0, this.g - t.g), this.b = Math.max(0, this.b - t.b), 
      this;
    }
    multiply(t) {
      return this.r *= t.r, this.g *= t.g, this.b *= t.b, this;
    }
    multiplyScalar(t) {
      return this.r *= t, this.g *= t, this.b *= t, this;
    }
    lerp(t, e) {
      return this.r += (t.r - this.r) * e, this.g += (t.g - this.g) * e, this.b += (t.b - this.b) * e, 
      this;
    }
    lerpColors(t, e, n) {
      return this.r = t.r + (e.r - t.r) * n, this.g = t.g + (e.g - t.g) * n, this.b = t.b + (e.b - t.b) * n, 
      this;
    }
    lerpHSL(t, e) {
      this.getHSL(vn), t.getHSL(xs);
      let n = ea(vn.h, xs.h, e), s = ea(vn.s, xs.s, e), r = ea(vn.l, xs.l, e);
      return this.setHSL(n, s, r), this;
    }
    setFromVector3(t) {
      return this.r = t.x, this.g = t.y, this.b = t.z, this;
    }
    applyMatrix3(t) {
      let e = this.r, n = this.g, s = this.b, r = t.elements;
      return this.r = r[0] * e + r[3] * n + r[6] * s, this.g = r[1] * e + r[4] * n + r[7] * s, 
      this.b = r[2] * e + r[5] * n + r[8] * s, this;
    }
    equals(t) {
      return t.r === this.r && t.g === this.g && t.b === this.b;
    }
    fromArray(t, e = 0) {
      return this.r = t[e], this.g = t[e + 1], this.b = t[e + 2], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.r, t[e + 1] = this.g, t[e + 2] = this.b, t;
    }
    fromBufferAttribute(t, e) {
      return this.r = t.getX(e), this.g = t.getY(e), this.b = t.getZ(e), this;
    }
    toJSON() {
      return this.getHex();
    }
    * [Symbol.iterator]() {
      yield this.r, yield this.g, yield this.b;
    }
  }, me = new kt;
  kt.NAMES = Ll;
  var wc = 0, Tn = class extends cn {
    constructor() {
      super(), this.isMaterial = !0, Object.defineProperty(this, 'id', {
        value: wc++
      }), this.uuid = as(), this.name = '', this.type = 'Material', this.blending = 1, 
      this.side = 0, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, 
      this.alphaHash = !1, this.blendSrc = 204, this.blendDst = 205, this.blendEquation = 100, 
      this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, 
      this.blendColor = new kt(0, 0, 0), this.blendAlpha = 0, this.depthFunc = 3, this.depthTest = !0, 
      this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = 519, this.stencilRef = 0, 
      this.stencilFuncMask = 255, this.stencilFail = Bn, this.stencilZFail = Bn, this.stencilZPass = Bn, 
      this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, 
      this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, 
      this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, 
      this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, 
      this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, 
      this.version = 0, this._alphaTest = 0;
    }
    get alphaTest() {
      return this._alphaTest;
    }
    set alphaTest(t) {
      this._alphaTest > 0 != t > 0 && this.version++, this._alphaTest = t;
    }
    onBeforeRender() {}
    onBeforeCompile() {}
    customProgramCacheKey() {
      return this.onBeforeCompile.toString();
    }
    setValues(t) {
      if (void 0 !== t) {
        for (let e in t) {
          let n = t[e];
          if (void 0 === n) {
            console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);
            continue;
          }
          let s = this[e];
          void 0 !== s ? s && s.isColor ? s.set(n) : s && s.isVector3 && n && n.isVector3 ? s.copy(n) : this[e] = n : console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);
        }
      }
    }
    toJSON(t) {
      let e = void 0 === t || 'string' == typeof t;
      e && (t = {
        textures: {},
        images: {}
      });
      let n = {
        metadata: {
          version: 4.7,
          type: 'Material',
          generator: 'Material.toJSON'
        }
      };
      n.uuid = this.uuid, n.type = this.type, '' !== this.name && (n.name = this.name), 
      this.color && this.color.isColor && (n.color = this.color.getHex()), void 0 !== this.roughness && (n.roughness = this.roughness), 
      void 0 !== this.metalness && (n.metalness = this.metalness), void 0 !== this.sheen && (n.sheen = this.sheen), 
      this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), 
      void 0 !== this.sheenRoughness && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), 
      void 0 !== this.emissiveIntensity && 1 !== this.emissiveIntensity && (n.emissiveIntensity = this.emissiveIntensity), 
      this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), 
      void 0 !== this.specularIntensity && (n.specularIntensity = this.specularIntensity), 
      this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), 
      void 0 !== this.shininess && (n.shininess = this.shininess), void 0 !== this.clearcoat && (n.clearcoat = this.clearcoat), 
      void 0 !== this.clearcoatRoughness && (n.clearcoatRoughness = this.clearcoatRoughness), 
      this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(t).uuid), 
      this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid), 
      this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid, 
      n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(t).uuid), 
      this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(t).uuid), 
      void 0 !== this.dispersion && (n.dispersion = this.dispersion), void 0 !== this.iridescence && (n.iridescence = this.iridescence), 
      void 0 !== this.iridescenceIOR && (n.iridescenceIOR = this.iridescenceIOR), void 0 !== this.iridescenceThicknessRange && (n.iridescenceThicknessRange = this.iridescenceThicknessRange), 
      this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(t).uuid), 
      this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid), 
      void 0 !== this.anisotropy && (n.anisotropy = this.anisotropy), void 0 !== this.anisotropyRotation && (n.anisotropyRotation = this.anisotropyRotation), 
      this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(t).uuid), 
      this.map && this.map.isTexture && (n.map = this.map.toJSON(t).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(t).uuid), 
      this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(t).uuid), 
      this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(t).uuid, 
      n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(t).uuid, 
      n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(t).uuid, 
      n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(t).uuid, 
      n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), 
      this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(t).uuid, 
      n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), 
      this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(t).uuid), 
      this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(t).uuid), 
      this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(t).uuid), 
      this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(t).uuid), 
      this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid), 
      this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(t).uuid), 
      this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(t).uuid, 
      void 0 !== this.combine && (n.combine = this.combine)), void 0 !== this.envMapRotation && (n.envMapRotation = this.envMapRotation.toArray()), 
      void 0 !== this.envMapIntensity && (n.envMapIntensity = this.envMapIntensity), void 0 !== this.reflectivity && (n.reflectivity = this.reflectivity), 
      void 0 !== this.refractionRatio && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(t).uuid), 
      void 0 !== this.transmission && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(t).uuid), 
      void 0 !== this.thickness && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(t).uuid), 
      void 0 !== this.attenuationDistance && this.attenuationDistance !== 1 / 0 && (n.attenuationDistance = this.attenuationDistance), 
      void 0 !== this.attenuationColor && (n.attenuationColor = this.attenuationColor.getHex()), 
      void 0 !== this.size && (n.size = this.size), null !== this.shadowSide && (n.shadowSide = this.shadowSide), 
      void 0 !== this.sizeAttenuation && (n.sizeAttenuation = this.sizeAttenuation), 1 !== this.blending && (n.blending = this.blending), 
      0 !== this.side && (n.side = this.side), !0 === this.vertexColors && (n.vertexColors = !0), 
      this.opacity < 1 && (n.opacity = this.opacity), !0 === this.transparent && (n.transparent = !0), 
      204 !== this.blendSrc && (n.blendSrc = this.blendSrc), 205 !== this.blendDst && (n.blendDst = this.blendDst), 
      100 !== this.blendEquation && (n.blendEquation = this.blendEquation), null !== this.blendSrcAlpha && (n.blendSrcAlpha = this.blendSrcAlpha), 
      null !== this.blendDstAlpha && (n.blendDstAlpha = this.blendDstAlpha), null !== this.blendEquationAlpha && (n.blendEquationAlpha = this.blendEquationAlpha), 
      this.blendColor && this.blendColor.isColor && (n.blendColor = this.blendColor.getHex()), 
      0 !== this.blendAlpha && (n.blendAlpha = this.blendAlpha), 3 !== this.depthFunc && (n.depthFunc = this.depthFunc), 
      !1 === this.depthTest && (n.depthTest = this.depthTest), !1 === this.depthWrite && (n.depthWrite = this.depthWrite), 
      !1 === this.colorWrite && (n.colorWrite = this.colorWrite), 255 !== this.stencilWriteMask && (n.stencilWriteMask = this.stencilWriteMask), 
      519 !== this.stencilFunc && (n.stencilFunc = this.stencilFunc), 0 !== this.stencilRef && (n.stencilRef = this.stencilRef), 
      255 !== this.stencilFuncMask && (n.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== Bn && (n.stencilFail = this.stencilFail), 
      this.stencilZFail !== Bn && (n.stencilZFail = this.stencilZFail), this.stencilZPass !== Bn && (n.stencilZPass = this.stencilZPass), 
      !0 === this.stencilWrite && (n.stencilWrite = this.stencilWrite), void 0 !== this.rotation && 0 !== this.rotation && (n.rotation = this.rotation), 
      !0 === this.polygonOffset && (n.polygonOffset = !0), 0 !== this.polygonOffsetFactor && (n.polygonOffsetFactor = this.polygonOffsetFactor), 
      0 !== this.polygonOffsetUnits && (n.polygonOffsetUnits = this.polygonOffsetUnits), 
      void 0 !== this.linewidth && 1 !== this.linewidth && (n.linewidth = this.linewidth), 
      void 0 !== this.dashSize && (n.dashSize = this.dashSize), void 0 !== this.gapSize && (n.gapSize = this.gapSize), 
      void 0 !== this.scale && (n.scale = this.scale), !0 === this.dithering && (n.dithering = !0), 
      this.alphaTest > 0 && (n.alphaTest = this.alphaTest), !0 === this.alphaHash && (n.alphaHash = !0), 
      !0 === this.alphaToCoverage && (n.alphaToCoverage = !0), !0 === this.premultipliedAlpha && (n.premultipliedAlpha = !0), 
      !0 === this.forceSinglePass && (n.forceSinglePass = !0), !0 === this.wireframe && (n.wireframe = !0), 
      this.wireframeLinewidth > 1 && (n.wireframeLinewidth = this.wireframeLinewidth), 
      'round' !== this.wireframeLinecap && (n.wireframeLinecap = this.wireframeLinecap), 
      'round' !== this.wireframeLinejoin && (n.wireframeLinejoin = this.wireframeLinejoin), 
      !0 === this.flatShading && (n.flatShading = !0), !1 === this.visible && (n.visible = !1), 
      !1 === this.toneMapped && (n.toneMapped = !1), !1 === this.fog && (n.fog = !1), 
      Object.keys(this.userData).length > 0 && (n.userData = this.userData);
      function s(r) {
        let a = [];
        for (let o in r) {
          let c = r[o];
          delete c.metadata, a.push(c);
        }
        return a;
      }
      if (e) {
        let r = s(t.textures), a = s(t.images);
        r.length > 0 && (n.textures = r), a.length > 0 && (n.images = a);
      }
      return n;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    copy(t) {
      this.name = t.name, this.blending = t.blending, this.side = t.side, this.vertexColors = t.vertexColors, 
      this.opacity = t.opacity, this.transparent = t.transparent, this.blendSrc = t.blendSrc, 
      this.blendDst = t.blendDst, this.blendEquation = t.blendEquation, this.blendSrcAlpha = t.blendSrcAlpha, 
      this.blendDstAlpha = t.blendDstAlpha, this.blendEquationAlpha = t.blendEquationAlpha, 
      this.blendColor.copy(t.blendColor), this.blendAlpha = t.blendAlpha, this.depthFunc = t.depthFunc, 
      this.depthTest = t.depthTest, this.depthWrite = t.depthWrite, this.stencilWriteMask = t.stencilWriteMask, 
      this.stencilFunc = t.stencilFunc, this.stencilRef = t.stencilRef, this.stencilFuncMask = t.stencilFuncMask, 
      this.stencilFail = t.stencilFail, this.stencilZFail = t.stencilZFail, this.stencilZPass = t.stencilZPass, 
      this.stencilWrite = t.stencilWrite;
      let e = t.clippingPlanes, n = null;
      if (null !== e) {
        let s = e.length;
        n = new Array(s);
        for (let r = 0; r !== s; ++r) {
          n[r] = e[r].clone();
        }
      }
      return this.clippingPlanes = n, this.clipIntersection = t.clipIntersection, this.clipShadows = t.clipShadows, 
      this.shadowSide = t.shadowSide, this.colorWrite = t.colorWrite, this.precision = t.precision, 
      this.polygonOffset = t.polygonOffset, this.polygonOffsetFactor = t.polygonOffsetFactor, 
      this.polygonOffsetUnits = t.polygonOffsetUnits, this.dithering = t.dithering, this.alphaTest = t.alphaTest, 
      this.alphaHash = t.alphaHash, this.alphaToCoverage = t.alphaToCoverage, this.premultipliedAlpha = t.premultipliedAlpha, 
      this.forceSinglePass = t.forceSinglePass, this.visible = t.visible, this.toneMapped = t.toneMapped, 
      this.userData = JSON.parse(JSON.stringify(t.userData)), this;
    }
    dispose() {
      this.dispatchEvent({
        type: 'dispose'
      });
    }
    set needsUpdate(t) {
      !0 === t && this.version++;
    }
  }, zi = class extends Tn {
    constructor(t) {
      super(), this.isMeshBasicMaterial = !0, this.type = 'MeshBasicMaterial', this.color = new kt(16777215), 
      this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, 
      this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, 
      this.envMapRotation = new Ge, this.combine = 0, this.reflectivity = 1, this.refractionRatio = .98, 
      this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = 'round', 
      this.wireframeLinejoin = 'round', this.fog = !0, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.lightMap = t.lightMap, 
      this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, 
      this.specularMap = t.specularMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, 
      this.envMapRotation.copy(t.envMapRotation), this.combine = t.combine, this.reflectivity = t.reflectivity, 
      this.refractionRatio = t.refractionRatio, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, 
      this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, 
      this.fog = t.fog, this;
    }
  };
  var le = new F, vs = new Gt, Cc = 0, Ie = class {
    constructor(t, e, n = !1) {
      if (Array.isArray(t)) {
        throw new TypeError('THREE.BufferAttribute: array should be a Typed Array.');
      }
      this.isBufferAttribute = !0, Object.defineProperty(this, 'id', {
        value: Cc++
      }), this.name = '', this.array = t, this.itemSize = e, this.count = void 0 !== t ? t.length / e : 0, 
      this.normalized = n, this.usage = 35044, this.updateRanges = [], this.gpuType = Ke, 
      this.version = 0;
    }
    onUploadCallback() {}
    set needsUpdate(t) {
      !0 === t && this.version++;
    }
    setUsage(t) {
      return this.usage = t, this;
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({
        start: t,
        count: e
      });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t) {
      return this.name = t.name, this.array = new t.array.constructor(t.array), this.itemSize = t.itemSize, 
      this.count = t.count, this.normalized = t.normalized, this.usage = t.usage, this.gpuType = t.gpuType, 
      this;
    }
    copyAt(t, e, n) {
      t *= this.itemSize, n *= e.itemSize;
      for (let s = 0, r = this.itemSize; s < r; s++) {
        this.array[t + s] = e.array[n + s];
      }
      return this;
    }
    copyArray(t) {
      return this.array.set(t), this;
    }
    applyMatrix3(t) {
      if (2 === this.itemSize) {
        for (let e = 0, n = this.count; e < n; e++) {
          vs.fromBufferAttribute(this, e), vs.applyMatrix3(t), this.setXY(e, vs.x, vs.y);
        }
      } else if (3 === this.itemSize) {
        for (let e = 0, n = this.count; e < n; e++) {
          le.fromBufferAttribute(this, e), le.applyMatrix3(t), this.setXYZ(e, le.x, le.y, le.z);
        }
      }
      return this;
    }
    applyMatrix4(t) {
      for (let e = 0, n = this.count; e < n; e++) {
        le.fromBufferAttribute(this, e), le.applyMatrix4(t), this.setXYZ(e, le.x, le.y, le.z);
      }
      return this;
    }
    applyNormalMatrix(t) {
      for (let e = 0, n = this.count; e < n; e++) {
        le.fromBufferAttribute(this, e), le.applyNormalMatrix(t), this.setXYZ(e, le.x, le.y, le.z);
      }
      return this;
    }
    transformDirection(t) {
      for (let e = 0, n = this.count; e < n; e++) {
        le.fromBufferAttribute(this, e), le.transformDirection(t), this.setXYZ(e, le.x, le.y, le.z);
      }
      return this;
    }
    set(t, e = 0) {
      return this.array.set(t, e), this;
    }
    getComponent(t, e) {
      let n = this.array[t * this.itemSize + e];
      return this.normalized && (n = Ci(n, this.array)), n;
    }
    setComponent(t, e, n) {
      return this.normalized && (n = be(n, this.array)), this.array[t * this.itemSize + e] = n, 
      this;
    }
    getX(t) {
      let e = this.array[t * this.itemSize];
      return this.normalized && (e = Ci(e, this.array)), e;
    }
    setX(t, e) {
      return this.normalized && (e = be(e, this.array)), this.array[t * this.itemSize] = e, 
      this;
    }
    getY(t) {
      let e = this.array[t * this.itemSize + 1];
      return this.normalized && (e = Ci(e, this.array)), e;
    }
    setY(t, e) {
      return this.normalized && (e = be(e, this.array)), this.array[t * this.itemSize + 1] = e, 
      this;
    }
    getZ(t) {
      let e = this.array[t * this.itemSize + 2];
      return this.normalized && (e = Ci(e, this.array)), e;
    }
    setZ(t, e) {
      return this.normalized && (e = be(e, this.array)), this.array[t * this.itemSize + 2] = e, 
      this;
    }
    getW(t) {
      let e = this.array[t * this.itemSize + 3];
      return this.normalized && (e = Ci(e, this.array)), e;
    }
    setW(t, e) {
      return this.normalized && (e = be(e, this.array)), this.array[t * this.itemSize + 3] = e, 
      this;
    }
    setXY(t, e, n) {
      return t *= this.itemSize, this.normalized && (e = be(e, this.array), n = be(n, this.array)), 
      this.array[t + 0] = e, this.array[t + 1] = n, this;
    }
    setXYZ(t, e, n, s) {
      return t *= this.itemSize, this.normalized && (e = be(e, this.array), n = be(n, this.array), 
      s = be(s, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this.array[t + 2] = s, 
      this;
    }
    setXYZW(t, e, n, s, r) {
      return t *= this.itemSize, this.normalized && (e = be(e, this.array), n = be(n, this.array), 
      s = be(s, this.array), r = be(r, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, 
      this.array[t + 2] = s, this.array[t + 3] = r, this;
    }
    onUpload(t) {
      return this.onUploadCallback = t, this;
    }
    clone() {
      return new this.constructor(this.array, this.itemSize).copy(this);
    }
    toJSON() {
      let t = {
        itemSize: this.itemSize,
        type: this.array.constructor.name,
        array: Array.from(this.array),
        normalized: this.normalized
      };
      return '' !== this.name && (t.name = this.name), 35044 !== this.usage && (t.usage = this.usage), 
      t;
    }
  };
  var ki = class extends Ie {
    constructor(t, e, n) {
      super(new Uint16Array(t), e, n);
    }
  };
  var Vi = class extends Ie {
    constructor(t, e, n) {
      super(new Uint32Array(t), e, n);
    }
  };
  var Pe = class extends Ie {
    constructor(t, e, n) {
      super(new Float32Array(t), e, n);
    }
  }, Rc = 0, Ne = new oe, ya = new ye, ai = new F, Re = new En, Li = new En, de = new F, un = class i extends cn {
    constructor() {
      super(), this.isBufferGeometry = !0, Object.defineProperty(this, 'id', {
        value: Rc++
      }), this.uuid = as(), this.name = '', this.type = 'BufferGeometry', this.index = null, 
      this.indirect = null, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, 
      this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = {
        start: 0,
        count: 1 / 0
      }, this.userData = {};
    }
    getIndex() {
      return this.index;
    }
    setIndex(t) {
      return Array.isArray(t) ? this.index = new ($a(t) ? Vi : ki)(t, 1) : this.index = t, 
      this;
    }
    setIndirect(t) {
      return this.indirect = t, this;
    }
    getIndirect() {
      return this.indirect;
    }
    getAttribute(t) {
      return this.attributes[t];
    }
    setAttribute(t, e) {
      return this.attributes[t] = e, this;
    }
    deleteAttribute(t) {
      return delete this.attributes[t], this;
    }
    hasAttribute(t) {
      return void 0 !== this.attributes[t];
    }
    addGroup(t, e, n = 0) {
      this.groups.push({
        start: t,
        count: e,
        materialIndex: n
      });
    }
    clearGroups() {
      this.groups = [];
    }
    setDrawRange(t, e) {
      this.drawRange.start = t, this.drawRange.count = e;
    }
    applyMatrix4(t) {
      let e = this.attributes.position;
      void 0 !== e && (e.applyMatrix4(t), e.needsUpdate = !0);
      let n = this.attributes.normal;
      if (void 0 !== n) {
        let r = (new Lt).getNormalMatrix(t);
        n.applyNormalMatrix(r), n.needsUpdate = !0;
      }
      let s = this.attributes.tangent;
      return void 0 !== s && (s.transformDirection(t), s.needsUpdate = !0), null !== this.boundingBox && this.computeBoundingBox(), 
      null !== this.boundingSphere && this.computeBoundingSphere(), this;
    }
    applyQuaternion(t) {
      return Ne.makeRotationFromQuaternion(t), this.applyMatrix4(Ne), this;
    }
    rotateX(t) {
      return Ne.makeRotationX(t), this.applyMatrix4(Ne), this;
    }
    rotateY(t) {
      return Ne.makeRotationY(t), this.applyMatrix4(Ne), this;
    }
    rotateZ(t) {
      return Ne.makeRotationZ(t), this.applyMatrix4(Ne), this;
    }
    translate(t, e, n) {
      return Ne.makeTranslation(t, e, n), this.applyMatrix4(Ne), this;
    }
    scale(t, e, n) {
      return Ne.makeScale(t, e, n), this.applyMatrix4(Ne), this;
    }
    lookAt(t) {
      return ya.lookAt(t), ya.updateMatrix(), this.applyMatrix4(ya.matrix), this;
    }
    center() {
      return this.computeBoundingBox(), this.boundingBox.getCenter(ai).negate(), this.translate(ai.x, ai.y, ai.z), 
      this;
    }
    setFromPoints(t) {
      let e = this.getAttribute('position');
      if (void 0 === e) {
        let n = [];
        for (let s = 0, r = t.length; s < r; s++) {
          let a = t[s];
          n.push(a.x, a.y, a.z || 0);
        }
        this.setAttribute('position', new Pe(n, 3));
      } else {
        let n = Math.min(t.length, e.count);
        for (let s = 0; s < n; s++) {
          let r = t[s];
          e.setXYZ(s, r.x, r.y, r.z || 0);
        }
        t.length > e.count && console.warn('THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.'), 
        e.needsUpdate = !0;
      }
      return this;
    }
    computeBoundingBox() {
      null === this.boundingBox && (this.boundingBox = new En);
      let t = this.attributes.position, e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.', this), 
        this.boundingBox.set(new F(-1 / 0, -1 / 0, -1 / 0), new F(1 / 0, 1 / 0, 1 / 0));
      } else {
        if (void 0 !== t) {
          if (this.boundingBox.setFromBufferAttribute(t), e) {
            for (let n = 0, s = e.length; n < s; n++) {
              let r = e[n];
              Re.setFromBufferAttribute(r), this.morphTargetsRelative ? (de.addVectors(this.boundingBox.min, Re.min), 
              this.boundingBox.expandByPoint(de), de.addVectors(this.boundingBox.max, Re.max), 
              this.boundingBox.expandByPoint(de)) : (this.boundingBox.expandByPoint(Re.min), this.boundingBox.expandByPoint(Re.max));
            }
          }
        } else {
          this.boundingBox.makeEmpty();
        }
        (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
      }
    }
    computeBoundingSphere() {
      null === this.boundingSphere && (this.boundingSphere = new fi);
      let t = this.attributes.position, e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.', this), 
        this.boundingSphere.set(new F, 1 / 0);
      } else if (t) {
        let n = this.boundingSphere.center;
        if (Re.setFromBufferAttribute(t), e) {
          for (let r = 0, a = e.length; r < a; r++) {
            let o = e[r];
            Li.setFromBufferAttribute(o), this.morphTargetsRelative ? (de.addVectors(Re.min, Li.min), 
            Re.expandByPoint(de), de.addVectors(Re.max, Li.max), Re.expandByPoint(de)) : (Re.expandByPoint(Li.min), 
            Re.expandByPoint(Li.max));
          }
        }
        Re.getCenter(n);
        let s = 0;
        for (let r = 0, a = t.count; r < a; r++) {
          de.fromBufferAttribute(t, r), s = Math.max(s, n.distanceToSquared(de));
        }
        if (e) {
          for (let r = 0, a = e.length; r < a; r++) {
            let o = e[r], c = this.morphTargetsRelative;
            for (let l = 0, h = o.count; l < h; l++) {
              de.fromBufferAttribute(o, l), c && (ai.fromBufferAttribute(t, l), de.add(ai)), s = Math.max(s, n.distanceToSquared(de));
            }
          }
        }
        this.boundingSphere.radius = Math.sqrt(s), isNaN(this.boundingSphere.radius) && console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
      }
    }
    computeTangents() {
      let t = this.index, e = this.attributes;
      if (null === t || void 0 === e.position || void 0 === e.normal || void 0 === e.uv) {
        console.error('THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)');
        return;
      }
      let n = e.position, s = e.normal, r = e.uv;
      !1 === this.hasAttribute('tangent') && this.setAttribute('tangent', new Ie(new Float32Array(4 * n.count), 4));
      let a = this.getAttribute('tangent'), o = [], c = [];
      for (let N = 0; N < n.count; N++) {
        o[N] = new F, c[N] = new F;
      }
      let l = new F, h = new F, d = new F, f = new Gt, p = new Gt, _ = new Gt, v = new F, m = new F;
      function u(N, M, y) {
        l.fromBufferAttribute(n, N), h.fromBufferAttribute(n, M), d.fromBufferAttribute(n, y), 
        f.fromBufferAttribute(r, N), p.fromBufferAttribute(r, M), _.fromBufferAttribute(r, y), 
        h.sub(l), d.sub(l), p.sub(f), _.sub(f);
        let I = 1 / (p.x * _.y - _.x * p.y);
        isFinite(I) && (v.copy(h).multiplyScalar(_.y).addScaledVector(d, -p.y).multiplyScalar(I), 
        m.copy(d).multiplyScalar(p.x).addScaledVector(h, -_.x).multiplyScalar(I), o[N].add(v), 
        o[M].add(v), o[y].add(v), c[N].add(m), c[M].add(m), c[y].add(m));
      }
      let A = this.groups;
      0 === A.length && (A = [ {
        start: 0,
        count: t.count
      } ]);
      for (let N = 0, M = A.length; N < M; ++N) {
        let y = A[N], I = y.start, z = y.count;
        for (let H = I, X = I + z; H < X; H += 3) {
          u(t.getX(H + 0), t.getX(H + 1), t.getX(H + 2));
        }
      }
      let T = new F, b = new F, R = new F, w = new F;
      function P(N) {
        R.fromBufferAttribute(s, N), w.copy(R);
        let M = o[N];
        T.copy(M), T.sub(R.multiplyScalar(R.dot(M))).normalize(), b.crossVectors(w, M);
        let I = b.dot(c[N]) < 0 ? -1 : 1;
        a.setXYZW(N, T.x, T.y, T.z, I);
      }
      for (let N = 0, M = A.length; N < M; ++N) {
        let y = A[N], I = y.start, z = y.count;
        for (let H = I, X = I + z; H < X; H += 3) {
          P(t.getX(H + 0)), P(t.getX(H + 1)), P(t.getX(H + 2));
        }
      }
    }
    computeVertexNormals() {
      let t = this.index, e = this.getAttribute('position');
      if (void 0 !== e) {
        let n = this.getAttribute('normal');
        if (void 0 === n) {
          n = new Ie(new Float32Array(3 * e.count), 3), this.setAttribute('normal', n);
        } else {
          for (let f = 0, p = n.count; f < p; f++) {
            n.setXYZ(f, 0, 0, 0);
          }
        }
        let s = new F, r = new F, a = new F, o = new F, c = new F, l = new F, h = new F, d = new F;
        if (t) {
          for (let f = 0, p = t.count; f < p; f += 3) {
            let _ = t.getX(f + 0), v = t.getX(f + 1), m = t.getX(f + 2);
            s.fromBufferAttribute(e, _), r.fromBufferAttribute(e, v), a.fromBufferAttribute(e, m), 
            h.subVectors(a, r), d.subVectors(s, r), h.cross(d), o.fromBufferAttribute(n, _), 
            c.fromBufferAttribute(n, v), l.fromBufferAttribute(n, m), o.add(h), c.add(h), l.add(h), 
            n.setXYZ(_, o.x, o.y, o.z), n.setXYZ(v, c.x, c.y, c.z), n.setXYZ(m, l.x, l.y, l.z);
          }
        } else {
          for (let f = 0, p = e.count; f < p; f += 3) {
            s.fromBufferAttribute(e, f + 0), r.fromBufferAttribute(e, f + 1), a.fromBufferAttribute(e, f + 2), 
            h.subVectors(a, r), d.subVectors(s, r), h.cross(d), n.setXYZ(f + 0, h.x, h.y, h.z), 
            n.setXYZ(f + 1, h.x, h.y, h.z), n.setXYZ(f + 2, h.x, h.y, h.z);
          }
        }
        this.normalizeNormals(), n.needsUpdate = !0;
      }
    }
    normalizeNormals() {
      let t = this.attributes.normal;
      for (let e = 0, n = t.count; e < n; e++) {
        de.fromBufferAttribute(t, e), de.normalize(), t.setXYZ(e, de.x, de.y, de.z);
      }
    }
    toNonIndexed() {
      function t(o, c) {
        let l = o.array, h = o.itemSize, d = o.normalized, f = new l.constructor(c.length * h), p = 0, _ = 0;
        for (let v = 0, m = c.length; v < m; v++) {
          p = o.isInterleavedBufferAttribute ? c[v] * o.data.stride + o.offset : c[v] * h;
          for (let u = 0; u < h; u++) {
            f[_++] = l[p++];
          }
        }
        return new Ie(f, h, d);
      }
      if (null === this.index) {
        return console.warn('THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.'), 
        this;
      }
      let e = new i, n = this.index.array, s = this.attributes;
      for (let o in s) {
        let c = s[o], l = t(c, n);
        e.setAttribute(o, l);
      }
      let r = this.morphAttributes;
      for (let o in r) {
        let c = [], l = r[o];
        for (let h = 0, d = l.length; h < d; h++) {
          let f = l[h], p = t(f, n);
          c.push(p);
        }
        e.morphAttributes[o] = c;
      }
      e.morphTargetsRelative = this.morphTargetsRelative;
      let a = this.groups;
      for (let o = 0, c = a.length; o < c; o++) {
        let l = a[o];
        e.addGroup(l.start, l.count, l.materialIndex);
      }
      return e;
    }
    toJSON() {
      let t = {
        metadata: {
          version: 4.7,
          type: 'BufferGeometry',
          generator: 'BufferGeometry.toJSON'
        }
      };
      if (t.uuid = this.uuid, t.type = this.type, '' !== this.name && (t.name = this.name), 
      Object.keys(this.userData).length > 0 && (t.userData = this.userData), void 0 !== this.parameters) {
        let c = this.parameters;
        for (let l in c) {
          void 0 !== c[l] && (t[l] = c[l]);
        }
        return t;
      }
      t.data = {
        attributes: {}
      };
      let e = this.index;
      null !== e && (t.data.index = {
        type: e.array.constructor.name,
        array: Array.prototype.slice.call(e.array)
      });
      let n = this.attributes;
      for (let c in n) {
        let l = n[c];
        t.data.attributes[c] = l.toJSON(t.data);
      }
      let s = {}, r = !1;
      for (let c in this.morphAttributes) {
        let l = this.morphAttributes[c], h = [];
        for (let d = 0, f = l.length; d < f; d++) {
          let p = l[d];
          h.push(p.toJSON(t.data));
        }
        h.length > 0 && (s[c] = h, r = !0);
      }
      r && (t.data.morphAttributes = s, t.data.morphTargetsRelative = this.morphTargetsRelative);
      let a = this.groups;
      a.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(a)));
      let o = this.boundingSphere;
      return null !== o && (t.data.boundingSphere = o.toJSON()), t;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    copy(t) {
      this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], 
      this.boundingBox = null, this.boundingSphere = null;
      let e = {};
      this.name = t.name;
      let n = t.index;
      null !== n && this.setIndex(n.clone());
      let s = t.attributes;
      for (let l in s) {
        let h = s[l];
        this.setAttribute(l, h.clone(e));
      }
      let r = t.morphAttributes;
      for (let l in r) {
        let h = [], d = r[l];
        for (let f = 0, p = d.length; f < p; f++) {
          h.push(d[f].clone(e));
        }
        this.morphAttributes[l] = h;
      }
      this.morphTargetsRelative = t.morphTargetsRelative;
      let a = t.groups;
      for (let l = 0, h = a.length; l < h; l++) {
        let d = a[l];
        this.addGroup(d.start, d.count, d.materialIndex);
      }
      let o = t.boundingBox;
      null !== o && (this.boundingBox = o.clone());
      let c = t.boundingSphere;
      return null !== c && (this.boundingSphere = c.clone()), this.drawRange.start = t.drawRange.start, 
      this.drawRange.count = t.drawRange.count, this.userData = t.userData, this;
    }
    dispose() {
      this.dispatchEvent({
        type: 'dispose'
      });
    }
  }, Fo = new oe, Fn = new class {
    constructor(t = new F, e = new F(0, 0, -1)) {
      this.origin = t, this.direction = e;
    }
    set(t, e) {
      return this.origin.copy(t), this.direction.copy(e), this;
    }
    copy(t) {
      return this.origin.copy(t.origin), this.direction.copy(t.direction), this;
    }
    at(t, e) {
      return e.copy(this.origin).addScaledVector(this.direction, t);
    }
    lookAt(t) {
      return this.direction.copy(t).sub(this.origin).normalize(), this;
    }
    recast(t) {
      return this.origin.copy(this.at(t, en)), this;
    }
    closestPointToPoint(t, e) {
      e.subVectors(t, this.origin);
      let n = e.dot(this.direction);
      return n < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, n);
    }
    distanceToPoint(t) {
      return Math.sqrt(this.distanceSqToPoint(t));
    }
    distanceSqToPoint(t) {
      let e = en.subVectors(t, this.origin).dot(this.direction);
      return e < 0 ? this.origin.distanceToSquared(t) : (en.copy(this.origin).addScaledVector(this.direction, e), 
      en.distanceToSquared(t));
    }
    distanceSqToSegment(t, e, n, s) {
      la.copy(t).add(e).multiplyScalar(.5), ps.copy(e).sub(t).normalize(), _n.copy(this.origin).sub(la);
      let d, f, p, _, r = .5 * t.distanceTo(e), a = -this.direction.dot(ps), o = _n.dot(this.direction), c = -_n.dot(ps), l = _n.lengthSq(), h = Math.abs(1 - a * a);
      if (h > 0) {
        if (d = a * c - o, f = a * o - c, _ = r * h, d >= 0) {
          if (f >= -_) {
            if (f <= _) {
              let v = 1 / h;
              d *= v, f *= v, p = d * (d + a * f + 2 * o) + f * (a * d + f + 2 * c) + l;
            } else {
              f = r, d = Math.max(0, -(a * f + o)), p = -d * d + f * (f + 2 * c) + l;
            }
          } else {
            f = -r, d = Math.max(0, -(a * f + o)), p = -d * d + f * (f + 2 * c) + l;
          }
        } else {
          f <= -_ ? (d = Math.max(0, -(-a * r + o)), f = d > 0 ? -r : Math.min(Math.max(-r, -c), r), 
          p = -d * d + f * (f + 2 * c) + l) : f <= _ ? (d = 0, f = Math.min(Math.max(-r, -c), r), 
          p = f * (f + 2 * c) + l) : (d = Math.max(0, -(a * r + o)), f = d > 0 ? r : Math.min(Math.max(-r, -c), r), 
          p = -d * d + f * (f + 2 * c) + l);
        }
      } else {
        f = a > 0 ? -r : r, d = Math.max(0, -(a * f + o)), p = -d * d + f * (f + 2 * c) + l;
      }
      return n && n.copy(this.origin).addScaledVector(this.direction, d), s && s.copy(la).addScaledVector(ps, f), 
      p;
    }
    intersectSphere(t, e) {
      en.subVectors(t.center, this.origin);
      let n = en.dot(this.direction), s = en.dot(en) - n * n, r = t.radius * t.radius;
      if (s > r) {
        return null;
      }
      let a = Math.sqrt(r - s), o = n - a, c = n + a;
      return c < 0 ? null : o < 0 ? this.at(c, e) : this.at(o, e);
    }
    intersectsSphere(t) {
      return !(t.radius < 0) && this.distanceSqToPoint(t.center) <= t.radius * t.radius;
    }
    distanceToPlane(t) {
      let e = t.normal.dot(this.direction);
      if (0 === e) {
        return 0 === t.distanceToPoint(this.origin) ? 0 : null;
      }
      let n = -(this.origin.dot(t.normal) + t.constant) / e;
      return n >= 0 ? n : null;
    }
    intersectPlane(t, e) {
      let n = this.distanceToPlane(t);
      return null === n ? null : this.at(n, e);
    }
    intersectsPlane(t) {
      let e = t.distanceToPoint(this.origin);
      return 0 === e || t.normal.dot(this.direction) * e < 0;
    }
    intersectBox(t, e) {
      let n, s, r, a, o, c, l = 1 / this.direction.x, h = 1 / this.direction.y, d = 1 / this.direction.z, f = this.origin;
      return l >= 0 ? (n = (t.min.x - f.x) * l, s = (t.max.x - f.x) * l) : (n = (t.max.x - f.x) * l, 
      s = (t.min.x - f.x) * l), h >= 0 ? (r = (t.min.y - f.y) * h, a = (t.max.y - f.y) * h) : (r = (t.max.y - f.y) * h, 
      a = (t.min.y - f.y) * h), n > a || r > s || ((r > n || isNaN(n)) && (n = r), (a < s || isNaN(s)) && (s = a), 
      d >= 0 ? (o = (t.min.z - f.z) * d, c = (t.max.z - f.z) * d) : (o = (t.max.z - f.z) * d, 
      c = (t.min.z - f.z) * d), n > c || o > s) || ((o > n || n !== n) && (n = o), (c < s || s !== s) && (s = c), 
      s < 0) ? null : this.at(n >= 0 ? n : s, e);
    }
    intersectsBox(t) {
      return null !== this.intersectBox(t, en);
    }
    intersectTriangle(t, e, n, s, r) {
      ca.subVectors(e, t), ms.subVectors(n, t), ha.crossVectors(ca, ms);
      let o, a = this.direction.dot(ha);
      if (a > 0) {
        if (s) {
          return null;
        }
        o = 1;
      } else {
        if (!(a < 0)) {
          return null;
        }
        o = -1, a = -a;
      }
      _n.subVectors(this.origin, t);
      let c = o * this.direction.dot(ms.crossVectors(_n, ms));
      if (c < 0) {
        return null;
      }
      let l = o * this.direction.dot(ca.cross(_n));
      if (l < 0 || c + l > a) {
        return null;
      }
      let h = -o * _n.dot(ha);
      return h < 0 ? null : this.at(h / a, r);
    }
    applyMatrix4(t) {
      return this.origin.applyMatrix4(t), this.direction.transformDirection(t), this;
    }
    equals(t) {
      return t.origin.equals(this.origin) && t.direction.equals(this.direction);
    }
    clone() {
      return (new this.constructor).copy(this);
    }
  }, ys = new fi, Oo = new F, Ms = new F, Ss = new F, bs = new F, Ma = new F, Es = new F, Bo = new F, Ts = new F, Te = class extends ye {
    constructor(t = new un, e = new zi) {
      super(), this.isMesh = !0, this.type = 'Mesh', this.geometry = t, this.material = e, 
      this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, 
      this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), void 0 !== t.morphTargetInfluences && (this.morphTargetInfluences = t.morphTargetInfluences.slice()), 
      void 0 !== t.morphTargetDictionary && (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary)), 
      this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, 
      this;
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, n = Object.keys(e);
      if (n.length > 0) {
        let s = e[n[0]];
        if (void 0 !== s) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let r = 0, a = s.length; r < a; r++) {
            let o = s[r].name || String(r);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = r;
          }
        }
      }
    }
    getVertexPosition(t, e) {
      let n = this.geometry, s = n.attributes.position, r = n.morphAttributes.position, a = n.morphTargetsRelative;
      e.fromBufferAttribute(s, t);
      let o = this.morphTargetInfluences;
      if (r && o) {
        Es.set(0, 0, 0);
        for (let c = 0, l = r.length; c < l; c++) {
          let h = o[c], d = r[c];
          0 !== h && (Ma.fromBufferAttribute(d, t), a ? Es.addScaledVector(Ma, h) : Es.addScaledVector(Ma.sub(e), h));
        }
        e.add(Es);
      }
      return e;
    }
    raycast(t, e) {
      let n = this.geometry, s = this.material, r = this.matrixWorld;
      void 0 !== s && (null === n.boundingSphere && n.computeBoundingSphere(), ys.copy(n.boundingSphere), 
      ys.applyMatrix4(r), Fn.copy(t.ray).recast(t.near), (!1 !== ys.containsPoint(Fn.origin) || !(null === Fn.intersectSphere(ys, Oo) || Fn.origin.distanceToSquared(Oo) > (t.far - t.near) ** 2)) && (Fo.copy(r).invert(), 
      Fn.copy(t.ray).applyMatrix4(Fo), (null === n.boundingBox || !1 !== Fn.intersectsBox(n.boundingBox)) && this._computeIntersections(t, e, Fn)));
    }
    _computeIntersections(t, e, n) {
      let s, r = this.geometry, a = this.material, o = r.index, c = r.attributes.position, l = r.attributes.uv, h = r.attributes.uv1, d = r.attributes.normal, f = r.groups, p = r.drawRange;
      if (null !== o) {
        if (Array.isArray(a)) {
          for (let _ = 0, v = f.length; _ < v; _++) {
            let m = f[_], u = a[m.materialIndex], A = Math.max(m.start, p.start), T = Math.min(o.count, Math.min(m.start + m.count, p.start + p.count));
            for (let b = A, R = T; b < R; b += 3) {
              let w = o.getX(b), P = o.getX(b + 1), N = o.getX(b + 2);
              s = As(this, u, t, n, l, h, d, w, P, N), s && (s.faceIndex = Math.floor(b / 3), 
              s.face.materialIndex = m.materialIndex, e.push(s));
            }
          }
        } else {
          let _ = Math.max(0, p.start), v = Math.min(o.count, p.start + p.count);
          for (let m = _, u = v; m < u; m += 3) {
            let A = o.getX(m), T = o.getX(m + 1), b = o.getX(m + 2);
            s = As(this, a, t, n, l, h, d, A, T, b), s && (s.faceIndex = Math.floor(m / 3), 
            e.push(s));
          }
        }
      } else if (void 0 !== c) {
        if (Array.isArray(a)) {
          for (let _ = 0, v = f.length; _ < v; _++) {
            let m = f[_], u = a[m.materialIndex], A = Math.max(m.start, p.start), T = Math.min(c.count, Math.min(m.start + m.count, p.start + p.count));
            for (let b = A, R = T; b < R; b += 3) {
              let w = b, P = b + 1, N = b + 2;
              s = As(this, u, t, n, l, h, d, w, P, N), s && (s.faceIndex = Math.floor(b / 3), 
              s.face.materialIndex = m.materialIndex, e.push(s));
            }
          }
        } else {
          let _ = Math.max(0, p.start), v = Math.min(c.count, p.start + p.count);
          for (let m = _, u = v; m < u; m += 3) {
            let A = m, T = m + 1, b = m + 2;
            s = As(this, a, t, n, l, h, d, A, T, b), s && (s.faceIndex = Math.floor(m / 3), 
            e.push(s));
          }
        }
      }
    }
  };
  function Ic(i, t, e, n, s, r, a, o) {
    let c;
    if (c = 1 === t.side ? n.intersectTriangle(a, r, s, !0, o) : n.intersectTriangle(s, r, a, 0 === t.side, o), 
    null === c) {
      return null;
    }
    Ts.copy(o), Ts.applyMatrix4(i.matrixWorld);
    let l = e.ray.origin.distanceTo(Ts);
    return l < e.near || l > e.far ? null : {
      distance: l,
      point: Ts.clone(),
      object: i
    };
  }
  function As(i, t, e, n, s, r, a, o, c, l) {
    i.getVertexPosition(o, Ms), i.getVertexPosition(c, Ss), i.getVertexPosition(l, bs);
    let h = Ic(i, t, e, n, Ms, Ss, bs, Bo);
    if (h) {
      let d = new F;
      Mn.getBarycoord(Bo, Ms, Ss, bs, d), s && (h.uv = Mn.getInterpolatedAttribute(s, o, c, l, d, new Gt)), 
      r && (h.uv1 = Mn.getInterpolatedAttribute(r, o, c, l, d, new Gt)), a && (h.normal = Mn.getInterpolatedAttribute(a, o, c, l, d, new F), 
      h.normal.dot(n.direction) > 0 && h.normal.multiplyScalar(-1));
      let f = {
        a: o,
        b: c,
        c: l,
        normal: new F,
        materialIndex: 0
      };
      Mn.getNormal(Ms, Ss, bs, f.normal), h.face = f, h.barycoord = d;
    }
    return h;
  }
  var An = class i extends un {
    constructor(t = 1, e = 1, n = 1, s = 1, r = 1, a = 1) {
      super(), this.type = 'BoxGeometry', this.parameters = {
        width: t,
        height: e,
        depth: n,
        widthSegments: s,
        heightSegments: r,
        depthSegments: a
      };
      let o = this;
      s = Math.floor(s), r = Math.floor(r), a = Math.floor(a);
      let c = [], l = [], h = [], d = [], f = 0, p = 0;
      _('z', 'y', 'x', -1, -1, n, e, t, a, r, 0), _('z', 'y', 'x', 1, -1, n, e, -t, a, r, 1), 
      _('x', 'z', 'y', 1, 1, t, n, e, s, a, 2), _('x', 'z', 'y', 1, -1, t, n, -e, s, a, 3), 
      _('x', 'y', 'z', 1, -1, t, e, n, s, r, 4), _('x', 'y', 'z', -1, -1, t, e, -n, s, r, 5), 
      this.setIndex(c), this.setAttribute('position', new Pe(l, 3)), this.setAttribute('normal', new Pe(h, 3)), 
      this.setAttribute('uv', new Pe(d, 2));
      function _(v, m, u, A, T, b, R, w, P, N, M) {
        let y = b / P, I = R / N, z = b / 2, H = R / 2, X = w / 2, Z = P + 1, W = N + 1, et = 0, k = 0, rt = new F;
        for (let ct = 0; ct < W; ct++) {
          let St = ct * I - H;
          for (let Ft = 0; Ft < Z; Ft++) {
            let Jt = Ft * y - z;
            rt[v] = Jt * A, rt[m] = St * T, rt[u] = X, l.push(rt.x, rt.y, rt.z), rt[v] = 0, 
            rt[m] = 0, rt[u] = w > 0 ? 1 : -1, h.push(rt.x, rt.y, rt.z), d.push(Ft / P), d.push(1 - ct / N), 
            et += 1;
          }
        }
        for (let ct = 0; ct < N; ct++) {
          for (let St = 0; St < P; St++) {
            let Ft = f + St + Z * ct, Jt = f + St + Z * (ct + 1), jt = f + (St + 1) + Z * (ct + 1), Wt = f + (St + 1) + Z * ct;
            c.push(Ft, Jt, Wt), c.push(Jt, jt, Wt), k += 6;
          }
        }
        o.addGroup(p, k, M), p += k, f += et;
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new i(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
    }
  };
  function Xn(i) {
    let t = {};
    for (let e in i) {
      t[e] = {};
      for (let n in i[e]) {
        let s = i[e][n];
        s && (s.isColor || s.isMatrix3 || s.isMatrix4 || s.isVector2 || s.isVector3 || s.isVector4 || s.isTexture || s.isQuaternion) ? s.isRenderTargetTexture ? (console.warn('UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().'), 
        t[e][n] = null) : t[e][n] = s.clone() : Array.isArray(s) ? t[e][n] = s.slice() : t[e][n] = s;
      }
    }
    return t;
  }
  function xe(i) {
    let t = {};
    for (let e = 0; e < i.length; e++) {
      let n = Xn(i[e]);
      for (let s in n) {
        t[s] = n[s];
      }
    }
    return t;
  }
  function Pc(i) {
    let t = [];
    for (let e = 0; e < i.length; e++) {
      t.push(i[e].clone());
    }
    return t;
  }
  function Ka(i) {
    let t = i.getRenderTarget();
    return null === t ? i.outputColorSpace : !0 === t.isXRRenderTarget ? t.texture.colorSpace : Vt.workingColorSpace;
  }
  var Dl = {
    clone: Xn,
    merge: xe
  }, We = class extends Tn {
    constructor(t) {
      super(), this.isShaderMaterial = !0, this.type = 'ShaderMaterial', this.defines = {}, 
      this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = 'void main() {\n\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}', 
      this.fragmentShader = 'void main() {\n\tgl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );\n}', 
      this.linewidth = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.fog = !1, 
      this.lights = !1, this.clipping = !1, this.forceSinglePass = !0, this.extensions = {
        clipCullDistance: !1,
        multiDraw: !1
      }, this.defaultAttributeValues = {
        color: [ 1, 1, 1 ],
        uv: [ 0, 0 ],
        uv1: [ 0, 0 ]
      }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = !1, this.glslVersion = null, 
      void 0 !== t && this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.fragmentShader = t.fragmentShader, this.vertexShader = t.vertexShader, 
      this.uniforms = Xn(t.uniforms), this.uniformsGroups = Pc(t.uniformsGroups), this.defines = Object.assign({}, t.defines), 
      this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.fog = t.fog, 
      this.lights = t.lights, this.clipping = t.clipping, this.extensions = Object.assign({}, t.extensions), 
      this.glslVersion = t.glslVersion, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      e.glslVersion = this.glslVersion, e.uniforms = {};
      for (let s in this.uniforms) {
        let a = this.uniforms[s].value;
        a && a.isTexture ? e.uniforms[s] = {
          type: 't',
          value: a.toJSON(t).uuid
        } : a && a.isColor ? e.uniforms[s] = {
          type: 'c',
          value: a.getHex()
        } : a && a.isVector2 ? e.uniforms[s] = {
          type: 'v2',
          value: a.toArray()
        } : a && a.isVector3 ? e.uniforms[s] = {
          type: 'v3',
          value: a.toArray()
        } : a && a.isVector4 ? e.uniforms[s] = {
          type: 'v4',
          value: a.toArray()
        } : a && a.isMatrix3 ? e.uniforms[s] = {
          type: 'm3',
          value: a.toArray()
        } : a && a.isMatrix4 ? e.uniforms[s] = {
          type: 'm4',
          value: a.toArray()
        } : e.uniforms[s] = {
          value: a
        };
      }
      Object.keys(this.defines).length > 0 && (e.defines = this.defines), e.vertexShader = this.vertexShader, 
      e.fragmentShader = this.fragmentShader, e.lights = this.lights, e.clipping = this.clipping;
      let n = {};
      for (let s in this.extensions) {
        !0 === this.extensions[s] && (n[s] = !0);
      }
      return Object.keys(n).length > 0 && (e.extensions = n), e;
    }
  }, Hi = class extends ye {
    constructor() {
      super(), this.isCamera = !0, this.type = 'Camera', this.matrixWorldInverse = new oe, 
      this.projectionMatrix = new oe, this.projectionMatrixInverse = new oe, this.coordinateSystem = Ve, 
      this._reversedDepth = !1;
    }
    get reversedDepth() {
      return this._reversedDepth;
    }
    copy(t, e) {
      return super.copy(t, e), this.matrixWorldInverse.copy(t.matrixWorldInverse), this.projectionMatrix.copy(t.projectionMatrix), 
      this.projectionMatrixInverse.copy(t.projectionMatrixInverse), this.coordinateSystem = t.coordinateSystem, 
      this;
    }
    getWorldDirection(t) {
      return super.getWorldDirection(t).negate();
    }
    updateMatrixWorld(t) {
      super.updateMatrixWorld(t), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    updateWorldMatrix(t, e) {
      super.updateWorldMatrix(t, e), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    clone() {
      return (new this.constructor).copy(this);
    }
  }, yn = new F, zo = new Gt, ko = new Gt, _e = class extends Hi {
    constructor(t = 50, e = 1, n = .1, s = 2e3) {
      super(), this.isPerspectiveCamera = !0, this.type = 'PerspectiveCamera', this.fov = t, 
      this.zoom = 1, this.near = n, this.far = s, this.focus = 10, this.aspect = e, this.view = null, 
      this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
    }
    copy(t, e) {
      return super.copy(t, e), this.fov = t.fov, this.zoom = t.zoom, this.near = t.near, 
      this.far = t.far, this.focus = t.focus, this.aspect = t.aspect, this.view = null === t.view ? null : Object.assign({}, t.view), 
      this.filmGauge = t.filmGauge, this.filmOffset = t.filmOffset, this;
    }
    setFocalLength(t) {
      let e = .5 * this.getFilmHeight() / t;
      this.fov = 2 * Ns * Math.atan(e), this.updateProjectionMatrix();
    }
    getFocalLength() {
      let t = Math.tan(.5 * ta * this.fov);
      return .5 * this.getFilmHeight() / t;
    }
    getEffectiveFOV() {
      return 2 * Ns * Math.atan(Math.tan(.5 * ta * this.fov) / this.zoom);
    }
    getFilmWidth() {
      return this.filmGauge * Math.min(this.aspect, 1);
    }
    getFilmHeight() {
      return this.filmGauge / Math.max(this.aspect, 1);
    }
    getViewBounds(t, e, n) {
      yn.set(-1, -1, .5).applyMatrix4(this.projectionMatrixInverse), e.set(yn.x, yn.y).multiplyScalar(-t / yn.z), 
      yn.set(1, 1, .5).applyMatrix4(this.projectionMatrixInverse), n.set(yn.x, yn.y).multiplyScalar(-t / yn.z);
    }
    getViewSize(t, e) {
      return this.getViewBounds(t, zo, ko), e.subVectors(ko, zo);
    }
    setViewOffset(t, e, n, s, r, a) {
      this.aspect = t / e, null === this.view && (this.view = {
        enabled: !0,
        fullWidth: 1,
        fullHeight: 1,
        offsetX: 0,
        offsetY: 0,
        width: 1,
        height: 1
      }), this.view.enabled = !0, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = n, 
      this.view.offsetY = s, this.view.width = r, this.view.height = a, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      null !== this.view && (this.view.enabled = !1), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      let t = this.near, e = t * Math.tan(.5 * ta * this.fov) / this.zoom, n = 2 * e, s = this.aspect * n, r = -.5 * s, a = this.view;
      if (null !== this.view && this.view.enabled) {
        let c = a.fullWidth, l = a.fullHeight;
        r += a.offsetX * s / c, e -= a.offsetY * n / l, s *= a.width / c, n *= a.height / l;
      }
      let o = this.filmOffset;
      0 !== o && (r += t * o / this.getFilmWidth()), this.projectionMatrix.makePerspective(r, r + s, e, e - n, t, this.far, this.coordinateSystem, this.reversedDepth), 
      this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.fov = this.fov, e.object.zoom = this.zoom, e.object.near = this.near, 
      e.object.far = this.far, e.object.focus = this.focus, e.object.aspect = this.aspect, 
      null !== this.view && (e.object.view = Object.assign({}, this.view)), e.object.filmGauge = this.filmGauge, 
      e.object.filmOffset = this.filmOffset, e;
    }
  }, ks = class extends ye {
    constructor(t, e, n) {
      super(), this.type = 'CubeCamera', this.renderTarget = n, this.coordinateSystem = null, 
      this.activeMipmapLevel = 0;
      let s = new _e(-90, 1, t, e);
      s.layers = this.layers, this.add(s);
      let r = new _e(-90, 1, t, e);
      r.layers = this.layers, this.add(r);
      let a = new _e(-90, 1, t, e);
      a.layers = this.layers, this.add(a);
      let o = new _e(-90, 1, t, e);
      o.layers = this.layers, this.add(o);
      let c = new _e(-90, 1, t, e);
      c.layers = this.layers, this.add(c);
      let l = new _e(-90, 1, t, e);
      l.layers = this.layers, this.add(l);
    }
    updateCoordinateSystem() {
      let t = this.coordinateSystem, e = this.children.concat(), [n, s, r, a, o, c] = e;
      for (let l of e) {
        this.remove(l);
      }
      if (t === Ve) {
        n.up.set(0, 1, 0), n.lookAt(1, 0, 0), s.up.set(0, 1, 0), s.lookAt(-1, 0, 0), r.up.set(0, 0, -1), 
        r.lookAt(0, 1, 0), a.up.set(0, 0, 1), a.lookAt(0, -1, 0), o.up.set(0, 1, 0), o.lookAt(0, 0, 1), 
        c.up.set(0, 1, 0), c.lookAt(0, 0, -1);
      } else {
        if (2001 !== t) {
          throw new Error('THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: ' + t);
        }
        n.up.set(0, -1, 0), n.lookAt(-1, 0, 0), s.up.set(0, -1, 0), s.lookAt(1, 0, 0), r.up.set(0, 0, 1), 
        r.lookAt(0, 1, 0), a.up.set(0, 0, -1), a.lookAt(0, -1, 0), o.up.set(0, -1, 0), o.lookAt(0, 0, 1), 
        c.up.set(0, -1, 0), c.lookAt(0, 0, -1);
      }
      for (let l of e) {
        this.add(l), l.updateMatrixWorld();
      }
    }
    update(t, e) {
      null === this.parent && this.updateMatrixWorld();
      let {renderTarget: n, activeMipmapLevel: s} = this;
      this.coordinateSystem !== t.coordinateSystem && (this.coordinateSystem = t.coordinateSystem, 
      this.updateCoordinateSystem());
      let [r, a, o, c, l, h] = this.children, d = t.getRenderTarget(), f = t.getActiveCubeFace(), p = t.getActiveMipmapLevel(), _ = t.xr.enabled;
      t.xr.enabled = !1;
      let v = n.texture.generateMipmaps;
      n.texture.generateMipmaps = !1, t.setRenderTarget(n, 0, s), t.render(e, r), t.setRenderTarget(n, 1, s), 
      t.render(e, a), t.setRenderTarget(n, 2, s), t.render(e, o), t.setRenderTarget(n, 3, s), 
      t.render(e, c), t.setRenderTarget(n, 4, s), t.render(e, l), n.texture.generateMipmaps = v, 
      t.setRenderTarget(n, 5, s), t.render(e, h), t.setRenderTarget(d, f, p), t.xr.enabled = _, 
      n.texture.needsPMREMUpdate = !0;
    }
  }, Gi = class extends Ee {
    constructor(t = [], e = 301, n, s, r, a, o, c, l, h) {
      super(t, e, n, s, r, a, o, c, l, h), this.isCubeTexture = !0, this.flipY = !1;
    }
    get images() {
      return this.image;
    }
    set images(t) {
      this.image = t;
    }
  }, Vs = class extends Ze {
    constructor(t = 1, e = {}) {
      super(t, t, e), this.isWebGLCubeRenderTarget = !0;
      let n = {
        width: t,
        height: t,
        depth: 1
      }, s = [ n, n, n, n, n, n ];
      this.texture = new Gi(s), this._setTextureOptions(e), this.texture.isRenderTargetTexture = !0;
    }
    fromEquirectangularTexture(t, e) {
      this.texture.type = e.type, this.texture.colorSpace = e.colorSpace, this.texture.generateMipmaps = e.generateMipmaps, 
      this.texture.minFilter = e.minFilter, this.texture.magFilter = e.magFilter;
      let s = new An(5, 5, 5), r = new We({
        name: 'CubemapFromEquirect',
        uniforms: Xn({
          tEquirect: {
            value: null
          }
        }),
        vertexShader: '\n\n\t\t\t\tvarying vec3 vWorldDirection;\n\n\t\t\t\tvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\n\t\t\t\t\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n\n\t\t\t\t}\n\n\t\t\t\tvoid main() {\n\n\t\t\t\t\tvWorldDirection = transformDirection( position, modelMatrix );\n\n\t\t\t\t\t#include <begin_vertex>\n\t\t\t\t\t#include <project_vertex>\n\n\t\t\t\t}\n\t\t\t',
        fragmentShader: '\n\n\t\t\t\tuniform sampler2D tEquirect;\n\n\t\t\t\tvarying vec3 vWorldDirection;\n\n\t\t\t\t#include <common>\n\n\t\t\t\tvoid main() {\n\n\t\t\t\t\tvec3 direction = normalize( vWorldDirection );\n\n\t\t\t\t\tvec2 sampleUV = equirectUv( direction );\n\n\t\t\t\t\tgl_FragColor = texture2D( tEquirect, sampleUV );\n\n\t\t\t\t}\n\t\t\t',
        side: 1,
        blending: 0
      });
      r.uniforms.tEquirect.value = e;
      let a = new Te(s, r), o = e.minFilter;
      return e.minFilter === Rn && (e.minFilter = He), new ks(1, 10, this).update(t, a), 
      e.minFilter = o, a.geometry.dispose(), a.material.dispose(), this;
    }
    clear(t, e = !0, n = !0, s = !0) {
      let r = t.getRenderTarget();
      for (let a = 0; a < 6; a++) {
        t.setRenderTarget(this, a), t.clear(e, n, s);
      }
      t.setRenderTarget(r);
    }
  }, an = class extends ye {
    constructor() {
      super(), this.isGroup = !0, this.type = 'Group';
    }
  }, Uc = {
    type: 'move'
  }, pi = class {
    constructor() {
      this._targetRay = null, this._grip = null, this._hand = null;
    }
    getHandSpace() {
      return null === this._hand && (this._hand = new an, this._hand.matrixAutoUpdate = !1, 
      this._hand.visible = !1, this._hand.joints = {}, this._hand.inputState = {
        pinching: !1
      }), this._hand;
    }
    getTargetRaySpace() {
      return null === this._targetRay && (this._targetRay = new an, this._targetRay.matrixAutoUpdate = !1, 
      this._targetRay.visible = !1, this._targetRay.hasLinearVelocity = !1, this._targetRay.linearVelocity = new F, 
      this._targetRay.hasAngularVelocity = !1, this._targetRay.angularVelocity = new F), 
      this._targetRay;
    }
    getGripSpace() {
      return null === this._grip && (this._grip = new an, this._grip.matrixAutoUpdate = !1, 
      this._grip.visible = !1, this._grip.hasLinearVelocity = !1, this._grip.linearVelocity = new F, 
      this._grip.hasAngularVelocity = !1, this._grip.angularVelocity = new F), this._grip;
    }
    dispatchEvent(t) {
      return null !== this._targetRay && this._targetRay.dispatchEvent(t), null !== this._grip && this._grip.dispatchEvent(t), 
      null !== this._hand && this._hand.dispatchEvent(t), this;
    }
    connect(t) {
      if (t && t.hand) {
        let e = this._hand;
        if (e) {
          for (let n of t.hand.values()) {
            this._getHandJoint(e, n);
          }
        }
      }
      return this.dispatchEvent({
        type: 'connected',
        data: t
      }), this;
    }
    disconnect(t) {
      return this.dispatchEvent({
        type: 'disconnected',
        data: t
      }), null !== this._targetRay && (this._targetRay.visible = !1), null !== this._grip && (this._grip.visible = !1), 
      null !== this._hand && (this._hand.visible = !1), this;
    }
    update(t, e, n) {
      let s = null, r = null, a = null, o = this._targetRay, c = this._grip, l = this._hand;
      if (t && 'visible-blurred' !== e.session.visibilityState) {
        if (l && t.hand) {
          a = !0;
          for (let v of t.hand.values()) {
            let m = e.getJointPose(v, n), u = this._getHandJoint(l, v);
            null !== m && (u.matrix.fromArray(m.transform.matrix), u.matrix.decompose(u.position, u.rotation, u.scale), 
            u.matrixWorldNeedsUpdate = !0, u.jointRadius = m.radius), u.visible = null !== m;
          }
          let h = l.joints['index-finger-tip'], d = l.joints['thumb-tip'], f = h.position.distanceTo(d.position), p = .02, _ = .005;
          l.inputState.pinching && f > p + _ ? (l.inputState.pinching = !1, this.dispatchEvent({
            type: 'pinchend',
            handedness: t.handedness,
            target: this
          })) : !l.inputState.pinching && f <= p - _ && (l.inputState.pinching = !0, this.dispatchEvent({
            type: 'pinchstart',
            handedness: t.handedness,
            target: this
          }));
        } else {
          null !== c && t.gripSpace && (r = e.getPose(t.gripSpace, n), null !== r && (c.matrix.fromArray(r.transform.matrix), 
          c.matrix.decompose(c.position, c.rotation, c.scale), c.matrixWorldNeedsUpdate = !0, 
          r.linearVelocity ? (c.hasLinearVelocity = !0, c.linearVelocity.copy(r.linearVelocity)) : c.hasLinearVelocity = !1, 
          r.angularVelocity ? (c.hasAngularVelocity = !0, c.angularVelocity.copy(r.angularVelocity)) : c.hasAngularVelocity = !1));
        }
        null !== o && (s = e.getPose(t.targetRaySpace, n), null === s && null !== r && (s = r), 
        null !== s && (o.matrix.fromArray(s.transform.matrix), o.matrix.decompose(o.position, o.rotation, o.scale), 
        o.matrixWorldNeedsUpdate = !0, s.linearVelocity ? (o.hasLinearVelocity = !0, o.linearVelocity.copy(s.linearVelocity)) : o.hasLinearVelocity = !1, 
        s.angularVelocity ? (o.hasAngularVelocity = !0, o.angularVelocity.copy(s.angularVelocity)) : o.hasAngularVelocity = !1, 
        this.dispatchEvent(Uc)));
      }
      return null !== o && (o.visible = null !== s), null !== c && (c.visible = null !== r), 
      null !== l && (l.visible = null !== a), this;
    }
    _getHandJoint(t, e) {
      if (void 0 === t.joints[e.jointName]) {
        let n = new an;
        n.matrixAutoUpdate = !1, n.visible = !1, t.joints[e.jointName] = n, t.add(n);
      }
      return t.joints[e.jointName];
    }
  };
  var Wi = class extends ye {
    constructor() {
      super(), this.isScene = !0, this.type = 'Scene', this.background = null, this.environment = null, 
      this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new Ge, 
      this.environmentIntensity = 1, this.environmentRotation = new Ge, this.overrideMaterial = null, 
      typeof __THREE_DEVTOOLS__ < 'u' && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('observe', {
        detail: this
      }));
    }
    copy(t, e) {
      return super.copy(t, e), null !== t.background && (this.background = t.background.clone()), 
      null !== t.environment && (this.environment = t.environment.clone()), null !== t.fog && (this.fog = t.fog.clone()), 
      this.backgroundBlurriness = t.backgroundBlurriness, this.backgroundIntensity = t.backgroundIntensity, 
      this.backgroundRotation.copy(t.backgroundRotation), this.environmentIntensity = t.environmentIntensity, 
      this.environmentRotation.copy(t.environmentRotation), null !== t.overrideMaterial && (this.overrideMaterial = t.overrideMaterial.clone()), 
      this.matrixAutoUpdate = t.matrixAutoUpdate, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return null !== this.fog && (e.object.fog = this.fog.toJSON()), this.backgroundBlurriness > 0 && (e.object.backgroundBlurriness = this.backgroundBlurriness), 
      1 !== this.backgroundIntensity && (e.object.backgroundIntensity = this.backgroundIntensity), 
      e.object.backgroundRotation = this.backgroundRotation.toArray(), 1 !== this.environmentIntensity && (e.object.environmentIntensity = this.environmentIntensity), 
      e.object.environmentRotation = this.environmentRotation.toArray(), e;
    }
  };
  var Sa = new F, Nc = new F, Fc = new Lt, Ye = class {
    constructor(t = new F(1, 0, 0), e = 0) {
      this.isPlane = !0, this.normal = t, this.constant = e;
    }
    set(t, e) {
      return this.normal.copy(t), this.constant = e, this;
    }
    setComponents(t, e, n, s) {
      return this.normal.set(t, e, n), this.constant = s, this;
    }
    setFromNormalAndCoplanarPoint(t, e) {
      return this.normal.copy(t), this.constant = -e.dot(this.normal), this;
    }
    setFromCoplanarPoints(t, e, n) {
      let s = Sa.subVectors(n, e).cross(Nc.subVectors(t, e)).normalize();
      return this.setFromNormalAndCoplanarPoint(s, t), this;
    }
    copy(t) {
      return this.normal.copy(t.normal), this.constant = t.constant, this;
    }
    normalize() {
      let t = 1 / this.normal.length();
      return this.normal.multiplyScalar(t), this.constant *= t, this;
    }
    negate() {
      return this.constant *= -1, this.normal.negate(), this;
    }
    distanceToPoint(t) {
      return this.normal.dot(t) + this.constant;
    }
    distanceToSphere(t) {
      return this.distanceToPoint(t.center) - t.radius;
    }
    projectPoint(t, e) {
      return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
    }
    intersectLine(t, e) {
      let n = t.delta(Sa), s = this.normal.dot(n);
      if (0 === s) {
        return 0 === this.distanceToPoint(t.start) ? e.copy(t.start) : null;
      }
      let r = -(t.start.dot(this.normal) + this.constant) / s;
      return r < 0 || r > 1 ? null : e.copy(t.start).addScaledVector(n, r);
    }
    intersectsLine(t) {
      let e = this.distanceToPoint(t.start), n = this.distanceToPoint(t.end);
      return e < 0 && n > 0 || n < 0 && e > 0;
    }
    intersectsBox(t) {
      return t.intersectsPlane(this);
    }
    intersectsSphere(t) {
      return t.intersectsPlane(this);
    }
    coplanarPoint(t) {
      return t.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t, e) {
      let n = e || Fc.getNormalMatrix(t), s = this.coplanarPoint(Sa).applyMatrix4(t), r = this.normal.applyMatrix3(n).normalize();
      return this.constant = -s.dot(r), this;
    }
    translate(t) {
      return this.constant -= t.dot(this.normal), this;
    }
    equals(t) {
      return t.normal.equals(this.normal) && t.constant === this.constant;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
  }, On = new fi, Oc = new Gt(.5, .5), ws = new F, mi = class {
    constructor(t = new Ye, e = new Ye, n = new Ye, s = new Ye, r = new Ye, a = new Ye) {
      this.planes = [ t, e, n, s, r, a ];
    }
    set(t, e, n, s, r, a) {
      let o = this.planes;
      return o[0].copy(t), o[1].copy(e), o[2].copy(n), o[3].copy(s), o[4].copy(r), o[5].copy(a), 
      this;
    }
    copy(t) {
      let e = this.planes;
      for (let n = 0; n < 6; n++) {
        e[n].copy(t.planes[n]);
      }
      return this;
    }
    setFromProjectionMatrix(t, e = Ve, n = !1) {
      let s = this.planes, r = t.elements, a = r[0], o = r[1], c = r[2], l = r[3], h = r[4], d = r[5], f = r[6], p = r[7], _ = r[8], v = r[9], m = r[10], u = r[11], A = r[12], T = r[13], b = r[14], R = r[15];
      if (s[0].setComponents(l - a, p - h, u - _, R - A).normalize(), s[1].setComponents(l + a, p + h, u + _, R + A).normalize(), 
      s[2].setComponents(l + o, p + d, u + v, R + T).normalize(), s[3].setComponents(l - o, p - d, u - v, R - T).normalize(), 
      n) {
        s[4].setComponents(c, f, m, b).normalize(), s[5].setComponents(l - c, p - f, u - m, R - b).normalize();
      } else if (s[4].setComponents(l - c, p - f, u - m, R - b).normalize(), e === Ve) {
        s[5].setComponents(l + c, p + f, u + m, R + b).normalize();
      } else {
        if (2001 !== e) {
          throw new Error('THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: ' + e);
        }
        s[5].setComponents(c, f, m, b).normalize();
      }
      return this;
    }
    intersectsObject(t) {
      if (void 0 !== t.boundingSphere) {
        null === t.boundingSphere && t.computeBoundingSphere(), On.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);
      } else {
        let e = t.geometry;
        null === e.boundingSphere && e.computeBoundingSphere(), On.copy(e.boundingSphere).applyMatrix4(t.matrixWorld);
      }
      return this.intersectsSphere(On);
    }
    intersectsSprite(t) {
      On.center.set(0, 0, 0);
      let e = Oc.distanceTo(t.center);
      return On.radius = .7071067811865476 + e, On.applyMatrix4(t.matrixWorld), this.intersectsSphere(On);
    }
    intersectsSphere(t) {
      let e = this.planes, n = t.center, s = -t.radius;
      for (let r = 0; r < 6; r++) {
        if (e[r].distanceToPoint(n) < s) {
          return !1;
        }
      }
      return !0;
    }
    intersectsBox(t) {
      let e = this.planes;
      for (let n = 0; n < 6; n++) {
        let s = e[n];
        if (ws.x = s.normal.x > 0 ? t.max.x : t.min.x, ws.y = s.normal.y > 0 ? t.max.y : t.min.y, 
        ws.z = s.normal.z > 0 ? t.max.z : t.min.z, s.distanceToPoint(ws) < 0) {
          return !1;
        }
      }
      return !0;
    }
    containsPoint(t) {
      let e = this.planes;
      for (let n = 0; n < 6; n++) {
        if (e[n].distanceToPoint(t) < 0) {
          return !1;
        }
      }
      return !0;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
  };
  var Xi = class extends Ee {
    constructor(t, e, n, s, r, a, o, c, l) {
      super(t, e, n, s, r, a, o, c, l), this.isCanvasTexture = !0, this.needsUpdate = !0;
    }
  }, qi = class extends Ee {
    constructor(t, e, n = In, s, r, a, o = Fe, c = Fe, l, h = hi, d = 1) {
      if (h !== hi && h !== Mi) {
        throw new Error('DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat');
      }
      let f = {
        width: t,
        height: e,
        depth: d
      };
      super(f, s, r, a, o, c, h, n, l), this.isDepthTexture = !0, this.flipY = !1, this.generateMipmaps = !1, 
      this.compareFunction = null;
    }
    copy(t) {
      return super.copy(t), this.source = new di(Object.assign({}, t.image)), this.compareFunction = t.compareFunction, 
      this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return null !== this.compareFunction && (e.compareFunction = this.compareFunction), 
      e;
    }
  }, Yi = class extends Ee {
    constructor(t = null) {
      super(), this.sourceTexture = t, this.isExternalTexture = !0;
    }
    copy(t) {
      return super.copy(t), this.sourceTexture = t.sourceTexture, this;
    }
  };
  var Zi = class i extends un {
    constructor(t = 1, e = 1, n = 1, s = 1) {
      super(), this.type = 'PlaneGeometry', this.parameters = {
        width: t,
        height: e,
        widthSegments: n,
        heightSegments: s
      };
      let r = t / 2, a = e / 2, o = Math.floor(n), c = Math.floor(s), l = o + 1, h = c + 1, d = t / o, f = e / c, p = [], _ = [], v = [], m = [];
      for (let u = 0; u < h; u++) {
        let A = u * f - a;
        for (let T = 0; T < l; T++) {
          let b = T * d - r;
          _.push(b, -A, 0), v.push(0, 0, 1), m.push(T / o), m.push(1 - u / c);
        }
      }
      for (let u = 0; u < c; u++) {
        for (let A = 0; A < o; A++) {
          let T = A + l * u, b = A + l * (u + 1), R = A + 1 + l * (u + 1), w = A + 1 + l * u;
          p.push(T, b, w), p.push(b, R, w);
        }
      }
      this.setIndex(p), this.setAttribute('position', new Pe(_, 3)), this.setAttribute('normal', new Pe(v, 3)), 
      this.setAttribute('uv', new Pe(m, 2));
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new i(t.width, t.height, t.widthSegments, t.heightSegments);
    }
  };
  var Ji = class i extends un {
    constructor(t = 1, e = .4, n = 12, s = 48, r = 2 * Math.PI) {
      super(), this.type = 'TorusGeometry', this.parameters = {
        radius: t,
        tube: e,
        radialSegments: n,
        tubularSegments: s,
        arc: r
      }, n = Math.floor(n), s = Math.floor(s);
      let a = [], o = [], c = [], l = [], h = new F, d = new F, f = new F;
      for (let p = 0; p <= n; p++) {
        for (let _ = 0; _ <= s; _++) {
          let v = _ / s * r, m = p / n * Math.PI * 2;
          d.x = (t + e * Math.cos(m)) * Math.cos(v), d.y = (t + e * Math.cos(m)) * Math.sin(v), 
          d.z = e * Math.sin(m), o.push(d.x, d.y, d.z), h.x = t * Math.cos(v), h.y = t * Math.sin(v), 
          f.subVectors(d, h).normalize(), c.push(f.x, f.y, f.z), l.push(_ / s), l.push(p / n);
        }
      }
      for (let p = 1; p <= n; p++) {
        for (let _ = 1; _ <= s; _++) {
          let v = (s + 1) * p + _ - 1, m = (s + 1) * (p - 1) + _ - 1, u = (s + 1) * (p - 1) + _, A = (s + 1) * p + _;
          a.push(v, m, A), a.push(m, u, A);
        }
      }
      this.setIndex(a), this.setAttribute('position', new Pe(o, 3)), this.setAttribute('normal', new Pe(c, 3)), 
      this.setAttribute('uv', new Pe(l, 2));
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new i(t.radius, t.tube, t.radialSegments, t.tubularSegments, t.arc);
    }
  };
  var gi = class extends Tn {
    constructor(t) {
      super(), this.isMeshStandardMaterial = !0, this.type = 'MeshStandardMaterial', this.defines = {
        STANDARD: ''
      }, this.color = new kt(16777215), this.roughness = 1, this.metalness = 0, this.map = null, 
      this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, 
      this.emissive = new kt(0), this.emissiveIntensity = 1, this.emissiveMap = null, 
      this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = 0, 
      this.normalScale = new Gt(1, 1), this.displacementMap = null, this.displacementScale = 1, 
      this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, 
      this.envMap = null, this.envMapRotation = new Ge, this.envMapIntensity = 1, this.wireframe = !1, 
      this.wireframeLinewidth = 1, this.wireframeLinecap = 'round', this.wireframeLinejoin = 'round', 
      this.flatShading = !1, this.fog = !0, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.defines = {
        STANDARD: ''
      }, this.color.copy(t.color), this.roughness = t.roughness, this.metalness = t.metalness, 
      this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, 
      this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.emissive.copy(t.emissive), 
      this.emissiveMap = t.emissiveMap, this.emissiveIntensity = t.emissiveIntensity, 
      this.bumpMap = t.bumpMap, this.bumpScale = t.bumpScale, this.normalMap = t.normalMap, 
      this.normalMapType = t.normalMapType, this.normalScale.copy(t.normalScale), this.displacementMap = t.displacementMap, 
      this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, 
      this.roughnessMap = t.roughnessMap, this.metalnessMap = t.metalnessMap, this.alphaMap = t.alphaMap, 
      this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.envMapIntensity = t.envMapIntensity, 
      this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, 
      this.wireframeLinejoin = t.wireframeLinejoin, this.flatShading = t.flatShading, 
      this.fog = t.fog, this;
    }
  };
  var Hs = class extends Tn {
    constructor(t) {
      super(), this.isMeshDepthMaterial = !0, this.type = 'MeshDepthMaterial', this.depthPacking = 3200, 
      this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, 
      this.displacementBias = 0, this.wireframe = !1, this.wireframeLinewidth = 1, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.depthPacking = t.depthPacking, this.map = t.map, this.alphaMap = t.alphaMap, 
      this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, 
      this.displacementBias = t.displacementBias, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, 
      this;
    }
  }, Gs = class extends Tn {
    constructor(t) {
      super(), this.isMeshDistanceMaterial = !0, this.type = 'MeshDistanceMaterial', this.map = null, 
      this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, 
      this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, 
      this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, 
      this;
    }
  };
  function Cs(i, t) {
    return i && i.constructor !== t ? 'number' == typeof t.BYTES_PER_ELEMENT ? new t(i) : Array.prototype.slice.call(i) : i;
  }
  function Bc(i) {
    return ArrayBuffer.isView(i) && !(i instanceof DataView);
  }
  var Hn = class {
    constructor(t, e, n, s) {
      this.parameterPositions = t, this._cachedIndex = 0, this.resultBuffer = void 0 !== s ? s : new e.constructor(n), 
      this.sampleValues = e, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
    }
    evaluate(t) {
      let e = this.parameterPositions, n = this._cachedIndex, s = e[n], r = e[n - 1];
      n: {
        t: {
          let a;
          e: {
            i: if (!(t < s)) {
              for (let o = n + 2; ;) {
                if (void 0 === s) {
                  if (t < r) {
                    break i;
                  }
                  return n = e.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
                }
                if (n === o) {
                  break;
                }
                if (r = s, s = e[++n], t < s) {
                  break t;
                }
              }
              a = e.length;
              break e;
            }
            if (!(t >= r)) {
              let o = e[1];
              t < o && (n = 2, r = o);
              for (let c = n - 2; ;) {
                if (void 0 === r) {
                  return this._cachedIndex = 0, this.copySampleValue_(0);
                }
                if (n === c) {
                  break;
                }
                if (s = r, r = e[--n - 1], t >= r) {
                  break t;
                }
              }
              a = n, n = 0;
              break e;
            }
            break n;
          }
          for (;n < a; ) {
            let o = n + a >>> 1;
            t < e[o] ? a = o : n = o + 1;
          }
          if (s = e[n], r = e[n - 1], void 0 === r) {
            return this._cachedIndex = 0, this.copySampleValue_(0);
          }
          if (void 0 === s) {
            return n = e.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
          }
        }
        this._cachedIndex = n, this.intervalChanged_(n, r, s);
      }
      return this.interpolate_(n, r, t, s);
    }
    getSettings_() {
      return this.settings || this.DefaultSettings_;
    }
    copySampleValue_(t) {
      let e = this.resultBuffer, n = this.sampleValues, s = this.valueSize, r = t * s;
      for (let a = 0; a !== s; ++a) {
        e[a] = n[r + a];
      }
      return e;
    }
    interpolate_() {
      throw new Error('call to abstract method');
    }
    intervalChanged_() {}
  }, Ws = class extends Hn {
    constructor(t, e, n, s) {
      super(t, e, n, s), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, 
      this._offsetNext = -0, this.DefaultSettings_ = {
        endingStart: 2400,
        endingEnd: 2400
      };
    }
    intervalChanged_(t, e, n) {
      let s = this.parameterPositions, r = t - 2, a = t + 1, o = s[r], c = s[a];
      if (void 0 === o) {
        switch (this.getSettings_().endingStart) {
         case 2401:
          r = t, o = 2 * e - n;
          break;

         case 2402:
          r = s.length - 2, o = e + s[r] - s[r + 1];
          break;

         default:
          r = t, o = n;
        }
      }
      if (void 0 === c) {
        switch (this.getSettings_().endingEnd) {
         case 2401:
          a = t, c = 2 * n - e;
          break;

         case 2402:
          a = 1, c = n + s[1] - s[0];
          break;

         default:
          a = t - 1, c = e;
        }
      }
      let l = .5 * (n - e), h = this.valueSize;
      this._weightPrev = l / (e - o), this._weightNext = l / (c - n), this._offsetPrev = r * h, 
      this._offsetNext = a * h;
    }
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, c = t * o, l = c - o, h = this._offsetPrev, d = this._offsetNext, f = this._weightPrev, p = this._weightNext, _ = (n - e) / (s - e), v = _ * _, m = v * _, u = -f * m + 2 * f * v - f * _, A = (1 + f) * m + (-1.5 - 2 * f) * v + (-.5 + f) * _ + 1, T = (-1 - p) * m + (1.5 + p) * v + .5 * _, b = p * m - p * v;
      for (let R = 0; R !== o; ++R) {
        r[R] = u * a[h + R] + A * a[l + R] + T * a[c + R] + b * a[d + R];
      }
      return r;
    }
  }, Xs = class extends Hn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, c = t * o, l = c - o, h = (n - e) / (s - e), d = 1 - h;
      for (let f = 0; f !== o; ++f) {
        r[f] = a[l + f] * d + a[c + f] * h;
      }
      return r;
    }
  }, qs = class extends Hn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    interpolate_(t) {
      return this.copySampleValue_(t - 1);
    }
  }, Le = class {
    constructor(t, e, n, s) {
      if (void 0 === t) {
        throw new Error('THREE.KeyframeTrack: track name is undefined');
      }
      if (void 0 === e || 0 === e.length) {
        throw new Error('THREE.KeyframeTrack: no keyframes in track named ' + t);
      }
      this.name = t, this.times = Cs(e, this.TimeBufferType), this.values = Cs(n, this.ValueBufferType), 
      this.setInterpolation(s || this.DefaultInterpolation);
    }
    static toJSON(t) {
      let n, e = t.constructor;
      if (e.toJSON !== this.toJSON) {
        n = e.toJSON(t);
      } else {
        n = {
          name: t.name,
          times: Cs(t.times, Array),
          values: Cs(t.values, Array)
        };
        let s = t.getInterpolation();
        s !== t.DefaultInterpolation && (n.interpolation = s);
      }
      return n.type = t.ValueTypeName, n;
    }
    InterpolantFactoryMethodDiscrete(t) {
      return new qs(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodLinear(t) {
      return new Xs(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodSmooth(t) {
      return new Ws(this.times, this.values, this.getValueSize(), t);
    }
    setInterpolation(t) {
      let e;
      switch (t) {
       case 2300:
        e = this.InterpolantFactoryMethodDiscrete;
        break;

       case 2301:
        e = this.InterpolantFactoryMethodLinear;
        break;

       case 2302:
        e = this.InterpolantFactoryMethodSmooth;
      }
      if (void 0 === e) {
        let n = 'unsupported interpolation for ' + this.ValueTypeName + ' keyframe track named ' + this.name;
        if (void 0 === this.createInterpolant) {
          if (t === this.DefaultInterpolation) {
            throw new Error(n);
          }
          this.setInterpolation(this.DefaultInterpolation);
        }
        return console.warn('THREE.KeyframeTrack:', n), this;
      }
      return this.createInterpolant = e, this;
    }
    getInterpolation() {
      switch (this.createInterpolant) {
       case this.InterpolantFactoryMethodDiscrete:
        return 2300;

       case this.InterpolantFactoryMethodLinear:
        return 2301;

       case this.InterpolantFactoryMethodSmooth:
        return 2302;
      }
    }
    getValueSize() {
      return this.values.length / this.times.length;
    }
    shift(t) {
      if (0 !== t) {
        let e = this.times;
        for (let n = 0, s = e.length; n !== s; ++n) {
          e[n] += t;
        }
      }
      return this;
    }
    scale(t) {
      if (1 !== t) {
        let e = this.times;
        for (let n = 0, s = e.length; n !== s; ++n) {
          e[n] *= t;
        }
      }
      return this;
    }
    trim(t, e) {
      let n = this.times, s = n.length, r = 0, a = s - 1;
      for (;r !== s && n[r] < t; ) {
        ++r;
      }
      for (;-1 !== a && n[a] > e; ) {
        --a;
      }
      if (++a, 0 !== r || a !== s) {
        r >= a && (a = Math.max(a, 1), r = a - 1);
        let o = this.getValueSize();
        this.times = n.slice(r, a), this.values = this.values.slice(r * o, a * o);
      }
      return this;
    }
    validate() {
      let t = !0, e = this.getValueSize();
      e - Math.floor(e) !== 0 && (console.error('THREE.KeyframeTrack: Invalid value size in track.', this), 
      t = !1);
      let n = this.times, s = this.values, r = n.length;
      0 === r && (console.error('THREE.KeyframeTrack: Track is empty.', this), t = !1);
      let a = null;
      for (let o = 0; o !== r; o++) {
        let c = n[o];
        if ('number' == typeof c && isNaN(c)) {
          console.error('THREE.KeyframeTrack: Time is not a valid number.', this, o, c), t = !1;
          break;
        }
        if (null !== a && a > c) {
          console.error('THREE.KeyframeTrack: Out of order keys.', this, o, c, a), t = !1;
          break;
        }
        a = c;
      }
      if (void 0 !== s && Bc(s)) {
        for (let o = 0, c = s.length; o !== c; ++o) {
          let l = s[o];
          if (isNaN(l)) {
            console.error('THREE.KeyframeTrack: Value is not a valid number.', this, o, l), 
            t = !1;
            break;
          }
        }
      }
      return t;
    }
    optimize() {
      let t = this.times.slice(), e = this.values.slice(), n = this.getValueSize(), s = 2302 === this.getInterpolation(), r = t.length - 1, a = 1;
      for (let o = 1; o < r; ++o) {
        let c = !1, l = t[o], h = t[o + 1];
        if (l !== h && (1 !== o || l !== t[0])) {
          if (s) {
            c = !0;
          } else {
            let d = o * n, f = d - n, p = d + n;
            for (let _ = 0; _ !== n; ++_) {
              let v = e[d + _];
              if (v !== e[f + _] || v !== e[p + _]) {
                c = !0;
                break;
              }
            }
          }
        }
        if (c) {
          if (o !== a) {
            t[a] = t[o];
            let d = o * n, f = a * n;
            for (let p = 0; p !== n; ++p) {
              e[f + p] = e[d + p];
            }
          }
          ++a;
        }
      }
      if (r > 0) {
        t[a] = t[r];
        for (let o = r * n, c = a * n, l = 0; l !== n; ++l) {
          e[c + l] = e[o + l];
        }
        ++a;
      }
      return a !== t.length ? (this.times = t.slice(0, a), this.values = e.slice(0, a * n)) : (this.times = t, 
      this.values = e), this;
    }
    clone() {
      let t = this.times.slice(), e = this.values.slice(), n = this.constructor, s = new n(this.name, t, e);
      return s.createInterpolant = this.createInterpolant, s;
    }
  };
  Le.prototype.ValueTypeName = '';
  Le.prototype.TimeBufferType = Float32Array;
  Le.prototype.ValueBufferType = Float32Array;
  Le.prototype.DefaultInterpolation = 2301;
  var wn = class extends Le {
    constructor(t, e, n) {
      super(t, e, n);
    }
  };
  wn.prototype.ValueTypeName = 'bool';
  wn.prototype.ValueBufferType = Array;
  wn.prototype.DefaultInterpolation = 2300;
  wn.prototype.InterpolantFactoryMethodLinear = void 0;
  wn.prototype.InterpolantFactoryMethodSmooth = void 0;
  (class extends Le {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  }).prototype.ValueTypeName = 'color';
  (class extends Le {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  }).prototype.ValueTypeName = 'number';
  var Js = class extends Hn {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    interpolate_(t, e, n, s) {
      let r = this.resultBuffer, a = this.sampleValues, o = this.valueSize, c = (n - e) / (s - e), l = t * o;
      for (let h = l + o; l !== h; l += 4) {
        hn.slerpFlat(r, 0, a, l - o, a, l, c);
      }
      return r;
    }
  }, $i = class extends Le {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
    InterpolantFactoryMethodLinear(t) {
      return new Js(this.times, this.values, this.getValueSize(), t);
    }
  };
  $i.prototype.ValueTypeName = 'quaternion';
  $i.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Cn = class extends Le {
    constructor(t, e, n) {
      super(t, e, n);
    }
  };
  Cn.prototype.ValueTypeName = 'string';
  Cn.prototype.ValueBufferType = Array;
  Cn.prototype.DefaultInterpolation = 2300;
  Cn.prototype.InterpolantFactoryMethodLinear = void 0;
  Cn.prototype.InterpolantFactoryMethodSmooth = void 0;
  (class extends Le {
    constructor(t, e, n, s) {
      super(t, e, n, s);
    }
  }).prototype.ValueTypeName = 'vector';
  new class {
    constructor(t, e, n) {
      let c, s = this, r = !1, a = 0, o = 0, l = [];
      this.onStart = void 0, this.onLoad = t, this.onProgress = e, this.onError = n, this.abortController = new AbortController, 
      this.itemStart = function(h) {
        o++, !1 === r && void 0 !== s.onStart && s.onStart(h, a, o), r = !0;
      }, this.itemEnd = function(h) {
        a++, void 0 !== s.onProgress && s.onProgress(h, a, o), a === o && (r = !1, void 0 !== s.onLoad && s.onLoad());
      }, this.itemError = function(h) {
        void 0 !== s.onError && s.onError(h);
      }, this.resolveURL = function(h) {
        return c ? c(h) : h;
      }, this.setURLModifier = function(h) {
        return c = h, this;
      }, this.addHandler = function(h, d) {
        return l.push(h, d), this;
      }, this.removeHandler = function(h) {
        let d = l.indexOf(h);
        return -1 !== d && l.splice(d, 2), this;
      }, this.getHandler = function(h) {
        for (let d = 0, f = l.length; d < f; d += 2) {
          let p = l[d], _ = l[d + 1];
          if (p.global && (p.lastIndex = 0), p.test(h)) {
            return _;
          }
        }
        return null;
      }, this.abort = function() {
        return this.abortController.abort(), this.abortController = new AbortController, 
        this;
      };
    }
  };
  var Ki = class extends ye {
    constructor(t, e = 1) {
      super(), this.isLight = !0, this.type = 'Light', this.color = new kt(t), this.intensity = e;
    }
    dispose() {}
    copy(t, e) {
      return super.copy(t, e), this.color.copy(t.color), this.intensity = t.intensity, 
      this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.color = this.color.getHex(), e.object.intensity = this.intensity, 
      void 0 !== this.groundColor && (e.object.groundColor = this.groundColor.getHex()), 
      void 0 !== this.distance && (e.object.distance = this.distance), void 0 !== this.angle && (e.object.angle = this.angle), 
      void 0 !== this.decay && (e.object.decay = this.decay), void 0 !== this.penumbra && (e.object.penumbra = this.penumbra), 
      void 0 !== this.shadow && (e.object.shadow = this.shadow.toJSON()), void 0 !== this.target && (e.object.target = this.target.uuid), 
      e;
    }
  };
  var ba = new oe, Vo = new F, Ho = new F, Ra = class {
    constructor(t) {
      this.camera = t, this.intensity = 1, this.bias = 0, this.normalBias = 0, this.radius = 1, 
      this.blurSamples = 8, this.mapSize = new Gt(512, 512), this.mapType = Xe, this.map = null, 
      this.mapPass = null, this.matrix = new oe, this.autoUpdate = !0, this.needsUpdate = !1, 
      this._frustum = new mi, this._frameExtents = new Gt(1, 1), this._viewportCount = 1, 
      this._viewports = [ new se(0, 0, 1, 1) ];
    }
    getViewportCount() {
      return this._viewportCount;
    }
    getFrustum() {
      return this._frustum;
    }
    updateMatrices(t) {
      let e = this.camera, n = this.matrix;
      Vo.setFromMatrixPosition(t.matrixWorld), e.position.copy(Vo), Ho.setFromMatrixPosition(t.target.matrixWorld), 
      e.lookAt(Ho), e.updateMatrixWorld(), ba.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse), 
      this._frustum.setFromProjectionMatrix(ba, e.coordinateSystem, e.reversedDepth), 
      e.reversedDepth ? n.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, 1, 0, 0, 0, 0, 1) : n.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), 
      n.multiply(ba);
    }
    getViewport(t) {
      return this._viewports[t];
    }
    getFrameExtents() {
      return this._frameExtents;
    }
    dispose() {
      this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
    }
    copy(t) {
      return this.camera = t.camera.clone(), this.intensity = t.intensity, this.bias = t.bias, 
      this.radius = t.radius, this.autoUpdate = t.autoUpdate, this.needsUpdate = t.needsUpdate, 
      this.normalBias = t.normalBias, this.blurSamples = t.blurSamples, this.mapSize.copy(t.mapSize), 
      this;
    }
    clone() {
      return (new this.constructor).copy(this);
    }
    toJSON() {
      let t = {};
      return 1 !== this.intensity && (t.intensity = this.intensity), 0 !== this.bias && (t.bias = this.bias), 
      0 !== this.normalBias && (t.normalBias = this.normalBias), 1 !== this.radius && (t.radius = this.radius), 
      (512 !== this.mapSize.x || 512 !== this.mapSize.y) && (t.mapSize = this.mapSize.toArray()), 
      t.camera = this.camera.toJSON(!1).object, delete t.camera.matrix, t;
    }
  };
  var Qi = class extends Hi {
    constructor(t = -1, e = 1, n = 1, s = -1, r = .1, a = 2e3) {
      super(), this.isOrthographicCamera = !0, this.type = 'OrthographicCamera', this.zoom = 1, 
      this.view = null, this.left = t, this.right = e, this.top = n, this.bottom = s, 
      this.near = r, this.far = a, this.updateProjectionMatrix();
    }
    copy(t, e) {
      return super.copy(t, e), this.left = t.left, this.right = t.right, this.top = t.top, 
      this.bottom = t.bottom, this.near = t.near, this.far = t.far, this.zoom = t.zoom, 
      this.view = null === t.view ? null : Object.assign({}, t.view), this;
    }
    setViewOffset(t, e, n, s, r, a) {
      null === this.view && (this.view = {
        enabled: !0,
        fullWidth: 1,
        fullHeight: 1,
        offsetX: 0,
        offsetY: 0,
        width: 1,
        height: 1
      }), this.view.enabled = !0, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = n, 
      this.view.offsetY = s, this.view.width = r, this.view.height = a, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      null !== this.view && (this.view.enabled = !1), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      let t = (this.right - this.left) / (2 * this.zoom), e = (this.top - this.bottom) / (2 * this.zoom), n = (this.right + this.left) / 2, s = (this.top + this.bottom) / 2, r = n - t, a = n + t, o = s + e, c = s - e;
      if (null !== this.view && this.view.enabled) {
        let l = (this.right - this.left) / this.view.fullWidth / this.zoom, h = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
        r += l * this.view.offsetX, a = r + l * this.view.width, o -= h * this.view.offsetY, 
        c = o - h * this.view.height;
      }
      this.projectionMatrix.makeOrthographic(r, a, o, c, this.near, this.far, this.coordinateSystem, this.reversedDepth), 
      this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.zoom = this.zoom, e.object.left = this.left, e.object.right = this.right, 
      e.object.top = this.top, e.object.bottom = this.bottom, e.object.near = this.near, 
      e.object.far = this.far, null !== this.view && (e.object.view = Object.assign({}, this.view)), 
      e;
    }
  }, Ia = class extends Ra {
    constructor() {
      super(new Qi(-5, 5, 5, -5, .5, 500)), this.isDirectionalLightShadow = !0;
    }
  }, _i = class extends Ki {
    constructor(t, e) {
      super(t, e), this.isDirectionalLight = !0, this.type = 'DirectionalLight', this.position.copy(ye.DEFAULT_UP), 
      this.updateMatrix(), this.target = new ye, this.shadow = new Ia;
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(t) {
      return super.copy(t), this.target = t.target.clone(), this.shadow = t.shadow.clone(), 
      this;
    }
  }, ji = class extends Ki {
    constructor(t, e) {
      super(t, e), this.isAmbientLight = !0, this.type = 'AmbientLight';
    }
  };
  var js = class extends _e {
    constructor(t = []) {
      super(), this.isArrayCamera = !0, this.isMultiViewCamera = !1, this.cameras = t;
    }
  };
  var Qa = '\\[\\]\\.:\\/', zc = new RegExp('[' + Qa + ']', 'g'), ja = '[^' + Qa + ']', kc = '[^' + Qa.replace('\\.', '') + ']', Vc = /((?:WC+[\/:])*)/.source.replace('WC', ja), Hc = /(WCOD+)?/.source.replace('WCOD', kc), Gc = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace('WC', ja), Wc = /\.(WC+)(?:\[(.+)\])?/.source.replace('WC', ja), Xc = new RegExp('^' + Vc + Hc + Gc + Wc + '$'), qc = [ 'material', 'materials', 'bones', 'map' ], Qt = class i {
    constructor(t, e, n) {
      this.path = e, this.parsedPath = n || i.parseTrackName(e), this.node = i.findNode(t, this.parsedPath.nodeName), 
      this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
    static create(t, e, n) {
      return t && t.isAnimationObjectGroup ? new i.Composite(t, e, n) : new i(t, e, n);
    }
    static sanitizeNodeName(t) {
      return t.replace(/\s/g, '_').replace(zc, '');
    }
    static parseTrackName(t) {
      let e = Xc.exec(t);
      if (null === e) {
        throw new Error('PropertyBinding: Cannot parse trackName: ' + t);
      }
      let n = {
        nodeName: e[2],
        objectName: e[3],
        objectIndex: e[4],
        propertyName: e[5],
        propertyIndex: e[6]
      }, s = n.nodeName && n.nodeName.lastIndexOf('.');
      if (void 0 !== s && -1 !== s) {
        let r = n.nodeName.substring(s + 1);
        -1 !== qc.indexOf(r) && (n.nodeName = n.nodeName.substring(0, s), n.objectName = r);
      }
      if (null === n.propertyName || 0 === n.propertyName.length) {
        throw new Error('PropertyBinding: can not parse propertyName from trackName: ' + t);
      }
      return n;
    }
    static findNode(t, e) {
      if (void 0 === e || '' === e || '.' === e || -1 === e || e === t.name || e === t.uuid) {
        return t;
      }
      if (t.skeleton) {
        let n = t.skeleton.getBoneByName(e);
        if (void 0 !== n) {
          return n;
        }
      }
      if (t.children) {
        let n = function(r) {
          for (let a = 0; a < r.length; a++) {
            let o = r[a];
            if (o.name === e || o.uuid === e) {
              return o;
            }
            let c = n(o.children);
            if (c) {
              return c;
            }
          }
          return null;
        }, s = n(t.children);
        if (s) {
          return s;
        }
      }
      return null;
    }
    _getValue_unavailable() {}
    _setValue_unavailable() {}
    _getValue_direct(t, e) {
      t[e] = this.targetObject[this.propertyName];
    }
    _getValue_array(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) {
        t[e++] = n[s];
      }
    }
    _getValue_arrayElement(t, e) {
      t[e] = this.resolvedProperty[this.propertyIndex];
    }
    _getValue_toArray(t, e) {
      this.resolvedProperty.toArray(t, e);
    }
    _setValue_direct(t, e) {
      this.targetObject[this.propertyName] = t[e];
    }
    _setValue_direct_setNeedsUpdate(t, e) {
      this.targetObject[this.propertyName] = t[e], this.targetObject.needsUpdate = !0;
    }
    _setValue_direct_setMatrixWorldNeedsUpdate(t, e) {
      this.targetObject[this.propertyName] = t[e], this.targetObject.matrixWorldNeedsUpdate = !0;
    }
    _setValue_array(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) {
        n[s] = t[e++];
      }
    }
    _setValue_array_setNeedsUpdate(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) {
        n[s] = t[e++];
      }
      this.targetObject.needsUpdate = !0;
    }
    _setValue_array_setMatrixWorldNeedsUpdate(t, e) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) {
        n[s] = t[e++];
      }
      this.targetObject.matrixWorldNeedsUpdate = !0;
    }
    _setValue_arrayElement(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e];
    }
    _setValue_arrayElement_setNeedsUpdate(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.needsUpdate = !0;
    }
    _setValue_arrayElement_setMatrixWorldNeedsUpdate(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.matrixWorldNeedsUpdate = !0;
    }
    _setValue_fromArray(t, e) {
      this.resolvedProperty.fromArray(t, e);
    }
    _setValue_fromArray_setNeedsUpdate(t, e) {
      this.resolvedProperty.fromArray(t, e), this.targetObject.needsUpdate = !0;
    }
    _setValue_fromArray_setMatrixWorldNeedsUpdate(t, e) {
      this.resolvedProperty.fromArray(t, e), this.targetObject.matrixWorldNeedsUpdate = !0;
    }
    _getValue_unbound(t, e) {
      this.bind(), this.getValue(t, e);
    }
    _setValue_unbound(t, e) {
      this.bind(), this.setValue(t, e);
    }
    bind() {
      let t = this.node, e = this.parsedPath, n = e.objectName, s = e.propertyName, r = e.propertyIndex;
      if (t || (t = i.findNode(this.rootNode, e.nodeName), this.node = t), this.getValue = this._getValue_unavailable, 
      this.setValue = this._setValue_unavailable, !t) {
        console.warn('THREE.PropertyBinding: No target node found for track: ' + this.path + '.');
        return;
      }
      if (n) {
        let l = e.objectIndex;
        switch (n) {
         case 'materials':
          if (!t.material) {
            console.error('THREE.PropertyBinding: Can not bind to material as node does not have a material.', this);
            return;
          }
          if (!t.material.materials) {
            console.error('THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.', this);
            return;
          }
          t = t.material.materials;
          break;

         case 'bones':
          if (!t.skeleton) {
            console.error('THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.', this);
            return;
          }
          t = t.skeleton.bones;
          for (let h = 0; h < t.length; h++) {
            if (t[h].name === l) {
              l = h;
              break;
            }
          }
          break;

         case 'map':
          if ('map' in t) {
            t = t.map;
            break;
          }
          if (!t.material) {
            console.error('THREE.PropertyBinding: Can not bind to material as node does not have a material.', this);
            return;
          }
          if (!t.material.map) {
            console.error('THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.', this);
            return;
          }
          t = t.material.map;
          break;

         default:
          if (void 0 === t[n]) {
            console.error('THREE.PropertyBinding: Can not bind to objectName of node undefined.', this);
            return;
          }
          t = t[n];
        }
        if (void 0 !== l) {
          if (void 0 === t[l]) {
            console.error('THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.', this, t);
            return;
          }
          t = t[l];
        }
      }
      let a = t[s];
      if (void 0 === a) {
        let l = e.nodeName;
        console.error('THREE.PropertyBinding: Trying to update property for track: ' + l + '.' + s + ' but it wasn\'t found.', t);
        return;
      }
      let o = this.Versioning.None;
      this.targetObject = t, !0 === t.isMaterial ? o = this.Versioning.NeedsUpdate : !0 === t.isObject3D && (o = this.Versioning.MatrixWorldNeedsUpdate);
      let c = this.BindingType.Direct;
      if (void 0 !== r) {
        if ('morphTargetInfluences' === s) {
          if (!t.geometry) {
            console.error('THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.', this);
            return;
          }
          if (!t.geometry.morphAttributes) {
            console.error('THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.', this);
            return;
          }
          void 0 !== t.morphTargetDictionary[r] && (r = t.morphTargetDictionary[r]);
        }
        c = this.BindingType.ArrayElement, this.resolvedProperty = a, this.propertyIndex = r;
      } else {
        void 0 !== a.fromArray && void 0 !== a.toArray ? (c = this.BindingType.HasFromToArray, 
        this.resolvedProperty = a) : Array.isArray(a) ? (c = this.BindingType.EntireArray, 
        this.resolvedProperty = a) : this.propertyName = s;
      }
      this.getValue = this.GetterByBindingType[c], this.setValue = this.SetterByBindingTypeAndVersioning[c][o];
    }
    unbind() {
      this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
  };
  Qt.Composite = class {
    constructor(t, e, n) {
      let s = n || Qt.parseTrackName(e);
      this._targetGroup = t, this._bindings = t.subscribe_(e, s);
    }
    getValue(t, e) {
      this.bind();
      let n = this._targetGroup.nCachedObjects_, s = this._bindings[n];
      void 0 !== s && s.getValue(t, e);
    }
    setValue(t, e) {
      let n = this._bindings;
      for (let s = this._targetGroup.nCachedObjects_, r = n.length; s !== r; ++s) {
        n[s].setValue(t, e);
      }
    }
    bind() {
      let t = this._bindings;
      for (let e = this._targetGroup.nCachedObjects_, n = t.length; e !== n; ++e) {
        t[e].bind();
      }
    }
    unbind() {
      let t = this._bindings;
      for (let e = this._targetGroup.nCachedObjects_, n = t.length; e !== n; ++e) {
        t[e].unbind();
      }
    }
  };
  Qt.prototype.BindingType = {
    Direct: 0,
    EntireArray: 1,
    ArrayElement: 2,
    HasFromToArray: 3
  };
  Qt.prototype.Versioning = {
    None: 0,
    NeedsUpdate: 1,
    MatrixWorldNeedsUpdate: 2
  };
  Qt.prototype.GetterByBindingType = [ Qt.prototype._getValue_direct, Qt.prototype._getValue_array, Qt.prototype._getValue_arrayElement, Qt.prototype._getValue_toArray ];
  Qt.prototype.SetterByBindingTypeAndVersioning = [ [ Qt.prototype._setValue_direct, Qt.prototype._setValue_direct_setNeedsUpdate, Qt.prototype._setValue_direct_setMatrixWorldNeedsUpdate ], [ Qt.prototype._setValue_array, Qt.prototype._setValue_array_setNeedsUpdate, Qt.prototype._setValue_array_setMatrixWorldNeedsUpdate ], [ Qt.prototype._setValue_arrayElement, Qt.prototype._setValue_arrayElement_setNeedsUpdate, Qt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate ], [ Qt.prototype._setValue_fromArray, Qt.prototype._setValue_fromArray_setNeedsUpdate, Qt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate ] ];
  new Float32Array(1);
  function to(i, t, e, n) {
    let s = Yc(n);
    switch (e) {
     case 1021:
      return i * t;

     case 1028:
     case 1029:
      return i * t / s.components * s.byteLength;

     case 1030:
     case 1031:
      return i * t * 2 / s.components * s.byteLength;

     case 1022:
      return i * t * 3 / s.components * s.byteLength;

     case Oe:
     case 1033:
      return i * t * 4 / s.components * s.byteLength;

     case ns:
     case is:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;

     case ss:
     case rs:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;

     case 35841:
     case 35843:
      return Math.max(i, 16) * Math.max(t, 8) / 4;

     case 35840:
     case 35842:
      return Math.max(i, 8) * Math.max(t, 8) / 2;

     case 36196:
     case 37492:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;

     case 37496:
     case 37808:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;

     case 37809:
      return Math.floor((i + 4) / 5) * Math.floor((t + 3) / 4) * 16;

     case 37810:
      return Math.floor((i + 4) / 5) * Math.floor((t + 4) / 5) * 16;

     case 37811:
      return Math.floor((i + 5) / 6) * Math.floor((t + 4) / 5) * 16;

     case 37812:
      return Math.floor((i + 5) / 6) * Math.floor((t + 5) / 6) * 16;

     case 37813:
      return Math.floor((i + 7) / 8) * Math.floor((t + 4) / 5) * 16;

     case 37814:
      return Math.floor((i + 7) / 8) * Math.floor((t + 5) / 6) * 16;

     case 37815:
      return Math.floor((i + 7) / 8) * Math.floor((t + 7) / 8) * 16;

     case 37816:
      return Math.floor((i + 9) / 10) * Math.floor((t + 4) / 5) * 16;

     case 37817:
      return Math.floor((i + 9) / 10) * Math.floor((t + 5) / 6) * 16;

     case 37818:
      return Math.floor((i + 9) / 10) * Math.floor((t + 7) / 8) * 16;

     case 37819:
      return Math.floor((i + 9) / 10) * Math.floor((t + 9) / 10) * 16;

     case 37820:
      return Math.floor((i + 11) / 12) * Math.floor((t + 9) / 10) * 16;

     case 37821:
      return Math.floor((i + 11) / 12) * Math.floor((t + 11) / 12) * 16;

     case 36492:
     case 36494:
     case 36495:
      return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;

     case 36283:
     case 36284:
      return Math.ceil(i / 4) * Math.ceil(t / 4) * 8;

     case 36285:
     case 36286:
      return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${e} format.`);
  }
  function Yc(i) {
    switch (i) {
     case Xe:
     case 1010:
      return {
        byteLength: 1,
        components: 1
      };

     case xi:
     case 1011:
     case vi:
      return {
        byteLength: 2,
        components: 1
      };

     case 1017:
     case 1018:
      return {
        byteLength: 2,
        components: 4
      };

     case In:
     case 1013:
     case Ke:
      return {
        byteLength: 4,
        components: 1
      };

     case 35902:
     case 35899:
      return {
        byteLength: 4,
        components: 3
      };
    }
    throw new Error(`Unknown texture type ${i}.`);
  }
  typeof __THREE_DEVTOOLS__ < 'u' && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('register', {
    detail: {
      revision: '180'
    }
  }));
  typeof window < 'u' && (window.__THREE__ ? console.warn('WARNING: Multiple instances of Three.js being imported.') : window.__THREE__ = '180');
  function sc() {
    let i = null, t = !1, e = null, n = null;
    function s(r, a) {
      e(r, a), n = i.requestAnimationFrame(s);
    }
    return {
      start: function() {
        !0 !== t && null !== e && (n = i.requestAnimationFrame(s), t = !0);
      },
      stop: function() {
        i.cancelAnimationFrame(n), t = !1;
      },
      setAnimationLoop: function(r) {
        e = r;
      },
      setContext: function(r) {
        i = r;
      }
    };
  }
  function Jc(i) {
    let t = new WeakMap;
    function e(o, c) {
      let l = o.array, h = o.usage, d = l.byteLength, f = i.createBuffer();
      i.bindBuffer(c, f), i.bufferData(c, l, h), o.onUploadCallback();
      let p;
      if (l instanceof Float32Array) {
        p = i.FLOAT;
      } else if (typeof Float16Array < 'u' && l instanceof Float16Array) {
        p = i.HALF_FLOAT;
      } else if (l instanceof Uint16Array) {
        p = o.isFloat16BufferAttribute ? i.HALF_FLOAT : i.UNSIGNED_SHORT;
      } else if (l instanceof Int16Array) {
        p = i.SHORT;
      } else if (l instanceof Uint32Array) {
        p = i.UNSIGNED_INT;
      } else if (l instanceof Int32Array) {
        p = i.INT;
      } else if (l instanceof Int8Array) {
        p = i.BYTE;
      } else if (l instanceof Uint8Array) {
        p = i.UNSIGNED_BYTE;
      } else {
        if (!(l instanceof Uint8ClampedArray)) {
          throw new Error('THREE.WebGLAttributes: Unsupported buffer data format: ' + l);
        }
        p = i.UNSIGNED_BYTE;
      }
      return {
        buffer: f,
        type: p,
        bytesPerElement: l.BYTES_PER_ELEMENT,
        version: o.version,
        size: d
      };
    }
    function n(o, c, l) {
      let h = c.array, d = c.updateRanges;
      if (i.bindBuffer(l, o), 0 === d.length) {
        i.bufferSubData(l, 0, h);
      } else {
        d.sort((p, _) => p.start - _.start);
        let f = 0;
        for (let p = 1; p < d.length; p++) {
          let _ = d[f], v = d[p];
          v.start <= _.start + _.count + 1 ? _.count = Math.max(_.count, v.start + v.count - _.start) : (++f, 
          d[f] = v);
        }
        d.length = f + 1;
        for (let p = 0, _ = d.length; p < _; p++) {
          let v = d[p];
          i.bufferSubData(l, v.start * h.BYTES_PER_ELEMENT, h, v.start, v.count);
        }
        c.clearUpdateRanges();
      }
      c.onUploadCallback();
    }
    return {
      get: function s(o) {
        return o.isInterleavedBufferAttribute && (o = o.data), t.get(o);
      },
      remove: function r(o) {
        o.isInterleavedBufferAttribute && (o = o.data);
        let c = t.get(o);
        c && (i.deleteBuffer(c.buffer), t.delete(o));
      },
      update: function a(o, c) {
        if (o.isInterleavedBufferAttribute && (o = o.data), o.isGLBufferAttribute) {
          let h = t.get(o);
          (!h || h.version < o.version) && t.set(o, {
            buffer: o.buffer,
            type: o.type,
            bytesPerElement: o.elementSize,
            version: o.version
          });
          return;
        }
        let l = t.get(o);
        if (void 0 === l) {
          t.set(o, e(o, c));
        } else if (l.version < o.version) {
          if (l.size !== o.array.byteLength) {
            throw new Error('THREE.WebGLAttributes: The size of the buffer attribute\'s array buffer does not match the original size. Resizing buffer attributes is not supported.');
          }
          n(l.buffer, o, c), l.version = o.version;
        }
      }
    };
  }
  var Nt = {
    alphahash_fragment: '#ifdef USE_ALPHAHASH\n\tif ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;\n#endif',
    alphahash_pars_fragment: '#ifdef USE_ALPHAHASH\n\tconst float ALPHA_HASH_SCALE = 0.05;\n\tfloat hash2D( vec2 value ) {\n\t\treturn fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );\n\t}\n\tfloat hash3D( vec3 value ) {\n\t\treturn hash2D( vec2( hash2D( value.xy ), value.z ) );\n\t}\n\tfloat getAlphaHashThreshold( vec3 position ) {\n\t\tfloat maxDeriv = max(\n\t\t\tlength( dFdx( position.xyz ) ),\n\t\t\tlength( dFdy( position.xyz ) )\n\t\t);\n\t\tfloat pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );\n\t\tvec2 pixScales = vec2(\n\t\t\texp2( floor( log2( pixScale ) ) ),\n\t\t\texp2( ceil( log2( pixScale ) ) )\n\t\t);\n\t\tvec2 alpha = vec2(\n\t\t\thash3D( floor( pixScales.x * position.xyz ) ),\n\t\t\thash3D( floor( pixScales.y * position.xyz ) )\n\t\t);\n\t\tfloat lerpFactor = fract( log2( pixScale ) );\n\t\tfloat x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;\n\t\tfloat a = min( lerpFactor, 1.0 - lerpFactor );\n\t\tvec3 cases = vec3(\n\t\t\tx * x / ( 2.0 * a * ( 1.0 - a ) ),\n\t\t\t( x - 0.5 * a ) / ( 1.0 - a ),\n\t\t\t1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )\n\t\t);\n\t\tfloat threshold = ( x < ( 1.0 - a ) )\n\t\t\t? ( ( x < a ) ? cases.x : cases.y )\n\t\t\t: cases.z;\n\t\treturn clamp( threshold , 1.0e-6, 1.0 );\n\t}\n#endif',
    alphamap_fragment: '#ifdef USE_ALPHAMAP\n\tdiffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;\n#endif',
    alphamap_pars_fragment: '#ifdef USE_ALPHAMAP\n\tuniform sampler2D alphaMap;\n#endif',
    alphatest_fragment: '#ifdef USE_ALPHATEST\n\t#ifdef ALPHA_TO_COVERAGE\n\tdiffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );\n\tif ( diffuseColor.a == 0.0 ) discard;\n\t#else\n\tif ( diffuseColor.a < alphaTest ) discard;\n\t#endif\n#endif',
    alphatest_pars_fragment: '#ifdef USE_ALPHATEST\n\tuniform float alphaTest;\n#endif',
    aomap_fragment: '#ifdef USE_AOMAP\n\tfloat ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;\n\treflectedLight.indirectDiffuse *= ambientOcclusion;\n\t#if defined( USE_CLEARCOAT ) \n\t\tclearcoatSpecularIndirect *= ambientOcclusion;\n\t#endif\n\t#if defined( USE_SHEEN ) \n\t\tsheenSpecularIndirect *= ambientOcclusion;\n\t#endif\n\t#if defined( USE_ENVMAP ) && defined( STANDARD )\n\t\tfloat dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n\t\treflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );\n\t#endif\n#endif',
    aomap_pars_fragment: '#ifdef USE_AOMAP\n\tuniform sampler2D aoMap;\n\tuniform float aoMapIntensity;\n#endif',
    batching_pars_vertex: '#ifdef USE_BATCHING\n\t#if ! defined( GL_ANGLE_multi_draw )\n\t#define gl_DrawID _gl_DrawID\n\tuniform int _gl_DrawID;\n\t#endif\n\tuniform highp sampler2D batchingTexture;\n\tuniform highp usampler2D batchingIdTexture;\n\tmat4 getBatchingMatrix( const in float i ) {\n\t\tint size = textureSize( batchingTexture, 0 ).x;\n\t\tint j = int( i ) * 4;\n\t\tint x = j % size;\n\t\tint y = j / size;\n\t\tvec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );\n\t\tvec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );\n\t\tvec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );\n\t\tvec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );\n\t\treturn mat4( v1, v2, v3, v4 );\n\t}\n\tfloat getIndirectIndex( const in int i ) {\n\t\tint size = textureSize( batchingIdTexture, 0 ).x;\n\t\tint x = i % size;\n\t\tint y = i / size;\n\t\treturn float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );\n\t}\n#endif\n#ifdef USE_BATCHING_COLOR\n\tuniform sampler2D batchingColorTexture;\n\tvec3 getBatchingColor( const in float i ) {\n\t\tint size = textureSize( batchingColorTexture, 0 ).x;\n\t\tint j = int( i );\n\t\tint x = j % size;\n\t\tint y = j / size;\n\t\treturn texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;\n\t}\n#endif',
    batching_vertex: '#ifdef USE_BATCHING\n\tmat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );\n#endif',
    begin_vertex: 'vec3 transformed = vec3( position );\n#ifdef USE_ALPHAHASH\n\tvPosition = vec3( position );\n#endif',
    beginnormal_vertex: 'vec3 objectNormal = vec3( normal );\n#ifdef USE_TANGENT\n\tvec3 objectTangent = vec3( tangent.xyz );\n#endif',
    bsdfs: 'float G_BlinnPhong_Implicit( ) {\n\treturn 0.25;\n}\nfloat D_BlinnPhong( const in float shininess, const in float dotNH ) {\n\treturn RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );\n}\nvec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {\n\tvec3 halfDir = normalize( lightDir + viewDir );\n\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\tfloat dotVH = saturate( dot( viewDir, halfDir ) );\n\tvec3 F = F_Schlick( specularColor, 1.0, dotVH );\n\tfloat G = G_BlinnPhong_Implicit( );\n\tfloat D = D_BlinnPhong( shininess, dotNH );\n\treturn F * ( G * D );\n} // validated',
    iridescence_fragment: '#ifdef USE_IRIDESCENCE\n\tconst mat3 XYZ_TO_REC709 = mat3(\n\t\t 3.2404542, -0.9692660,  0.0556434,\n\t\t-1.5371385,  1.8760108, -0.2040259,\n\t\t-0.4985314,  0.0415560,  1.0572252\n\t);\n\tvec3 Fresnel0ToIor( vec3 fresnel0 ) {\n\t\tvec3 sqrtF0 = sqrt( fresnel0 );\n\t\treturn ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );\n\t}\n\tvec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {\n\t\treturn pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );\n\t}\n\tfloat IorToFresnel0( float transmittedIor, float incidentIor ) {\n\t\treturn pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));\n\t}\n\tvec3 evalSensitivity( float OPD, vec3 shift ) {\n\t\tfloat phase = 2.0 * PI * OPD * 1.0e-9;\n\t\tvec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );\n\t\tvec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );\n\t\tvec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );\n\t\tvec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );\n\t\txyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );\n\t\txyz /= 1.0685e-7;\n\t\tvec3 rgb = XYZ_TO_REC709 * xyz;\n\t\treturn rgb;\n\t}\n\tvec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {\n\t\tvec3 I;\n\t\tfloat iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );\n\t\tfloat sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );\n\t\tfloat cosTheta2Sq = 1.0 - sinTheta2Sq;\n\t\tif ( cosTheta2Sq < 0.0 ) {\n\t\t\treturn vec3( 1.0 );\n\t\t}\n\t\tfloat cosTheta2 = sqrt( cosTheta2Sq );\n\t\tfloat R0 = IorToFresnel0( iridescenceIOR, outsideIOR );\n\t\tfloat R12 = F_Schlick( R0, 1.0, cosTheta1 );\n\t\tfloat T121 = 1.0 - R12;\n\t\tfloat phi12 = 0.0;\n\t\tif ( iridescenceIOR < outsideIOR ) phi12 = PI;\n\t\tfloat phi21 = PI - phi12;\n\t\tvec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );\t\tvec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );\n\t\tvec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );\n\t\tvec3 phi23 = vec3( 0.0 );\n\t\tif ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;\n\t\tif ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;\n\t\tif ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;\n\t\tfloat OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;\n\t\tvec3 phi = vec3( phi21 ) + phi23;\n\t\tvec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );\n\t\tvec3 r123 = sqrt( R123 );\n\t\tvec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );\n\t\tvec3 C0 = R12 + Rs;\n\t\tI = C0;\n\t\tvec3 Cm = Rs - T121;\n\t\tfor ( int m = 1; m <= 2; ++ m ) {\n\t\t\tCm *= r123;\n\t\t\tvec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );\n\t\t\tI += Cm * Sm;\n\t\t}\n\t\treturn max( I, vec3( 0.0 ) );\n\t}\n#endif',
    bumpmap_pars_fragment: '#ifdef USE_BUMPMAP\n\tuniform sampler2D bumpMap;\n\tuniform float bumpScale;\n\tvec2 dHdxy_fwd() {\n\t\tvec2 dSTdx = dFdx( vBumpMapUv );\n\t\tvec2 dSTdy = dFdy( vBumpMapUv );\n\t\tfloat Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;\n\t\tfloat dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;\n\t\tfloat dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;\n\t\treturn vec2( dBx, dBy );\n\t}\n\tvec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {\n\t\tvec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );\n\t\tvec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );\n\t\tvec3 vN = surf_norm;\n\t\tvec3 R1 = cross( vSigmaY, vN );\n\t\tvec3 R2 = cross( vN, vSigmaX );\n\t\tfloat fDet = dot( vSigmaX, R1 ) * faceDirection;\n\t\tvec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );\n\t\treturn normalize( abs( fDet ) * surf_norm - vGrad );\n\t}\n#endif',
    clipping_planes_fragment: '#if NUM_CLIPPING_PLANES > 0\n\tvec4 plane;\n\t#ifdef ALPHA_TO_COVERAGE\n\t\tfloat distanceToPlane, distanceGradient;\n\t\tfloat clipOpacity = 1.0;\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n\t\t\tplane = clippingPlanes[ i ];\n\t\t\tdistanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n\t\t\tdistanceGradient = fwidth( distanceToPlane ) / 2.0;\n\t\t\tclipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n\t\t\tif ( clipOpacity == 0.0 ) discard;\n\t\t}\n\t\t#pragma unroll_loop_end\n\t\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n\t\t\tfloat unionClipOpacity = 1.0;\n\t\t\t#pragma unroll_loop_start\n\t\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n\t\t\t\tplane = clippingPlanes[ i ];\n\t\t\t\tdistanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n\t\t\t\tdistanceGradient = fwidth( distanceToPlane ) / 2.0;\n\t\t\t\tunionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n\t\t\t}\n\t\t\t#pragma unroll_loop_end\n\t\t\tclipOpacity *= 1.0 - unionClipOpacity;\n\t\t#endif\n\t\tdiffuseColor.a *= clipOpacity;\n\t\tif ( diffuseColor.a == 0.0 ) discard;\n\t#else\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n\t\t\tplane = clippingPlanes[ i ];\n\t\t\tif ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;\n\t\t}\n\t\t#pragma unroll_loop_end\n\t\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n\t\t\tbool clipped = true;\n\t\t\t#pragma unroll_loop_start\n\t\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n\t\t\t\tplane = clippingPlanes[ i ];\n\t\t\t\tclipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;\n\t\t\t}\n\t\t\t#pragma unroll_loop_end\n\t\t\tif ( clipped ) discard;\n\t\t#endif\n\t#endif\n#endif',
    clipping_planes_pars_fragment: '#if NUM_CLIPPING_PLANES > 0\n\tvarying vec3 vClipPosition;\n\tuniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];\n#endif',
    clipping_planes_pars_vertex: '#if NUM_CLIPPING_PLANES > 0\n\tvarying vec3 vClipPosition;\n#endif',
    clipping_planes_vertex: '#if NUM_CLIPPING_PLANES > 0\n\tvClipPosition = - mvPosition.xyz;\n#endif',
    color_fragment: '#if defined( USE_COLOR_ALPHA )\n\tdiffuseColor *= vColor;\n#elif defined( USE_COLOR )\n\tdiffuseColor.rgb *= vColor;\n#endif',
    color_pars_fragment: '#if defined( USE_COLOR_ALPHA )\n\tvarying vec4 vColor;\n#elif defined( USE_COLOR )\n\tvarying vec3 vColor;\n#endif',
    color_pars_vertex: '#if defined( USE_COLOR_ALPHA )\n\tvarying vec4 vColor;\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n\tvarying vec3 vColor;\n#endif',
    color_vertex: '#if defined( USE_COLOR_ALPHA )\n\tvColor = vec4( 1.0 );\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n\tvColor = vec3( 1.0 );\n#endif\n#ifdef USE_COLOR\n\tvColor *= color;\n#endif\n#ifdef USE_INSTANCING_COLOR\n\tvColor.xyz *= instanceColor.xyz;\n#endif\n#ifdef USE_BATCHING_COLOR\n\tvec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );\n\tvColor.xyz *= batchingColor.xyz;\n#endif',
    common: '#define PI 3.141592653589793\n#define PI2 6.283185307179586\n#define PI_HALF 1.5707963267948966\n#define RECIPROCAL_PI 0.3183098861837907\n#define RECIPROCAL_PI2 0.15915494309189535\n#define EPSILON 1e-6\n#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n#define whiteComplement( a ) ( 1.0 - saturate( a ) )\nfloat pow2( const in float x ) { return x*x; }\nvec3 pow2( const in vec3 x ) { return x*x; }\nfloat pow3( const in float x ) { return x*x*x; }\nfloat pow4( const in float x ) { float x2 = x*x; return x2*x2; }\nfloat max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }\nfloat average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }\nhighp float rand( const in vec2 uv ) {\n\tconst highp float a = 12.9898, b = 78.233, c = 43758.5453;\n\thighp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );\n\treturn fract( sin( sn ) * c );\n}\n#ifdef HIGH_PRECISION\n\tfloat precisionSafeLength( vec3 v ) { return length( v ); }\n#else\n\tfloat precisionSafeLength( vec3 v ) {\n\t\tfloat maxComponent = max3( abs( v ) );\n\t\treturn length( v / maxComponent ) * maxComponent;\n\t}\n#endif\nstruct IncidentLight {\n\tvec3 color;\n\tvec3 direction;\n\tbool visible;\n};\nstruct ReflectedLight {\n\tvec3 directDiffuse;\n\tvec3 directSpecular;\n\tvec3 indirectDiffuse;\n\tvec3 indirectSpecular;\n};\n#ifdef USE_ALPHAHASH\n\tvarying vec3 vPosition;\n#endif\nvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n}\nvec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {\n\treturn normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );\n}\nmat3 transposeMat3( const in mat3 m ) {\n\tmat3 tmp;\n\ttmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );\n\ttmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );\n\ttmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );\n\treturn tmp;\n}\nbool isPerspectiveMatrix( mat4 m ) {\n\treturn m[ 2 ][ 3 ] == - 1.0;\n}\nvec2 equirectUv( in vec3 dir ) {\n\tfloat u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;\n\tfloat v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;\n\treturn vec2( u, v );\n}\nvec3 BRDF_Lambert( const in vec3 diffuseColor ) {\n\treturn RECIPROCAL_PI * diffuseColor;\n}\nvec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {\n\tfloat fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n\treturn f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n}\nfloat F_Schlick( const in float f0, const in float f90, const in float dotVH ) {\n\tfloat fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n\treturn f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n} // validated',
    cube_uv_reflection_fragment: '#ifdef ENVMAP_TYPE_CUBE_UV\n\t#define cubeUV_minMipLevel 4.0\n\t#define cubeUV_minTileSize 16.0\n\tfloat getFace( vec3 direction ) {\n\t\tvec3 absDirection = abs( direction );\n\t\tfloat face = - 1.0;\n\t\tif ( absDirection.x > absDirection.z ) {\n\t\t\tif ( absDirection.x > absDirection.y )\n\t\t\t\tface = direction.x > 0.0 ? 0.0 : 3.0;\n\t\t\telse\n\t\t\t\tface = direction.y > 0.0 ? 1.0 : 4.0;\n\t\t} else {\n\t\t\tif ( absDirection.z > absDirection.y )\n\t\t\t\tface = direction.z > 0.0 ? 2.0 : 5.0;\n\t\t\telse\n\t\t\t\tface = direction.y > 0.0 ? 1.0 : 4.0;\n\t\t}\n\t\treturn face;\n\t}\n\tvec2 getUV( vec3 direction, float face ) {\n\t\tvec2 uv;\n\t\tif ( face == 0.0 ) {\n\t\t\tuv = vec2( direction.z, direction.y ) / abs( direction.x );\n\t\t} else if ( face == 1.0 ) {\n\t\t\tuv = vec2( - direction.x, - direction.z ) / abs( direction.y );\n\t\t} else if ( face == 2.0 ) {\n\t\t\tuv = vec2( - direction.x, direction.y ) / abs( direction.z );\n\t\t} else if ( face == 3.0 ) {\n\t\t\tuv = vec2( - direction.z, direction.y ) / abs( direction.x );\n\t\t} else if ( face == 4.0 ) {\n\t\t\tuv = vec2( - direction.x, direction.z ) / abs( direction.y );\n\t\t} else {\n\t\t\tuv = vec2( direction.x, direction.y ) / abs( direction.z );\n\t\t}\n\t\treturn 0.5 * ( uv + 1.0 );\n\t}\n\tvec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {\n\t\tfloat face = getFace( direction );\n\t\tfloat filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );\n\t\tmipInt = max( mipInt, cubeUV_minMipLevel );\n\t\tfloat faceSize = exp2( mipInt );\n\t\thighp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;\n\t\tif ( face > 2.0 ) {\n\t\t\tuv.y += faceSize;\n\t\t\tface -= 3.0;\n\t\t}\n\t\tuv.x += face * faceSize;\n\t\tuv.x += filterInt * 3.0 * cubeUV_minTileSize;\n\t\tuv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );\n\t\tuv.x *= CUBEUV_TEXEL_WIDTH;\n\t\tuv.y *= CUBEUV_TEXEL_HEIGHT;\n\t\t#ifdef texture2DGradEXT\n\t\t\treturn texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;\n\t\t#else\n\t\t\treturn texture2D( envMap, uv ).rgb;\n\t\t#endif\n\t}\n\t#define cubeUV_r0 1.0\n\t#define cubeUV_m0 - 2.0\n\t#define cubeUV_r1 0.8\n\t#define cubeUV_m1 - 1.0\n\t#define cubeUV_r4 0.4\n\t#define cubeUV_m4 2.0\n\t#define cubeUV_r5 0.305\n\t#define cubeUV_m5 3.0\n\t#define cubeUV_r6 0.21\n\t#define cubeUV_m6 4.0\n\tfloat roughnessToMip( float roughness ) {\n\t\tfloat mip = 0.0;\n\t\tif ( roughness >= cubeUV_r1 ) {\n\t\t\tmip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;\n\t\t} else if ( roughness >= cubeUV_r4 ) {\n\t\t\tmip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;\n\t\t} else if ( roughness >= cubeUV_r5 ) {\n\t\t\tmip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;\n\t\t} else if ( roughness >= cubeUV_r6 ) {\n\t\t\tmip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;\n\t\t} else {\n\t\t\tmip = - 2.0 * log2( 1.16 * roughness );\t\t}\n\t\treturn mip;\n\t}\n\tvec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {\n\t\tfloat mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );\n\t\tfloat mipF = fract( mip );\n\t\tfloat mipInt = floor( mip );\n\t\tvec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );\n\t\tif ( mipF == 0.0 ) {\n\t\t\treturn vec4( color0, 1.0 );\n\t\t} else {\n\t\t\tvec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );\n\t\t\treturn vec4( mix( color0, color1, mipF ), 1.0 );\n\t\t}\n\t}\n#endif',
    defaultnormal_vertex: 'vec3 transformedNormal = objectNormal;\n#ifdef USE_TANGENT\n\tvec3 transformedTangent = objectTangent;\n#endif\n#ifdef USE_BATCHING\n\tmat3 bm = mat3( batchingMatrix );\n\ttransformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );\n\ttransformedNormal = bm * transformedNormal;\n\t#ifdef USE_TANGENT\n\t\ttransformedTangent = bm * transformedTangent;\n\t#endif\n#endif\n#ifdef USE_INSTANCING\n\tmat3 im = mat3( instanceMatrix );\n\ttransformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );\n\ttransformedNormal = im * transformedNormal;\n\t#ifdef USE_TANGENT\n\t\ttransformedTangent = im * transformedTangent;\n\t#endif\n#endif\ntransformedNormal = normalMatrix * transformedNormal;\n#ifdef FLIP_SIDED\n\ttransformedNormal = - transformedNormal;\n#endif\n#ifdef USE_TANGENT\n\ttransformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;\n\t#ifdef FLIP_SIDED\n\t\ttransformedTangent = - transformedTangent;\n\t#endif\n#endif',
    displacementmap_pars_vertex: '#ifdef USE_DISPLACEMENTMAP\n\tuniform sampler2D displacementMap;\n\tuniform float displacementScale;\n\tuniform float displacementBias;\n#endif',
    displacementmap_vertex: '#ifdef USE_DISPLACEMENTMAP\n\ttransformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );\n#endif',
    emissivemap_fragment: '#ifdef USE_EMISSIVEMAP\n\tvec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );\n\t#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE\n\t\temissiveColor = sRGBTransferEOTF( emissiveColor );\n\t#endif\n\ttotalEmissiveRadiance *= emissiveColor.rgb;\n#endif',
    emissivemap_pars_fragment: '#ifdef USE_EMISSIVEMAP\n\tuniform sampler2D emissiveMap;\n#endif',
    colorspace_fragment: 'gl_FragColor = linearToOutputTexel( gl_FragColor );',
    colorspace_pars_fragment: 'vec4 LinearTransferOETF( in vec4 value ) {\n\treturn value;\n}\nvec4 sRGBTransferEOTF( in vec4 value ) {\n\treturn vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );\n}\nvec4 sRGBTransferOETF( in vec4 value ) {\n\treturn vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );\n}',
    envmap_fragment: '#ifdef USE_ENVMAP\n\t#ifdef ENV_WORLDPOS\n\t\tvec3 cameraToFrag;\n\t\tif ( isOrthographic ) {\n\t\t\tcameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n\t\t} else {\n\t\t\tcameraToFrag = normalize( vWorldPosition - cameraPosition );\n\t\t}\n\t\tvec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n\t\t#ifdef ENVMAP_MODE_REFLECTION\n\t\t\tvec3 reflectVec = reflect( cameraToFrag, worldNormal );\n\t\t#else\n\t\t\tvec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );\n\t\t#endif\n\t#else\n\t\tvec3 reflectVec = vReflect;\n\t#endif\n\t#ifdef ENVMAP_TYPE_CUBE\n\t\tvec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );\n\t#else\n\t\tvec4 envColor = vec4( 0.0 );\n\t#endif\n\t#ifdef ENVMAP_BLENDING_MULTIPLY\n\t\toutgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );\n\t#elif defined( ENVMAP_BLENDING_MIX )\n\t\toutgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );\n\t#elif defined( ENVMAP_BLENDING_ADD )\n\t\toutgoingLight += envColor.xyz * specularStrength * reflectivity;\n\t#endif\n#endif',
    envmap_common_pars_fragment: '#ifdef USE_ENVMAP\n\tuniform float envMapIntensity;\n\tuniform float flipEnvMap;\n\tuniform mat3 envMapRotation;\n\t#ifdef ENVMAP_TYPE_CUBE\n\t\tuniform samplerCube envMap;\n\t#else\n\t\tuniform sampler2D envMap;\n\t#endif\n\t\n#endif',
    envmap_pars_fragment: '#ifdef USE_ENVMAP\n\tuniform float reflectivity;\n\t#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n\t\t#define ENV_WORLDPOS\n\t#endif\n\t#ifdef ENV_WORLDPOS\n\t\tvarying vec3 vWorldPosition;\n\t\tuniform float refractionRatio;\n\t#else\n\t\tvarying vec3 vReflect;\n\t#endif\n#endif',
    envmap_pars_vertex: '#ifdef USE_ENVMAP\n\t#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n\t\t#define ENV_WORLDPOS\n\t#endif\n\t#ifdef ENV_WORLDPOS\n\t\t\n\t\tvarying vec3 vWorldPosition;\n\t#else\n\t\tvarying vec3 vReflect;\n\t\tuniform float refractionRatio;\n\t#endif\n#endif',
    envmap_physical_pars_fragment: '#ifdef USE_ENVMAP\n\tvec3 getIBLIrradiance( const in vec3 normal ) {\n\t\t#ifdef ENVMAP_TYPE_CUBE_UV\n\t\t\tvec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n\t\t\tvec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );\n\t\t\treturn PI * envMapColor.rgb * envMapIntensity;\n\t\t#else\n\t\t\treturn vec3( 0.0 );\n\t\t#endif\n\t}\n\tvec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {\n\t\t#ifdef ENVMAP_TYPE_CUBE_UV\n\t\t\tvec3 reflectVec = reflect( - viewDir, normal );\n\t\t\treflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );\n\t\t\treflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n\t\t\tvec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );\n\t\t\treturn envMapColor.rgb * envMapIntensity;\n\t\t#else\n\t\t\treturn vec3( 0.0 );\n\t\t#endif\n\t}\n\t#ifdef USE_ANISOTROPY\n\t\tvec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {\n\t\t\t#ifdef ENVMAP_TYPE_CUBE_UV\n\t\t\t\tvec3 bentNormal = cross( bitangent, viewDir );\n\t\t\t\tbentNormal = normalize( cross( bentNormal, bitangent ) );\n\t\t\t\tbentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );\n\t\t\t\treturn getIBLRadiance( viewDir, bentNormal, roughness );\n\t\t\t#else\n\t\t\t\treturn vec3( 0.0 );\n\t\t\t#endif\n\t\t}\n\t#endif\n#endif',
    envmap_vertex: '#ifdef USE_ENVMAP\n\t#ifdef ENV_WORLDPOS\n\t\tvWorldPosition = worldPosition.xyz;\n\t#else\n\t\tvec3 cameraToVertex;\n\t\tif ( isOrthographic ) {\n\t\t\tcameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n\t\t} else {\n\t\t\tcameraToVertex = normalize( worldPosition.xyz - cameraPosition );\n\t\t}\n\t\tvec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n\t\t#ifdef ENVMAP_MODE_REFLECTION\n\t\t\tvReflect = reflect( cameraToVertex, worldNormal );\n\t\t#else\n\t\t\tvReflect = refract( cameraToVertex, worldNormal, refractionRatio );\n\t\t#endif\n\t#endif\n#endif',
    fog_vertex: '#ifdef USE_FOG\n\tvFogDepth = - mvPosition.z;\n#endif',
    fog_pars_vertex: '#ifdef USE_FOG\n\tvarying float vFogDepth;\n#endif',
    fog_fragment: '#ifdef USE_FOG\n\t#ifdef FOG_EXP2\n\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );\n\t#else\n\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n\t#endif\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif',
    fog_pars_fragment: '#ifdef USE_FOG\n\tuniform vec3 fogColor;\n\tvarying float vFogDepth;\n\t#ifdef FOG_EXP2\n\t\tuniform float fogDensity;\n\t#else\n\t\tuniform float fogNear;\n\t\tuniform float fogFar;\n\t#endif\n#endif',
    gradientmap_pars_fragment: '#ifdef USE_GRADIENTMAP\n\tuniform sampler2D gradientMap;\n#endif\nvec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {\n\tfloat dotNL = dot( normal, lightDirection );\n\tvec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );\n\t#ifdef USE_GRADIENTMAP\n\t\treturn vec3( texture2D( gradientMap, coord ).r );\n\t#else\n\t\tvec2 fw = fwidth( coord ) * 0.5;\n\t\treturn mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );\n\t#endif\n}',
    lightmap_pars_fragment: '#ifdef USE_LIGHTMAP\n\tuniform sampler2D lightMap;\n\tuniform float lightMapIntensity;\n#endif',
    lights_lambert_fragment: 'LambertMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularStrength = specularStrength;',
    lights_lambert_pars_fragment: 'varying vec3 vViewPosition;\nstruct LambertMaterial {\n\tvec3 diffuseColor;\n\tfloat specularStrength;\n};\nvoid RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct\t\t\t\tRE_Direct_Lambert\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Lambert',
    lights_pars_begin: 'uniform bool receiveShadow;\nuniform vec3 ambientLightColor;\n#if defined( USE_LIGHT_PROBES )\n\tuniform vec3 lightProbe[ 9 ];\n#endif\nvec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {\n\tfloat x = normal.x, y = normal.y, z = normal.z;\n\tvec3 result = shCoefficients[ 0 ] * 0.886227;\n\tresult += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;\n\tresult += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;\n\tresult += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;\n\tresult += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;\n\tresult += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;\n\tresult += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );\n\tresult += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;\n\tresult += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );\n\treturn result;\n}\nvec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {\n\tvec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n\tvec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );\n\treturn irradiance;\n}\nvec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {\n\tvec3 irradiance = ambientLightColor;\n\treturn irradiance;\n}\nfloat getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n\tfloat distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );\n\tif ( cutoffDistance > 0.0 ) {\n\t\tdistanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );\n\t}\n\treturn distanceFalloff;\n}\nfloat getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {\n\treturn smoothstep( coneCosine, penumbraCosine, angleCosine );\n}\n#if NUM_DIR_LIGHTS > 0\n\tstruct DirectionalLight {\n\t\tvec3 direction;\n\t\tvec3 color;\n\t};\n\tuniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];\n\tvoid getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {\n\t\tlight.color = directionalLight.color;\n\t\tlight.direction = directionalLight.direction;\n\t\tlight.visible = true;\n\t}\n#endif\n#if NUM_POINT_LIGHTS > 0\n\tstruct PointLight {\n\t\tvec3 position;\n\t\tvec3 color;\n\t\tfloat distance;\n\t\tfloat decay;\n\t};\n\tuniform PointLight pointLights[ NUM_POINT_LIGHTS ];\n\tvoid getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\n\t\tvec3 lVector = pointLight.position - geometryPosition;\n\t\tlight.direction = normalize( lVector );\n\t\tfloat lightDistance = length( lVector );\n\t\tlight.color = pointLight.color;\n\t\tlight.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n\t\tlight.visible = ( light.color != vec3( 0.0 ) );\n\t}\n#endif\n#if NUM_SPOT_LIGHTS > 0\n\tstruct SpotLight {\n\t\tvec3 position;\n\t\tvec3 direction;\n\t\tvec3 color;\n\t\tfloat distance;\n\t\tfloat decay;\n\t\tfloat coneCos;\n\t\tfloat penumbraCos;\n\t};\n\tuniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];\n\tvoid getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {\n\t\tvec3 lVector = spotLight.position - geometryPosition;\n\t\tlight.direction = normalize( lVector );\n\t\tfloat angleCos = dot( light.direction, spotLight.direction );\n\t\tfloat spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );\n\t\tif ( spotAttenuation > 0.0 ) {\n\t\t\tfloat lightDistance = length( lVector );\n\t\t\tlight.color = spotLight.color * spotAttenuation;\n\t\t\tlight.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );\n\t\t\tlight.visible = ( light.color != vec3( 0.0 ) );\n\t\t} else {\n\t\t\tlight.color = vec3( 0.0 );\n\t\t\tlight.visible = false;\n\t\t}\n\t}\n#endif\n#if NUM_RECT_AREA_LIGHTS > 0\n\tstruct RectAreaLight {\n\t\tvec3 color;\n\t\tvec3 position;\n\t\tvec3 halfWidth;\n\t\tvec3 halfHeight;\n\t};\n\tuniform sampler2D ltc_1;\tuniform sampler2D ltc_2;\n\tuniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];\n#endif\n#if NUM_HEMI_LIGHTS > 0\n\tstruct HemisphereLight {\n\t\tvec3 direction;\n\t\tvec3 skyColor;\n\t\tvec3 groundColor;\n\t};\n\tuniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];\n\tvec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {\n\t\tfloat dotNL = dot( normal, hemiLight.direction );\n\t\tfloat hemiDiffuseWeight = 0.5 * dotNL + 0.5;\n\t\tvec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );\n\t\treturn irradiance;\n\t}\n#endif',
    lights_toon_fragment: 'ToonMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;',
    lights_toon_pars_fragment: 'varying vec3 vViewPosition;\nstruct ToonMaterial {\n\tvec3 diffuseColor;\n};\nvoid RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n\tvec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct\t\t\t\tRE_Direct_Toon\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Toon',
    lights_phong_fragment: 'BlinnPhongMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularColor = specular;\nmaterial.specularShininess = shininess;\nmaterial.specularStrength = specularStrength;',
    lights_phong_pars_fragment: 'varying vec3 vViewPosition;\nstruct BlinnPhongMaterial {\n\tvec3 diffuseColor;\n\tvec3 specularColor;\n\tfloat specularShininess;\n\tfloat specularStrength;\n};\nvoid RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\treflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;\n}\nvoid RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n#define RE_Direct\t\t\t\tRE_Direct_BlinnPhong\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_BlinnPhong',
    lights_physical_fragment: 'PhysicalMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );\nvec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );\nfloat geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );\nmaterial.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;\nmaterial.roughness = min( material.roughness, 1.0 );\n#ifdef IOR\n\tmaterial.ior = ior;\n\t#ifdef USE_SPECULAR\n\t\tfloat specularIntensityFactor = specularIntensity;\n\t\tvec3 specularColorFactor = specularColor;\n\t\t#ifdef USE_SPECULAR_COLORMAP\n\t\t\tspecularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;\n\t\t#endif\n\t\t#ifdef USE_SPECULAR_INTENSITYMAP\n\t\t\tspecularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;\n\t\t#endif\n\t\tmaterial.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );\n\t#else\n\t\tfloat specularIntensityFactor = 1.0;\n\t\tvec3 specularColorFactor = vec3( 1.0 );\n\t\tmaterial.specularF90 = 1.0;\n\t#endif\n\tmaterial.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );\n#else\n\tmaterial.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );\n\tmaterial.specularF90 = 1.0;\n#endif\n#ifdef USE_CLEARCOAT\n\tmaterial.clearcoat = clearcoat;\n\tmaterial.clearcoatRoughness = clearcoatRoughness;\n\tmaterial.clearcoatF0 = vec3( 0.04 );\n\tmaterial.clearcoatF90 = 1.0;\n\t#ifdef USE_CLEARCOATMAP\n\t\tmaterial.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;\n\t#endif\n\t#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\t\tmaterial.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;\n\t#endif\n\tmaterial.clearcoat = saturate( material.clearcoat );\tmaterial.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );\n\tmaterial.clearcoatRoughness += geometryRoughness;\n\tmaterial.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );\n#endif\n#ifdef USE_DISPERSION\n\tmaterial.dispersion = dispersion;\n#endif\n#ifdef USE_IRIDESCENCE\n\tmaterial.iridescence = iridescence;\n\tmaterial.iridescenceIOR = iridescenceIOR;\n\t#ifdef USE_IRIDESCENCEMAP\n\t\tmaterial.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;\n\t#endif\n\t#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\t\tmaterial.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;\n\t#else\n\t\tmaterial.iridescenceThickness = iridescenceThicknessMaximum;\n\t#endif\n#endif\n#ifdef USE_SHEEN\n\tmaterial.sheenColor = sheenColor;\n\t#ifdef USE_SHEEN_COLORMAP\n\t\tmaterial.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;\n\t#endif\n\tmaterial.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );\n\t#ifdef USE_SHEEN_ROUGHNESSMAP\n\t\tmaterial.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;\n\t#endif\n#endif\n#ifdef USE_ANISOTROPY\n\t#ifdef USE_ANISOTROPYMAP\n\t\tmat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );\n\t\tvec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;\n\t\tvec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;\n\t#else\n\t\tvec2 anisotropyV = anisotropyVector;\n\t#endif\n\tmaterial.anisotropy = length( anisotropyV );\n\tif( material.anisotropy == 0.0 ) {\n\t\tanisotropyV = vec2( 1.0, 0.0 );\n\t} else {\n\t\tanisotropyV /= material.anisotropy;\n\t\tmaterial.anisotropy = saturate( material.anisotropy );\n\t}\n\tmaterial.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );\n\tmaterial.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;\n\tmaterial.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;\n#endif',
    lights_physical_pars_fragment: 'struct PhysicalMaterial {\n\tvec3 diffuseColor;\n\tfloat roughness;\n\tvec3 specularColor;\n\tfloat specularF90;\n\tfloat dispersion;\n\t#ifdef USE_CLEARCOAT\n\t\tfloat clearcoat;\n\t\tfloat clearcoatRoughness;\n\t\tvec3 clearcoatF0;\n\t\tfloat clearcoatF90;\n\t#endif\n\t#ifdef USE_IRIDESCENCE\n\t\tfloat iridescence;\n\t\tfloat iridescenceIOR;\n\t\tfloat iridescenceThickness;\n\t\tvec3 iridescenceFresnel;\n\t\tvec3 iridescenceF0;\n\t#endif\n\t#ifdef USE_SHEEN\n\t\tvec3 sheenColor;\n\t\tfloat sheenRoughness;\n\t#endif\n\t#ifdef IOR\n\t\tfloat ior;\n\t#endif\n\t#ifdef USE_TRANSMISSION\n\t\tfloat transmission;\n\t\tfloat transmissionAlpha;\n\t\tfloat thickness;\n\t\tfloat attenuationDistance;\n\t\tvec3 attenuationColor;\n\t#endif\n\t#ifdef USE_ANISOTROPY\n\t\tfloat anisotropy;\n\t\tfloat alphaT;\n\t\tvec3 anisotropyT;\n\t\tvec3 anisotropyB;\n\t#endif\n};\nvec3 clearcoatSpecularDirect = vec3( 0.0 );\nvec3 clearcoatSpecularIndirect = vec3( 0.0 );\nvec3 sheenSpecularDirect = vec3( 0.0 );\nvec3 sheenSpecularIndirect = vec3(0.0 );\nvec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {\n    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );\n    float x2 = x * x;\n    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );\n    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );\n}\nfloat V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {\n\tfloat a2 = pow2( alpha );\n\tfloat gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );\n\tfloat gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );\n\treturn 0.5 / max( gv + gl, EPSILON );\n}\nfloat D_GGX( const in float alpha, const in float dotNH ) {\n\tfloat a2 = pow2( alpha );\n\tfloat denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;\n\treturn RECIPROCAL_PI * a2 / pow2( denom );\n}\n#ifdef USE_ANISOTROPY\n\tfloat V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {\n\t\tfloat gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );\n\t\tfloat gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );\n\t\tfloat v = 0.5 / ( gv + gl );\n\t\treturn saturate(v);\n\t}\n\tfloat D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {\n\t\tfloat a2 = alphaT * alphaB;\n\t\thighp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );\n\t\thighp float v2 = dot( v, v );\n\t\tfloat w2 = a2 / v2;\n\t\treturn RECIPROCAL_PI * a2 * pow2 ( w2 );\n\t}\n#endif\n#ifdef USE_CLEARCOAT\n\tvec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {\n\t\tvec3 f0 = material.clearcoatF0;\n\t\tfloat f90 = material.clearcoatF90;\n\t\tfloat roughness = material.clearcoatRoughness;\n\t\tfloat alpha = pow2( roughness );\n\t\tvec3 halfDir = normalize( lightDir + viewDir );\n\t\tfloat dotNL = saturate( dot( normal, lightDir ) );\n\t\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\t\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\t\tfloat dotVH = saturate( dot( viewDir, halfDir ) );\n\t\tvec3 F = F_Schlick( f0, f90, dotVH );\n\t\tfloat V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n\t\tfloat D = D_GGX( alpha, dotNH );\n\t\treturn F * ( V * D );\n\t}\n#endif\nvec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {\n\tvec3 f0 = material.specularColor;\n\tfloat f90 = material.specularF90;\n\tfloat roughness = material.roughness;\n\tfloat alpha = pow2( roughness );\n\tvec3 halfDir = normalize( lightDir + viewDir );\n\tfloat dotNL = saturate( dot( normal, lightDir ) );\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\tfloat dotVH = saturate( dot( viewDir, halfDir ) );\n\tvec3 F = F_Schlick( f0, f90, dotVH );\n\t#ifdef USE_IRIDESCENCE\n\t\tF = mix( F, material.iridescenceFresnel, material.iridescence );\n\t#endif\n\t#ifdef USE_ANISOTROPY\n\t\tfloat dotTL = dot( material.anisotropyT, lightDir );\n\t\tfloat dotTV = dot( material.anisotropyT, viewDir );\n\t\tfloat dotTH = dot( material.anisotropyT, halfDir );\n\t\tfloat dotBL = dot( material.anisotropyB, lightDir );\n\t\tfloat dotBV = dot( material.anisotropyB, viewDir );\n\t\tfloat dotBH = dot( material.anisotropyB, halfDir );\n\t\tfloat V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );\n\t\tfloat D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );\n\t#else\n\t\tfloat V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n\t\tfloat D = D_GGX( alpha, dotNH );\n\t#endif\n\treturn F * ( V * D );\n}\nvec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {\n\tconst float LUT_SIZE = 64.0;\n\tconst float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;\n\tconst float LUT_BIAS = 0.5 / LUT_SIZE;\n\tfloat dotNV = saturate( dot( N, V ) );\n\tvec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );\n\tuv = uv * LUT_SCALE + LUT_BIAS;\n\treturn uv;\n}\nfloat LTC_ClippedSphereFormFactor( const in vec3 f ) {\n\tfloat l = length( f );\n\treturn max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );\n}\nvec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {\n\tfloat x = dot( v1, v2 );\n\tfloat y = abs( x );\n\tfloat a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;\n\tfloat b = 3.4175940 + ( 4.1616724 + y ) * y;\n\tfloat v = a / b;\n\tfloat theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;\n\treturn cross( v1, v2 ) * theta_sintheta;\n}\nvec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {\n\tvec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];\n\tvec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];\n\tvec3 lightNormal = cross( v1, v2 );\n\tif( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );\n\tvec3 T1, T2;\n\tT1 = normalize( V - N * dot( V, N ) );\n\tT2 = - cross( N, T1 );\n\tmat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );\n\tvec3 coords[ 4 ];\n\tcoords[ 0 ] = mat * ( rectCoords[ 0 ] - P );\n\tcoords[ 1 ] = mat * ( rectCoords[ 1 ] - P );\n\tcoords[ 2 ] = mat * ( rectCoords[ 2 ] - P );\n\tcoords[ 3 ] = mat * ( rectCoords[ 3 ] - P );\n\tcoords[ 0 ] = normalize( coords[ 0 ] );\n\tcoords[ 1 ] = normalize( coords[ 1 ] );\n\tcoords[ 2 ] = normalize( coords[ 2 ] );\n\tcoords[ 3 ] = normalize( coords[ 3 ] );\n\tvec3 vectorFormFactor = vec3( 0.0 );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );\n\tfloat result = LTC_ClippedSphereFormFactor( vectorFormFactor );\n\treturn vec3( result );\n}\n#if defined( USE_SHEEN )\nfloat D_Charlie( float roughness, float dotNH ) {\n\tfloat alpha = pow2( roughness );\n\tfloat invAlpha = 1.0 / alpha;\n\tfloat cos2h = dotNH * dotNH;\n\tfloat sin2h = max( 1.0 - cos2h, 0.0078125 );\n\treturn ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );\n}\nfloat V_Neubelt( float dotNV, float dotNL ) {\n\treturn saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );\n}\nvec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {\n\tvec3 halfDir = normalize( lightDir + viewDir );\n\tfloat dotNL = saturate( dot( normal, lightDir ) );\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\tfloat D = D_Charlie( sheenRoughness, dotNH );\n\tfloat V = V_Neubelt( dotNV, dotNL );\n\treturn sheenColor * ( D * V );\n}\n#endif\nfloat IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\tfloat r2 = roughness * roughness;\n\tfloat a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;\n\tfloat b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;\n\tfloat DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );\n\treturn saturate( DG * RECIPROCAL_PI );\n}\nvec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\tconst vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );\n\tconst vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );\n\tvec4 r = roughness * c0 + c1;\n\tfloat a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;\n\tvec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;\n\treturn fab;\n}\nvec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {\n\tvec2 fab = DFGApprox( normal, viewDir, roughness );\n\treturn specularColor * fab.x + specularF90 * fab.y;\n}\n#ifdef USE_IRIDESCENCE\nvoid computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#else\nvoid computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#endif\n\tvec2 fab = DFGApprox( normal, viewDir, roughness );\n\t#ifdef USE_IRIDESCENCE\n\t\tvec3 Fr = mix( specularColor, iridescenceF0, iridescence );\n\t#else\n\t\tvec3 Fr = specularColor;\n\t#endif\n\tvec3 FssEss = Fr * fab.x + specularF90 * fab.y;\n\tfloat Ess = fab.x + fab.y;\n\tfloat Ems = 1.0 - Ess;\n\tvec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;\tvec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );\n\tsingleScatter += FssEss;\n\tmultiScatter += Fms * Ems;\n}\n#if NUM_RECT_AREA_LIGHTS > 0\n\tvoid RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n\t\tvec3 normal = geometryNormal;\n\t\tvec3 viewDir = geometryViewDir;\n\t\tvec3 position = geometryPosition;\n\t\tvec3 lightPos = rectAreaLight.position;\n\t\tvec3 halfWidth = rectAreaLight.halfWidth;\n\t\tvec3 halfHeight = rectAreaLight.halfHeight;\n\t\tvec3 lightColor = rectAreaLight.color;\n\t\tfloat roughness = material.roughness;\n\t\tvec3 rectCoords[ 4 ];\n\t\trectCoords[ 0 ] = lightPos + halfWidth - halfHeight;\t\trectCoords[ 1 ] = lightPos - halfWidth - halfHeight;\n\t\trectCoords[ 2 ] = lightPos - halfWidth + halfHeight;\n\t\trectCoords[ 3 ] = lightPos + halfWidth + halfHeight;\n\t\tvec2 uv = LTC_Uv( normal, viewDir, roughness );\n\t\tvec4 t1 = texture2D( ltc_1, uv );\n\t\tvec4 t2 = texture2D( ltc_2, uv );\n\t\tmat3 mInv = mat3(\n\t\t\tvec3( t1.x, 0, t1.y ),\n\t\t\tvec3(    0, 1,    0 ),\n\t\t\tvec3( t1.z, 0, t1.w )\n\t\t);\n\t\tvec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );\n\t\treflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );\n\t\treflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );\n\t}\n#endif\nvoid RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;\n\t#ifdef USE_CLEARCOAT\n\t\tfloat dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );\n\t\tvec3 ccIrradiance = dotNLcc * directLight.color;\n\t\tclearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );\n\t#endif\n\t#ifdef USE_SHEEN\n\t\tsheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );\n\t#endif\n\treflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\nvoid RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {\n\t#ifdef USE_CLEARCOAT\n\t\tclearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );\n\t#endif\n\t#ifdef USE_SHEEN\n\t\tsheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n\t#endif\n\tvec3 singleScattering = vec3( 0.0 );\n\tvec3 multiScattering = vec3( 0.0 );\n\tvec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;\n\t#ifdef USE_IRIDESCENCE\n\t\tcomputeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );\n\t#else\n\t\tcomputeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );\n\t#endif\n\tvec3 totalScattering = singleScattering + multiScattering;\n\tvec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );\n\treflectedLight.indirectSpecular += radiance * singleScattering;\n\treflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;\n\treflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;\n}\n#define RE_Direct\t\t\t\tRE_Direct_Physical\n#define RE_Direct_RectArea\t\tRE_Direct_RectArea_Physical\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Physical\n#define RE_IndirectSpecular\t\tRE_IndirectSpecular_Physical\nfloat computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {\n\treturn saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );\n}',
    lights_fragment_begin: '\nvec3 geometryPosition = - vViewPosition;\nvec3 geometryNormal = normal;\nvec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );\nvec3 geometryClearcoatNormal = vec3( 0.0 );\n#ifdef USE_CLEARCOAT\n\tgeometryClearcoatNormal = clearcoatNormal;\n#endif\n#ifdef USE_IRIDESCENCE\n\tfloat dotNVi = saturate( dot( normal, geometryViewDir ) );\n\tif ( material.iridescenceThickness == 0.0 ) {\n\t\tmaterial.iridescence = 0.0;\n\t} else {\n\t\tmaterial.iridescence = saturate( material.iridescence );\n\t}\n\tif ( material.iridescence > 0.0 ) {\n\t\tmaterial.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );\n\t\tmaterial.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );\n\t}\n#endif\nIncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\n\tPointLight pointLight;\n\t#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0\n\tPointLightShadow pointLightShadow;\n\t#endif\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {\n\t\tpointLight = pointLights[ i ];\n\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )\n\t\tpointLightShadow = pointLightShadows[ i ];\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;\n\t\t#endif\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )\n\tSpotLight spotLight;\n\tvec4 spotColor;\n\tvec3 spotLightCoord;\n\tbool inSpotLightMap;\n\t#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n\tSpotLightShadow spotLightShadow;\n\t#endif\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {\n\t\tspotLight = spotLights[ i ];\n\t\tgetSpotLightInfo( spotLight, geometryPosition, directLight );\n\t\t#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n\t\t#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX\n\t\t#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n\t\t#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS\n\t\t#else\n\t\t#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n\t\t#endif\n\t\t#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )\n\t\t\tspotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;\n\t\t\tinSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );\n\t\t\tspotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );\n\t\t\tdirectLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;\n\t\t#endif\n\t\t#undef SPOT_LIGHT_MAP_INDEX\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n\t\tspotLightShadow = spotLightShadows[ i ];\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n\t\t#endif\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\n\tDirectionalLight directionalLight;\n\t#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n\tDirectionalLightShadow directionalLightShadow;\n\t#endif\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {\n\t\tdirectionalLight = directionalLights[ i ];\n\t\tgetDirectionalLightInfo( directionalLight, directLight );\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectionalLightShadow = directionalLightShadows[ i ];\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\t#endif\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )\n\tRectAreaLight rectAreaLight;\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {\n\t\trectAreaLight = rectAreaLights[ i ];\n\t\tRE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if defined( RE_IndirectDiffuse )\n\tvec3 iblIrradiance = vec3( 0.0 );\n\tvec3 irradiance = getAmbientLightIrradiance( ambientLightColor );\n\t#if defined( USE_LIGHT_PROBES )\n\t\tirradiance += getLightProbeIrradiance( lightProbe, geometryNormal );\n\t#endif\n\t#if ( NUM_HEMI_LIGHTS > 0 )\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {\n\t\t\tirradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );\n\t\t}\n\t\t#pragma unroll_loop_end\n\t#endif\n#endif\n#if defined( RE_IndirectSpecular )\n\tvec3 radiance = vec3( 0.0 );\n\tvec3 clearcoatRadiance = vec3( 0.0 );\n#endif',
    lights_fragment_maps: '#if defined( RE_IndirectDiffuse )\n\t#ifdef USE_LIGHTMAP\n\t\tvec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n\t\tvec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;\n\t\tirradiance += lightMapIrradiance;\n\t#endif\n\t#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )\n\t\tiblIrradiance += getIBLIrradiance( geometryNormal );\n\t#endif\n#endif\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\n\t#ifdef USE_ANISOTROPY\n\t\tradiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );\n\t#else\n\t\tradiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );\n\t#endif\n\t#ifdef USE_CLEARCOAT\n\t\tclearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n\t#endif\n#endif',
    lights_fragment_end: '#if defined( RE_IndirectDiffuse )\n\tRE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif\n#if defined( RE_IndirectSpecular )\n\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif',
    logdepthbuf_fragment: '#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )\n\tgl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;\n#endif',
    logdepthbuf_pars_fragment: '#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )\n\tuniform float logDepthBufFC;\n\tvarying float vFragDepth;\n\tvarying float vIsPerspective;\n#endif',
    logdepthbuf_pars_vertex: '#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n\tvarying float vFragDepth;\n\tvarying float vIsPerspective;\n#endif',
    logdepthbuf_vertex: '#ifdef USE_LOGARITHMIC_DEPTH_BUFFER\n\tvFragDepth = 1.0 + gl_Position.w;\n\tvIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );\n#endif',
    map_fragment: '#ifdef USE_MAP\n\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );\n\t#ifdef DECODE_VIDEO_TEXTURE\n\t\tsampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );\n\t#endif\n\tdiffuseColor *= sampledDiffuseColor;\n#endif',
    map_pars_fragment: '#ifdef USE_MAP\n\tuniform sampler2D map;\n#endif',
    map_particle_fragment: '#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n\t#if defined( USE_POINTS_UV )\n\t\tvec2 uv = vUv;\n\t#else\n\t\tvec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;\n\t#endif\n#endif\n#ifdef USE_MAP\n\tdiffuseColor *= texture2D( map, uv );\n#endif\n#ifdef USE_ALPHAMAP\n\tdiffuseColor.a *= texture2D( alphaMap, uv ).g;\n#endif',
    map_particle_pars_fragment: '#if defined( USE_POINTS_UV )\n\tvarying vec2 vUv;\n#else\n\t#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n\t\tuniform mat3 uvTransform;\n\t#endif\n#endif\n#ifdef USE_MAP\n\tuniform sampler2D map;\n#endif\n#ifdef USE_ALPHAMAP\n\tuniform sampler2D alphaMap;\n#endif',
    metalnessmap_fragment: 'float metalnessFactor = metalness;\n#ifdef USE_METALNESSMAP\n\tvec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );\n\tmetalnessFactor *= texelMetalness.b;\n#endif',
    metalnessmap_pars_fragment: '#ifdef USE_METALNESSMAP\n\tuniform sampler2D metalnessMap;\n#endif',
    morphinstance_vertex: '#ifdef USE_INSTANCING_MORPH\n\tfloat morphTargetInfluences[ MORPHTARGETS_COUNT ];\n\tfloat morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\t\tmorphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;\n\t}\n#endif',
    morphcolor_vertex: '#if defined( USE_MORPHCOLORS )\n\tvColor *= morphTargetBaseInfluence;\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\t\t#if defined( USE_COLOR_ALPHA )\n\t\t\tif ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];\n\t\t#elif defined( USE_COLOR )\n\t\t\tif ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];\n\t\t#endif\n\t}\n#endif',
    morphnormal_vertex: '#ifdef USE_MORPHNORMALS\n\tobjectNormal *= morphTargetBaseInfluence;\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\t\tif ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];\n\t}\n#endif',
    morphtarget_pars_vertex: '#ifdef USE_MORPHTARGETS\n\t#ifndef USE_INSTANCING_MORPH\n\t\tuniform float morphTargetBaseInfluence;\n\t\tuniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n\t#endif\n\tuniform sampler2DArray morphTargetsTexture;\n\tuniform ivec2 morphTargetsTextureSize;\n\tvec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {\n\t\tint texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;\n\t\tint y = texelIndex / morphTargetsTextureSize.x;\n\t\tint x = texelIndex - y * morphTargetsTextureSize.x;\n\t\tivec3 morphUV = ivec3( x, y, morphTargetIndex );\n\t\treturn texelFetch( morphTargetsTexture, morphUV, 0 );\n\t}\n#endif',
    morphtarget_vertex: '#ifdef USE_MORPHTARGETS\n\ttransformed *= morphTargetBaseInfluence;\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\t\tif ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];\n\t}\n#endif',
    normal_fragment_begin: 'float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;\n#ifdef FLAT_SHADED\n\tvec3 fdx = dFdx( vViewPosition );\n\tvec3 fdy = dFdy( vViewPosition );\n\tvec3 normal = normalize( cross( fdx, fdy ) );\n#else\n\tvec3 normal = normalize( vNormal );\n\t#ifdef DOUBLE_SIDED\n\t\tnormal *= faceDirection;\n\t#endif\n#endif\n#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )\n\t#ifdef USE_TANGENT\n\t\tmat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n\t#else\n\t\tmat3 tbn = getTangentFrame( - vViewPosition, normal,\n\t\t#if defined( USE_NORMALMAP )\n\t\t\tvNormalMapUv\n\t\t#elif defined( USE_CLEARCOAT_NORMALMAP )\n\t\t\tvClearcoatNormalMapUv\n\t\t#else\n\t\t\tvUv\n\t\t#endif\n\t\t);\n\t#endif\n\t#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n\t\ttbn[0] *= faceDirection;\n\t\ttbn[1] *= faceDirection;\n\t#endif\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\t#ifdef USE_TANGENT\n\t\tmat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n\t#else\n\t\tmat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );\n\t#endif\n\t#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n\t\ttbn2[0] *= faceDirection;\n\t\ttbn2[1] *= faceDirection;\n\t#endif\n#endif\nvec3 nonPerturbedNormal = normal;',
    normal_fragment_maps: '#ifdef USE_NORMALMAP_OBJECTSPACE\n\tnormal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n\t#ifdef FLIP_SIDED\n\t\tnormal = - normal;\n\t#endif\n\t#ifdef DOUBLE_SIDED\n\t\tnormal = normal * faceDirection;\n\t#endif\n\tnormal = normalize( normalMatrix * normal );\n#elif defined( USE_NORMALMAP_TANGENTSPACE )\n\tvec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n\tmapN.xy *= normalScale;\n\tnormal = normalize( tbn * mapN );\n#elif defined( USE_BUMPMAP )\n\tnormal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );\n#endif',
    normal_pars_fragment: '#ifndef FLAT_SHADED\n\tvarying vec3 vNormal;\n\t#ifdef USE_TANGENT\n\t\tvarying vec3 vTangent;\n\t\tvarying vec3 vBitangent;\n\t#endif\n#endif',
    normal_pars_vertex: '#ifndef FLAT_SHADED\n\tvarying vec3 vNormal;\n\t#ifdef USE_TANGENT\n\t\tvarying vec3 vTangent;\n\t\tvarying vec3 vBitangent;\n\t#endif\n#endif',
    normal_vertex: '#ifndef FLAT_SHADED\n\tvNormal = normalize( transformedNormal );\n\t#ifdef USE_TANGENT\n\t\tvTangent = normalize( transformedTangent );\n\t\tvBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );\n\t#endif\n#endif',
    normalmap_pars_fragment: '#ifdef USE_NORMALMAP\n\tuniform sampler2D normalMap;\n\tuniform vec2 normalScale;\n#endif\n#ifdef USE_NORMALMAP_OBJECTSPACE\n\tuniform mat3 normalMatrix;\n#endif\n#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )\n\tmat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {\n\t\tvec3 q0 = dFdx( eye_pos.xyz );\n\t\tvec3 q1 = dFdy( eye_pos.xyz );\n\t\tvec2 st0 = dFdx( uv.st );\n\t\tvec2 st1 = dFdy( uv.st );\n\t\tvec3 N = surf_norm;\n\t\tvec3 q1perp = cross( q1, N );\n\t\tvec3 q0perp = cross( N, q0 );\n\t\tvec3 T = q1perp * st0.x + q0perp * st1.x;\n\t\tvec3 B = q1perp * st0.y + q0perp * st1.y;\n\t\tfloat det = max( dot( T, T ), dot( B, B ) );\n\t\tfloat scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );\n\t\treturn mat3( T * scale, B * scale, N );\n\t}\n#endif',
    clearcoat_normal_fragment_begin: '#ifdef USE_CLEARCOAT\n\tvec3 clearcoatNormal = nonPerturbedNormal;\n#endif',
    clearcoat_normal_fragment_maps: '#ifdef USE_CLEARCOAT_NORMALMAP\n\tvec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;\n\tclearcoatMapN.xy *= clearcoatNormalScale;\n\tclearcoatNormal = normalize( tbn2 * clearcoatMapN );\n#endif',
    clearcoat_pars_fragment: '#ifdef USE_CLEARCOATMAP\n\tuniform sampler2D clearcoatMap;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\tuniform sampler2D clearcoatNormalMap;\n\tuniform vec2 clearcoatNormalScale;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\tuniform sampler2D clearcoatRoughnessMap;\n#endif',
    iridescence_pars_fragment: '#ifdef USE_IRIDESCENCEMAP\n\tuniform sampler2D iridescenceMap;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\tuniform sampler2D iridescenceThicknessMap;\n#endif',
    opaque_fragment: '#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= material.transmissionAlpha;\n#endif\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );',
    packing: 'vec3 packNormalToRGB( const in vec3 normal ) {\n\treturn normalize( normal ) * 0.5 + 0.5;\n}\nvec3 unpackRGBToNormal( const in vec3 rgb ) {\n\treturn 2.0 * rgb.xyz - 1.0;\n}\nconst float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;\nconst float Inv255 = 1. / 255.;\nconst vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );\nconst vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );\nconst vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );\nconst vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );\nvec4 packDepthToRGBA( const in float v ) {\n\tif( v <= 0.0 )\n\t\treturn vec4( 0., 0., 0., 0. );\n\tif( v >= 1.0 )\n\t\treturn vec4( 1., 1., 1., 1. );\n\tfloat vuf;\n\tfloat af = modf( v * PackFactors.a, vuf );\n\tfloat bf = modf( vuf * ShiftRight8, vuf );\n\tfloat gf = modf( vuf * ShiftRight8, vuf );\n\treturn vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );\n}\nvec3 packDepthToRGB( const in float v ) {\n\tif( v <= 0.0 )\n\t\treturn vec3( 0., 0., 0. );\n\tif( v >= 1.0 )\n\t\treturn vec3( 1., 1., 1. );\n\tfloat vuf;\n\tfloat bf = modf( v * PackFactors.b, vuf );\n\tfloat gf = modf( vuf * ShiftRight8, vuf );\n\treturn vec3( vuf * Inv255, gf * PackUpscale, bf );\n}\nvec2 packDepthToRG( const in float v ) {\n\tif( v <= 0.0 )\n\t\treturn vec2( 0., 0. );\n\tif( v >= 1.0 )\n\t\treturn vec2( 1., 1. );\n\tfloat vuf;\n\tfloat gf = modf( v * 256., vuf );\n\treturn vec2( vuf * Inv255, gf );\n}\nfloat unpackRGBAToDepth( const in vec4 v ) {\n\treturn dot( v, UnpackFactors4 );\n}\nfloat unpackRGBToDepth( const in vec3 v ) {\n\treturn dot( v, UnpackFactors3 );\n}\nfloat unpackRGToDepth( const in vec2 v ) {\n\treturn v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;\n}\nvec4 pack2HalfToRGBA( const in vec2 v ) {\n\tvec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );\n\treturn vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );\n}\nvec2 unpackRGBATo2Half( const in vec4 v ) {\n\treturn vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );\n}\nfloat viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {\n\treturn ( viewZ + near ) / ( near - far );\n}\nfloat orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {\n\treturn depth * ( near - far ) - near;\n}\nfloat viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {\n\treturn ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );\n}\nfloat perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {\n\treturn ( near * far ) / ( ( far - near ) * depth - far );\n}',
    premultiplied_alpha_fragment: '#ifdef PREMULTIPLIED_ALPHA\n\tgl_FragColor.rgb *= gl_FragColor.a;\n#endif',
    project_vertex: 'vec4 mvPosition = vec4( transformed, 1.0 );\n#ifdef USE_BATCHING\n\tmvPosition = batchingMatrix * mvPosition;\n#endif\n#ifdef USE_INSTANCING\n\tmvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;',
    dithering_fragment: '#ifdef DITHERING\n\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );\n#endif',
    dithering_pars_fragment: '#ifdef DITHERING\n\tvec3 dithering( vec3 color ) {\n\t\tfloat grid_position = rand( gl_FragCoord.xy );\n\t\tvec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );\n\t\tdither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );\n\t\treturn color + dither_shift_RGB;\n\t}\n#endif',
    roughnessmap_fragment: 'float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\n\tvec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );\n\troughnessFactor *= texelRoughness.g;\n#endif',
    roughnessmap_pars_fragment: '#ifdef USE_ROUGHNESSMAP\n\tuniform sampler2D roughnessMap;\n#endif',
    shadowmap_pars_fragment: '#if NUM_SPOT_LIGHT_COORDS > 0\n\tvarying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#if NUM_SPOT_LIGHT_MAPS > 0\n\tuniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];\n#endif\n#ifdef USE_SHADOWMAP\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\t\tuniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n\t\tvarying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n\t\tstruct DirectionalLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\t\tuniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n\t#endif\n\t#if NUM_SPOT_LIGHT_SHADOWS > 0\n\t\tuniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];\n\t\tstruct SpotLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\t\tuniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n\t#endif\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\t\tuniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];\n\t\tvarying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n\t\tstruct PointLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t\tfloat shadowCameraNear;\n\t\t\tfloat shadowCameraFar;\n\t\t};\n\t\tuniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n\t#endif\n\tfloat texture2DCompare( sampler2D depths, vec2 uv, float compare ) {\n\t\tfloat depth = unpackRGBAToDepth( texture2D( depths, uv ) );\n\t\t#ifdef USE_REVERSED_DEPTH_BUFFER\n\t\t\treturn step( depth, compare );\n\t\t#else\n\t\t\treturn step( compare, depth );\n\t\t#endif\n\t}\n\tvec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {\n\t\treturn unpackRGBATo2Half( texture2D( shadow, uv ) );\n\t}\n\tfloat VSMShadow( sampler2D shadow, vec2 uv, float compare ) {\n\t\tfloat occlusion = 1.0;\n\t\tvec2 distribution = texture2DDistribution( shadow, uv );\n\t\t#ifdef USE_REVERSED_DEPTH_BUFFER\n\t\t\tfloat hard_shadow = step( distribution.x, compare );\n\t\t#else\n\t\t\tfloat hard_shadow = step( compare, distribution.x );\n\t\t#endif\n\t\tif ( hard_shadow != 1.0 ) {\n\t\t\tfloat distance = compare - distribution.x;\n\t\t\tfloat variance = max( 0.00000, distribution.y * distribution.y );\n\t\t\tfloat softness_probability = variance / (variance + distance * distance );\t\t\tsoftness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );\t\t\tocclusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );\n\t\t}\n\t\treturn occlusion;\n\t}\n\tfloat getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n\t\tfloat shadow = 1.0;\n\t\tshadowCoord.xyz /= shadowCoord.w;\n\t\tshadowCoord.z += shadowBias;\n\t\tbool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n\t\tbool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n\t\tif ( frustumTest ) {\n\t\t#if defined( SHADOWMAP_TYPE_PCF )\n\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n\t\t\tfloat dx0 = - texelSize.x * shadowRadius;\n\t\t\tfloat dy0 = - texelSize.y * shadowRadius;\n\t\t\tfloat dx1 = + texelSize.x * shadowRadius;\n\t\t\tfloat dy1 = + texelSize.y * shadowRadius;\n\t\t\tfloat dx2 = dx0 / 2.0;\n\t\t\tfloat dy2 = dy0 / 2.0;\n\t\t\tfloat dx3 = dx1 / 2.0;\n\t\t\tfloat dy3 = dy1 / 2.0;\n\t\t\tshadow = (\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )\n\t\t\t) * ( 1.0 / 17.0 );\n\t\t#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n\t\t\tfloat dx = texelSize.x;\n\t\t\tfloat dy = texelSize.y;\n\t\t\tvec2 uv = shadowCoord.xy;\n\t\t\tvec2 f = fract( uv * shadowMapSize + 0.5 );\n\t\t\tuv -= f * texelSize;\n\t\t\tshadow = (\n\t\t\t\ttexture2DCompare( shadowMap, uv, shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),\n\t\t\t\t\t f.x ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),\n\t\t\t\t\t f.x ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t f.y ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t f.y ) +\n\t\t\t\tmix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),\n\t\t\t\t\t\t  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),\n\t\t\t\t\t\t  f.x ),\n\t\t\t\t\t mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t\t  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t\t  f.x ),\n\t\t\t\t\t f.y )\n\t\t\t) * ( 1.0 / 9.0 );\n\t\t#elif defined( SHADOWMAP_TYPE_VSM )\n\t\t\tshadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );\n\t\t#else\n\t\t\tshadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n\t\t#endif\n\t\t}\n\t\treturn mix( 1.0, shadow, shadowIntensity );\n\t}\n\tvec2 cubeToUV( vec3 v, float texelSizeY ) {\n\t\tvec3 absV = abs( v );\n\t\tfloat scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );\n\t\tabsV *= scaleToCube;\n\t\tv *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );\n\t\tvec2 planar = v.xy;\n\t\tfloat almostATexel = 1.5 * texelSizeY;\n\t\tfloat almostOne = 1.0 - almostATexel;\n\t\tif ( absV.z >= almostOne ) {\n\t\t\tif ( v.z > 0.0 )\n\t\t\t\tplanar.x = 4.0 - v.x;\n\t\t} else if ( absV.x >= almostOne ) {\n\t\t\tfloat signX = sign( v.x );\n\t\t\tplanar.x = v.z * signX + 2.0 * signX;\n\t\t} else if ( absV.y >= almostOne ) {\n\t\t\tfloat signY = sign( v.y );\n\t\t\tplanar.x = v.x + 2.0 * signY + 2.0;\n\t\t\tplanar.y = v.z * signY - 2.0;\n\t\t}\n\t\treturn vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );\n\t}\n\tfloat getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {\n\t\tfloat shadow = 1.0;\n\t\tvec3 lightToPosition = shadowCoord.xyz;\n\t\t\n\t\tfloat lightToPositionLength = length( lightToPosition );\n\t\tif ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {\n\t\t\tfloat dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );\t\t\tdp += shadowBias;\n\t\t\tvec3 bd3D = normalize( lightToPosition );\n\t\t\tvec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );\n\t\t\t#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )\n\t\t\t\tvec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;\n\t\t\t\tshadow = (\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )\n\t\t\t\t) * ( 1.0 / 9.0 );\n\t\t\t#else\n\t\t\t\tshadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );\n\t\t\t#endif\n\t\t}\n\t\treturn mix( 1.0, shadow, shadowIntensity );\n\t}\n#endif',
    shadowmap_pars_vertex: '#if NUM_SPOT_LIGHT_COORDS > 0\n\tuniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];\n\tvarying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n#endif\n#ifdef USE_SHADOWMAP\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\t\tuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n\t\tvarying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n\t\tstruct DirectionalLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\t\tuniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n\t#endif\n\t#if NUM_SPOT_LIGHT_SHADOWS > 0\n\t\tstruct SpotLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\t\tuniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n\t#endif\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\t\tuniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];\n\t\tvarying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n\t\tstruct PointLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t\tfloat shadowCameraNear;\n\t\t\tfloat shadowCameraFar;\n\t\t};\n\t\tuniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n\t#endif\n#endif',
    shadowmap_vertex: '#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )\n\tvec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n\tvec4 shadowWorldPosition;\n#endif\n#if defined( USE_SHADOWMAP )\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n\t\t\tshadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );\n\t\t\tvDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;\n\t\t}\n\t\t#pragma unroll_loop_end\n\t#endif\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n\t\t\tshadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );\n\t\t\tvPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;\n\t\t}\n\t\t#pragma unroll_loop_end\n\t#endif\n#endif\n#if NUM_SPOT_LIGHT_COORDS > 0\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {\n\t\tshadowWorldPosition = worldPosition;\n\t\t#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n\t\t\tshadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;\n\t\t#endif\n\t\tvSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;\n\t}\n\t#pragma unroll_loop_end\n#endif',
    shadowmask_pars_fragment: 'float getShadowMask() {\n\tfloat shadow = 1.0;\n\t#ifdef USE_SHADOWMAP\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\tDirectionalLightShadow directionalLight;\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n\t\tdirectionalLight = directionalLightShadows[ i ];\n\t\tshadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n\t}\n\t#pragma unroll_loop_end\n\t#endif\n\t#if NUM_SPOT_LIGHT_SHADOWS > 0\n\tSpotLightShadow spotLight;\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {\n\t\tspotLight = spotLightShadows[ i ];\n\t\tshadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n\t}\n\t#pragma unroll_loop_end\n\t#endif\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\tPointLightShadow pointLight;\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n\t\tpointLight = pointLightShadows[ i ];\n\t\tshadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;\n\t}\n\t#pragma unroll_loop_end\n\t#endif\n\t#endif\n\treturn shadow;\n}',
    skinbase_vertex: '#ifdef USE_SKINNING\n\tmat4 boneMatX = getBoneMatrix( skinIndex.x );\n\tmat4 boneMatY = getBoneMatrix( skinIndex.y );\n\tmat4 boneMatZ = getBoneMatrix( skinIndex.z );\n\tmat4 boneMatW = getBoneMatrix( skinIndex.w );\n#endif',
    skinning_pars_vertex: '#ifdef USE_SKINNING\n\tuniform mat4 bindMatrix;\n\tuniform mat4 bindMatrixInverse;\n\tuniform highp sampler2D boneTexture;\n\tmat4 getBoneMatrix( const in float i ) {\n\t\tint size = textureSize( boneTexture, 0 ).x;\n\t\tint j = int( i ) * 4;\n\t\tint x = j % size;\n\t\tint y = j / size;\n\t\tvec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );\n\t\tvec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );\n\t\tvec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );\n\t\tvec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );\n\t\treturn mat4( v1, v2, v3, v4 );\n\t}\n#endif',
    skinning_vertex: '#ifdef USE_SKINNING\n\tvec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );\n\tvec4 skinned = vec4( 0.0 );\n\tskinned += boneMatX * skinVertex * skinWeight.x;\n\tskinned += boneMatY * skinVertex * skinWeight.y;\n\tskinned += boneMatZ * skinVertex * skinWeight.z;\n\tskinned += boneMatW * skinVertex * skinWeight.w;\n\ttransformed = ( bindMatrixInverse * skinned ).xyz;\n#endif',
    skinnormal_vertex: '#ifdef USE_SKINNING\n\tmat4 skinMatrix = mat4( 0.0 );\n\tskinMatrix += skinWeight.x * boneMatX;\n\tskinMatrix += skinWeight.y * boneMatY;\n\tskinMatrix += skinWeight.z * boneMatZ;\n\tskinMatrix += skinWeight.w * boneMatW;\n\tskinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;\n\tobjectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;\n\t#ifdef USE_TANGENT\n\t\tobjectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;\n\t#endif\n#endif',
    specularmap_fragment: 'float specularStrength;\n#ifdef USE_SPECULARMAP\n\tvec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );\n\tspecularStrength = texelSpecular.r;\n#else\n\tspecularStrength = 1.0;\n#endif',
    specularmap_pars_fragment: '#ifdef USE_SPECULARMAP\n\tuniform sampler2D specularMap;\n#endif',
    tonemapping_fragment: '#if defined( TONE_MAPPING )\n\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n#endif',
    tonemapping_pars_fragment: '#ifndef saturate\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\nuniform float toneMappingExposure;\nvec3 LinearToneMapping( vec3 color ) {\n\treturn saturate( toneMappingExposure * color );\n}\nvec3 ReinhardToneMapping( vec3 color ) {\n\tcolor *= toneMappingExposure;\n\treturn saturate( color / ( vec3( 1.0 ) + color ) );\n}\nvec3 CineonToneMapping( vec3 color ) {\n\tcolor *= toneMappingExposure;\n\tcolor = max( vec3( 0.0 ), color - 0.004 );\n\treturn pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );\n}\nvec3 RRTAndODTFit( vec3 v ) {\n\tvec3 a = v * ( v + 0.0245786 ) - 0.000090537;\n\tvec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;\n\treturn a / b;\n}\nvec3 ACESFilmicToneMapping( vec3 color ) {\n\tconst mat3 ACESInputMat = mat3(\n\t\tvec3( 0.59719, 0.07600, 0.02840 ),\t\tvec3( 0.35458, 0.90834, 0.13383 ),\n\t\tvec3( 0.04823, 0.01566, 0.83777 )\n\t);\n\tconst mat3 ACESOutputMat = mat3(\n\t\tvec3(  1.60475, -0.10208, -0.00327 ),\t\tvec3( -0.53108,  1.10813, -0.07276 ),\n\t\tvec3( -0.07367, -0.00605,  1.07602 )\n\t);\n\tcolor *= toneMappingExposure / 0.6;\n\tcolor = ACESInputMat * color;\n\tcolor = RRTAndODTFit( color );\n\tcolor = ACESOutputMat * color;\n\treturn saturate( color );\n}\nconst mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(\n\tvec3( 1.6605, - 0.1246, - 0.0182 ),\n\tvec3( - 0.5876, 1.1329, - 0.1006 ),\n\tvec3( - 0.0728, - 0.0083, 1.1187 )\n);\nconst mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(\n\tvec3( 0.6274, 0.0691, 0.0164 ),\n\tvec3( 0.3293, 0.9195, 0.0880 ),\n\tvec3( 0.0433, 0.0113, 0.8956 )\n);\nvec3 agxDefaultContrastApprox( vec3 x ) {\n\tvec3 x2 = x * x;\n\tvec3 x4 = x2 * x2;\n\treturn + 15.5 * x4 * x2\n\t\t- 40.14 * x4 * x\n\t\t+ 31.96 * x4\n\t\t- 6.868 * x2 * x\n\t\t+ 0.4298 * x2\n\t\t+ 0.1191 * x\n\t\t- 0.00232;\n}\nvec3 AgXToneMapping( vec3 color ) {\n\tconst mat3 AgXInsetMatrix = mat3(\n\t\tvec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),\n\t\tvec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),\n\t\tvec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )\n\t);\n\tconst mat3 AgXOutsetMatrix = mat3(\n\t\tvec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),\n\t\tvec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),\n\t\tvec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )\n\t);\n\tconst float AgxMinEv = - 12.47393;\tconst float AgxMaxEv = 4.026069;\n\tcolor *= toneMappingExposure;\n\tcolor = LINEAR_SRGB_TO_LINEAR_REC2020 * color;\n\tcolor = AgXInsetMatrix * color;\n\tcolor = max( color, 1e-10 );\tcolor = log2( color );\n\tcolor = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );\n\tcolor = clamp( color, 0.0, 1.0 );\n\tcolor = agxDefaultContrastApprox( color );\n\tcolor = AgXOutsetMatrix * color;\n\tcolor = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );\n\tcolor = LINEAR_REC2020_TO_LINEAR_SRGB * color;\n\tcolor = clamp( color, 0.0, 1.0 );\n\treturn color;\n}\nvec3 NeutralToneMapping( vec3 color ) {\n\tconst float StartCompression = 0.8 - 0.04;\n\tconst float Desaturation = 0.15;\n\tcolor *= toneMappingExposure;\n\tfloat x = min( color.r, min( color.g, color.b ) );\n\tfloat offset = x < 0.08 ? x - 6.25 * x * x : 0.04;\n\tcolor -= offset;\n\tfloat peak = max( color.r, max( color.g, color.b ) );\n\tif ( peak < StartCompression ) return color;\n\tfloat d = 1. - StartCompression;\n\tfloat newPeak = 1. - d * d / ( peak + d - StartCompression );\n\tcolor *= newPeak / peak;\n\tfloat g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );\n\treturn mix( color, vec3( newPeak ), g );\n}\nvec3 CustomToneMapping( vec3 color ) { return color; }',
    transmission_fragment: '#ifdef USE_TRANSMISSION\n\tmaterial.transmission = transmission;\n\tmaterial.transmissionAlpha = 1.0;\n\tmaterial.thickness = thickness;\n\tmaterial.attenuationDistance = attenuationDistance;\n\tmaterial.attenuationColor = attenuationColor;\n\t#ifdef USE_TRANSMISSIONMAP\n\t\tmaterial.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;\n\t#endif\n\t#ifdef USE_THICKNESSMAP\n\t\tmaterial.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;\n\t#endif\n\tvec3 pos = vWorldPosition;\n\tvec3 v = normalize( cameraPosition - pos );\n\tvec3 n = inverseTransformDirection( normal, viewMatrix );\n\tvec4 transmitted = getIBLVolumeRefraction(\n\t\tn, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,\n\t\tpos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,\n\t\tmaterial.attenuationColor, material.attenuationDistance );\n\tmaterial.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );\n\ttotalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );\n#endif',
    transmission_pars_fragment: '#ifdef USE_TRANSMISSION\n\tuniform float transmission;\n\tuniform float thickness;\n\tuniform float attenuationDistance;\n\tuniform vec3 attenuationColor;\n\t#ifdef USE_TRANSMISSIONMAP\n\t\tuniform sampler2D transmissionMap;\n\t#endif\n\t#ifdef USE_THICKNESSMAP\n\t\tuniform sampler2D thicknessMap;\n\t#endif\n\tuniform vec2 transmissionSamplerSize;\n\tuniform sampler2D transmissionSamplerMap;\n\tuniform mat4 modelMatrix;\n\tuniform mat4 projectionMatrix;\n\tvarying vec3 vWorldPosition;\n\tfloat w0( float a ) {\n\t\treturn ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );\n\t}\n\tfloat w1( float a ) {\n\t\treturn ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );\n\t}\n\tfloat w2( float a ){\n\t\treturn ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );\n\t}\n\tfloat w3( float a ) {\n\t\treturn ( 1.0 / 6.0 ) * ( a * a * a );\n\t}\n\tfloat g0( float a ) {\n\t\treturn w0( a ) + w1( a );\n\t}\n\tfloat g1( float a ) {\n\t\treturn w2( a ) + w3( a );\n\t}\n\tfloat h0( float a ) {\n\t\treturn - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );\n\t}\n\tfloat h1( float a ) {\n\t\treturn 1.0 + w3( a ) / ( w2( a ) + w3( a ) );\n\t}\n\tvec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {\n\t\tuv = uv * texelSize.zw + 0.5;\n\t\tvec2 iuv = floor( uv );\n\t\tvec2 fuv = fract( uv );\n\t\tfloat g0x = g0( fuv.x );\n\t\tfloat g1x = g1( fuv.x );\n\t\tfloat h0x = h0( fuv.x );\n\t\tfloat h1x = h1( fuv.x );\n\t\tfloat h0y = h0( fuv.y );\n\t\tfloat h1y = h1( fuv.y );\n\t\tvec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n\t\tvec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n\t\tvec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n\t\tvec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n\t\treturn g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +\n\t\t\tg1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );\n\t}\n\tvec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {\n\t\tvec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );\n\t\tvec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );\n\t\tvec2 fLodSizeInv = 1.0 / fLodSize;\n\t\tvec2 cLodSizeInv = 1.0 / cLodSize;\n\t\tvec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );\n\t\tvec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );\n\t\treturn mix( fSample, cSample, fract( lod ) );\n\t}\n\tvec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {\n\t\tvec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );\n\t\tvec3 modelScale;\n\t\tmodelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );\n\t\tmodelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );\n\t\tmodelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );\n\t\treturn normalize( refractionVector ) * thickness * modelScale;\n\t}\n\tfloat applyIorToRoughness( const in float roughness, const in float ior ) {\n\t\treturn roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );\n\t}\n\tvec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {\n\t\tfloat lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );\n\t\treturn textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );\n\t}\n\tvec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {\n\t\tif ( isinf( attenuationDistance ) ) {\n\t\t\treturn vec3( 1.0 );\n\t\t} else {\n\t\t\tvec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;\n\t\t\tvec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );\t\t\treturn transmittance;\n\t\t}\n\t}\n\tvec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,\n\t\tconst in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,\n\t\tconst in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,\n\t\tconst in vec3 attenuationColor, const in float attenuationDistance ) {\n\t\tvec4 transmittedLight;\n\t\tvec3 transmittance;\n\t\t#ifdef USE_DISPERSION\n\t\t\tfloat halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;\n\t\t\tvec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );\n\t\t\tfor ( int i = 0; i < 3; i ++ ) {\n\t\t\t\tvec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );\n\t\t\t\tvec3 refractedRayExit = position + transmissionRay;\n\t\t\t\tvec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n\t\t\t\tvec2 refractionCoords = ndcPos.xy / ndcPos.w;\n\t\t\t\trefractionCoords += 1.0;\n\t\t\t\trefractionCoords /= 2.0;\n\t\t\t\tvec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );\n\t\t\t\ttransmittedLight[ i ] = transmissionSample[ i ];\n\t\t\t\ttransmittedLight.a += transmissionSample.a;\n\t\t\t\ttransmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];\n\t\t\t}\n\t\t\ttransmittedLight.a /= 3.0;\n\t\t#else\n\t\t\tvec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );\n\t\t\tvec3 refractedRayExit = position + transmissionRay;\n\t\t\tvec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n\t\t\tvec2 refractionCoords = ndcPos.xy / ndcPos.w;\n\t\t\trefractionCoords += 1.0;\n\t\t\trefractionCoords /= 2.0;\n\t\t\ttransmittedLight = getTransmissionSample( refractionCoords, roughness, ior );\n\t\t\ttransmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );\n\t\t#endif\n\t\tvec3 attenuatedColor = transmittance * transmittedLight.rgb;\n\t\tvec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );\n\t\tfloat transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;\n\t\treturn vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );\n\t}\n#endif',
    uv_pars_fragment: '#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n\tvarying vec2 vUv;\n#endif\n#ifdef USE_MAP\n\tvarying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n\tvarying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n\tvarying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n\tvarying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n\tvarying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n\tvarying vec2 vNormalMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n\tvarying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n\tvarying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n\tvarying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n\tvarying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n\tvarying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\tvarying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\tvarying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n\tvarying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\tvarying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n\tvarying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n\tvarying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n\tvarying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n\tvarying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n\tvarying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n\tuniform mat3 transmissionMapTransform;\n\tvarying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n\tuniform mat3 thicknessMapTransform;\n\tvarying vec2 vThicknessMapUv;\n#endif',
    uv_pars_vertex: '#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n\tvarying vec2 vUv;\n#endif\n#ifdef USE_MAP\n\tuniform mat3 mapTransform;\n\tvarying vec2 vMapUv;\n#endif\n#ifdef USE_ALPHAMAP\n\tuniform mat3 alphaMapTransform;\n\tvarying vec2 vAlphaMapUv;\n#endif\n#ifdef USE_LIGHTMAP\n\tuniform mat3 lightMapTransform;\n\tvarying vec2 vLightMapUv;\n#endif\n#ifdef USE_AOMAP\n\tuniform mat3 aoMapTransform;\n\tvarying vec2 vAoMapUv;\n#endif\n#ifdef USE_BUMPMAP\n\tuniform mat3 bumpMapTransform;\n\tvarying vec2 vBumpMapUv;\n#endif\n#ifdef USE_NORMALMAP\n\tuniform mat3 normalMapTransform;\n\tvarying vec2 vNormalMapUv;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n\tuniform mat3 displacementMapTransform;\n\tvarying vec2 vDisplacementMapUv;\n#endif\n#ifdef USE_EMISSIVEMAP\n\tuniform mat3 emissiveMapTransform;\n\tvarying vec2 vEmissiveMapUv;\n#endif\n#ifdef USE_METALNESSMAP\n\tuniform mat3 metalnessMapTransform;\n\tvarying vec2 vMetalnessMapUv;\n#endif\n#ifdef USE_ROUGHNESSMAP\n\tuniform mat3 roughnessMapTransform;\n\tvarying vec2 vRoughnessMapUv;\n#endif\n#ifdef USE_ANISOTROPYMAP\n\tuniform mat3 anisotropyMapTransform;\n\tvarying vec2 vAnisotropyMapUv;\n#endif\n#ifdef USE_CLEARCOATMAP\n\tuniform mat3 clearcoatMapTransform;\n\tvarying vec2 vClearcoatMapUv;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\tuniform mat3 clearcoatNormalMapTransform;\n\tvarying vec2 vClearcoatNormalMapUv;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\tuniform mat3 clearcoatRoughnessMapTransform;\n\tvarying vec2 vClearcoatRoughnessMapUv;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n\tuniform mat3 sheenColorMapTransform;\n\tvarying vec2 vSheenColorMapUv;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n\tuniform mat3 sheenRoughnessMapTransform;\n\tvarying vec2 vSheenRoughnessMapUv;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n\tuniform mat3 iridescenceMapTransform;\n\tvarying vec2 vIridescenceMapUv;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\tuniform mat3 iridescenceThicknessMapTransform;\n\tvarying vec2 vIridescenceThicknessMapUv;\n#endif\n#ifdef USE_SPECULARMAP\n\tuniform mat3 specularMapTransform;\n\tvarying vec2 vSpecularMapUv;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n\tuniform mat3 specularColorMapTransform;\n\tvarying vec2 vSpecularColorMapUv;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n\tuniform mat3 specularIntensityMapTransform;\n\tvarying vec2 vSpecularIntensityMapUv;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n\tuniform mat3 transmissionMapTransform;\n\tvarying vec2 vTransmissionMapUv;\n#endif\n#ifdef USE_THICKNESSMAP\n\tuniform mat3 thicknessMapTransform;\n\tvarying vec2 vThicknessMapUv;\n#endif',
    uv_vertex: '#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n\tvUv = vec3( uv, 1 ).xy;\n#endif\n#ifdef USE_MAP\n\tvMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ALPHAMAP\n\tvAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_LIGHTMAP\n\tvLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_AOMAP\n\tvAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_BUMPMAP\n\tvBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_NORMALMAP\n\tvNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_DISPLACEMENTMAP\n\tvDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_EMISSIVEMAP\n\tvEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_METALNESSMAP\n\tvMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ROUGHNESSMAP\n\tvRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_ANISOTROPYMAP\n\tvAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOATMAP\n\tvClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\tvClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\tvClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCEMAP\n\tvIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\tvIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_COLORMAP\n\tvSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n\tvSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULARMAP\n\tvSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n\tvSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n\tvSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_TRANSMISSIONMAP\n\tvTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;\n#endif\n#ifdef USE_THICKNESSMAP\n\tvThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;\n#endif',
    worldpos_vertex: '#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n\tvec4 worldPosition = vec4( transformed, 1.0 );\n\t#ifdef USE_BATCHING\n\t\tworldPosition = batchingMatrix * worldPosition;\n\t#endif\n\t#ifdef USE_INSTANCING\n\t\tworldPosition = instanceMatrix * worldPosition;\n\t#endif\n\tworldPosition = modelMatrix * worldPosition;\n#endif',
    background_vert: 'varying vec2 vUv;\nuniform mat3 uvTransform;\nvoid main() {\n\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n\tgl_Position = vec4( position.xy, 1.0, 1.0 );\n}',
    background_frag: 'uniform sampler2D t2D;\nuniform float backgroundIntensity;\nvarying vec2 vUv;\nvoid main() {\n\tvec4 texColor = texture2D( t2D, vUv );\n\t#ifdef DECODE_VIDEO_TEXTURE\n\t\ttexColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );\n\t#endif\n\ttexColor.rgb *= backgroundIntensity;\n\tgl_FragColor = texColor;\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n}',
    backgroundCube_vert: 'varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n\tvWorldDirection = transformDirection( position, modelMatrix );\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\tgl_Position.z = gl_Position.w;\n}',
    backgroundCube_frag: '#ifdef ENVMAP_TYPE_CUBE\n\tuniform samplerCube envMap;\n#elif defined( ENVMAP_TYPE_CUBE_UV )\n\tuniform sampler2D envMap;\n#endif\nuniform float flipEnvMap;\nuniform float backgroundBlurriness;\nuniform float backgroundIntensity;\nuniform mat3 backgroundRotation;\nvarying vec3 vWorldDirection;\n#include <cube_uv_reflection_fragment>\nvoid main() {\n\t#ifdef ENVMAP_TYPE_CUBE\n\t\tvec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );\n\t#elif defined( ENVMAP_TYPE_CUBE_UV )\n\t\tvec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );\n\t#else\n\t\tvec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );\n\t#endif\n\ttexColor.rgb *= backgroundIntensity;\n\tgl_FragColor = texColor;\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n}',
    cube_vert: 'varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n\tvWorldDirection = transformDirection( position, modelMatrix );\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\tgl_Position.z = gl_Position.w;\n}',
    cube_frag: 'uniform samplerCube tCube;\nuniform float tFlip;\nuniform float opacity;\nvarying vec3 vWorldDirection;\nvoid main() {\n\tvec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );\n\tgl_FragColor = texColor;\n\tgl_FragColor.a *= opacity;\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n}',
    depth_vert: '#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n\t#include <uv_vertex>\n\t#include <batching_vertex>\n\t#include <skinbase_vertex>\n\t#include <morphinstance_vertex>\n\t#ifdef USE_DISPLACEMENTMAP\n\t\t#include <beginnormal_vertex>\n\t\t#include <morphnormal_vertex>\n\t\t#include <skinnormal_vertex>\n\t#endif\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\tvHighPrecisionZW = gl_Position.zw;\n}',
    depth_frag: '#if DEPTH_PACKING == 3200\n\tuniform float opacity;\n#endif\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvarying vec2 vHighPrecisionZW;\nvoid main() {\n\tvec4 diffuseColor = vec4( 1.0 );\n\t#include <clipping_planes_fragment>\n\t#if DEPTH_PACKING == 3200\n\t\tdiffuseColor.a = opacity;\n\t#endif\n\t#include <map_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <logdepthbuf_fragment>\n\t#ifdef USE_REVERSED_DEPTH_BUFFER\n\t\tfloat fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];\n\t#else\n\t\tfloat fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;\n\t#endif\n\t#if DEPTH_PACKING == 3200\n\t\tgl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );\n\t#elif DEPTH_PACKING == 3201\n\t\tgl_FragColor = packDepthToRGBA( fragCoordZ );\n\t#elif DEPTH_PACKING == 3202\n\t\tgl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );\n\t#elif DEPTH_PACKING == 3203\n\t\tgl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );\n\t#endif\n}',
    distanceRGBA_vert: '#define DISTANCE\nvarying vec3 vWorldPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <batching_vertex>\n\t#include <skinbase_vertex>\n\t#include <morphinstance_vertex>\n\t#ifdef USE_DISPLACEMENTMAP\n\t\t#include <beginnormal_vertex>\n\t\t#include <morphnormal_vertex>\n\t\t#include <skinnormal_vertex>\n\t#endif\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <worldpos_vertex>\n\t#include <clipping_planes_vertex>\n\tvWorldPosition = worldPosition.xyz;\n}',
    distanceRGBA_frag: '#define DISTANCE\nuniform vec3 referencePosition;\nuniform float nearDistance;\nuniform float farDistance;\nvarying vec3 vWorldPosition;\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main () {\n\tvec4 diffuseColor = vec4( 1.0 );\n\t#include <clipping_planes_fragment>\n\t#include <map_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\tfloat dist = length( vWorldPosition - referencePosition );\n\tdist = ( dist - nearDistance ) / ( farDistance - nearDistance );\n\tdist = saturate( dist );\n\tgl_FragColor = packDepthToRGBA( dist );\n}',
    equirect_vert: 'varying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n\tvWorldDirection = transformDirection( position, modelMatrix );\n\t#include <begin_vertex>\n\t#include <project_vertex>\n}',
    equirect_frag: 'uniform sampler2D tEquirect;\nvarying vec3 vWorldDirection;\n#include <common>\nvoid main() {\n\tvec3 direction = normalize( vWorldDirection );\n\tvec2 sampleUV = equirectUv( direction );\n\tgl_FragColor = texture2D( tEquirect, sampleUV );\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n}',
    linedashed_vert: 'uniform float scale;\nattribute float lineDistance;\nvarying float vLineDistance;\n#include <common>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\tvLineDistance = scale * lineDistance;\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <fog_vertex>\n}',
    linedashed_frag: 'uniform vec3 diffuse;\nuniform float opacity;\nuniform float dashSize;\nuniform float totalSize;\nvarying float vLineDistance;\n#include <common>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tif ( mod( vLineDistance, totalSize ) > dashSize ) {\n\t\tdiscard;\n\t}\n\tvec3 outgoingLight = vec3( 0.0 );\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\toutgoingLight = diffuseColor.rgb;\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n}',
    meshbasic_vert: '#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\t#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )\n\t\t#include <beginnormal_vertex>\n\t\t#include <morphnormal_vertex>\n\t\t#include <skinbase_vertex>\n\t\t#include <skinnormal_vertex>\n\t\t#include <defaultnormal_vertex>\n\t#endif\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <worldpos_vertex>\n\t#include <envmap_vertex>\n\t#include <fog_vertex>\n}',
    meshbasic_frag: 'uniform vec3 diffuse;\nuniform float opacity;\n#ifndef FLAT_SHADED\n\tvarying vec3 vNormal;\n#endif\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <specularmap_fragment>\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\t#ifdef USE_LIGHTMAP\n\t\tvec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n\t\treflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;\n\t#else\n\t\treflectedLight.indirectDiffuse += vec3( 1.0 );\n\t#endif\n\t#include <aomap_fragment>\n\treflectedLight.indirectDiffuse *= diffuseColor.rgb;\n\tvec3 outgoingLight = reflectedLight.indirectDiffuse;\n\t#include <envmap_fragment>\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n}',
    meshlambert_vert: '#define LAMBERT\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\tvViewPosition = - mvPosition.xyz;\n\t#include <worldpos_vertex>\n\t#include <envmap_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n}',
    meshlambert_frag: '#define LAMBERT\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_lambert_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <specularmap_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\t#include <lights_lambert_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\t#include <aomap_fragment>\n\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n\t#include <envmap_fragment>\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n}',
    meshmatcap_vert: '#define MATCAP\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <fog_vertex>\n\tvViewPosition = - mvPosition.xyz;\n}',
    meshmatcap_frag: '#define MATCAP\nuniform vec3 diffuse;\nuniform float opacity;\nuniform sampler2D matcap;\nvarying vec3 vViewPosition;\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\tvec3 viewDir = normalize( vViewPosition );\n\tvec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );\n\tvec3 y = cross( viewDir, x );\n\tvec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;\n\t#ifdef USE_MATCAP\n\t\tvec4 matcapColor = texture2D( matcap, uv );\n\t#else\n\t\tvec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );\n\t#endif\n\tvec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n}',
    meshnormal_vert: '#define NORMAL\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n\tvarying vec3 vViewPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n\tvViewPosition = - mvPosition.xyz;\n#endif\n}',
    meshnormal_frag: '#define NORMAL\nuniform float opacity;\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n\tvarying vec3 vViewPosition;\n#endif\n#include <packing>\n#include <uv_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );\n\t#include <clipping_planes_fragment>\n\t#include <logdepthbuf_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\tgl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );\n\t#ifdef OPAQUE\n\t\tgl_FragColor.a = 1.0;\n\t#endif\n}',
    meshphong_vert: '#define PHONG\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\tvViewPosition = - mvPosition.xyz;\n\t#include <worldpos_vertex>\n\t#include <envmap_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n}',
    meshphong_frag: '#define PHONG\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform vec3 specular;\nuniform float shininess;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_phong_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <specularmap_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\t#include <lights_phong_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\t#include <aomap_fragment>\n\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;\n\t#include <envmap_fragment>\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n}',
    meshphysical_vert: '#define STANDARD\nvarying vec3 vViewPosition;\n#ifdef USE_TRANSMISSION\n\tvarying vec3 vWorldPosition;\n#endif\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\tvViewPosition = - mvPosition.xyz;\n\t#include <worldpos_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n#ifdef USE_TRANSMISSION\n\tvWorldPosition = worldPosition.xyz;\n#endif\n}',
    meshphysical_frag: '#define STANDARD\n#ifdef PHYSICAL\n\t#define IOR\n\t#define USE_SPECULAR\n#endif\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float roughness;\nuniform float metalness;\nuniform float opacity;\n#ifdef IOR\n\tuniform float ior;\n#endif\n#ifdef USE_SPECULAR\n\tuniform float specularIntensity;\n\tuniform vec3 specularColor;\n\t#ifdef USE_SPECULAR_COLORMAP\n\t\tuniform sampler2D specularColorMap;\n\t#endif\n\t#ifdef USE_SPECULAR_INTENSITYMAP\n\t\tuniform sampler2D specularIntensityMap;\n\t#endif\n#endif\n#ifdef USE_CLEARCOAT\n\tuniform float clearcoat;\n\tuniform float clearcoatRoughness;\n#endif\n#ifdef USE_DISPERSION\n\tuniform float dispersion;\n#endif\n#ifdef USE_IRIDESCENCE\n\tuniform float iridescence;\n\tuniform float iridescenceIOR;\n\tuniform float iridescenceThicknessMinimum;\n\tuniform float iridescenceThicknessMaximum;\n#endif\n#ifdef USE_SHEEN\n\tuniform vec3 sheenColor;\n\tuniform float sheenRoughness;\n\t#ifdef USE_SHEEN_COLORMAP\n\t\tuniform sampler2D sheenColorMap;\n\t#endif\n\t#ifdef USE_SHEEN_ROUGHNESSMAP\n\t\tuniform sampler2D sheenRoughnessMap;\n\t#endif\n#endif\n#ifdef USE_ANISOTROPY\n\tuniform vec2 anisotropyVector;\n\t#ifdef USE_ANISOTROPYMAP\n\t\tuniform sampler2D anisotropyMap;\n\t#endif\n#endif\nvarying vec3 vViewPosition;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <iridescence_fragment>\n#include <cube_uv_reflection_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_physical_pars_fragment>\n#include <transmission_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <clearcoat_pars_fragment>\n#include <iridescence_pars_fragment>\n#include <roughnessmap_pars_fragment>\n#include <metalnessmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <roughnessmap_fragment>\n\t#include <metalnessmap_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <clearcoat_normal_fragment_begin>\n\t#include <clearcoat_normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\t#include <lights_physical_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\t#include <aomap_fragment>\n\tvec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n\tvec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;\n\t#include <transmission_fragment>\n\tvec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;\n\t#ifdef USE_SHEEN\n\t\tfloat sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );\n\t\toutgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;\n\t#endif\n\t#ifdef USE_CLEARCOAT\n\t\tfloat dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );\n\t\tvec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );\n\t\toutgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;\n\t#endif\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n}',
    meshtoon_vert: '#define TOON\nvarying vec3 vViewPosition;\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\tvViewPosition = - mvPosition.xyz;\n\t#include <worldpos_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n}',
    meshtoon_frag: '#define TOON\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <gradientmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_toon_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\t#include <lights_toon_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\t#include <aomap_fragment>\n\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n}',
    points_vert: 'uniform float size;\nuniform float scale;\n#include <common>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n#ifdef USE_POINTS_UV\n\tvarying vec2 vUv;\n\tuniform mat3 uvTransform;\n#endif\nvoid main() {\n\t#ifdef USE_POINTS_UV\n\t\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n\t#endif\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <project_vertex>\n\tgl_PointSize = size;\n\t#ifdef USE_SIZEATTENUATION\n\t\tbool isPerspective = isPerspectiveMatrix( projectionMatrix );\n\t\tif ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );\n\t#endif\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <worldpos_vertex>\n\t#include <fog_vertex>\n}',
    points_frag: 'uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <color_pars_fragment>\n#include <map_particle_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tvec3 outgoingLight = vec3( 0.0 );\n\t#include <logdepthbuf_fragment>\n\t#include <map_particle_fragment>\n\t#include <color_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\toutgoingLight = diffuseColor.rgb;\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n}',
    shadow_vert: '#include <common>\n#include <batching_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <shadowmap_pars_vertex>\nvoid main() {\n\t#include <batching_vertex>\n\t#include <beginnormal_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <worldpos_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n}',
    shadow_frag: 'uniform vec3 color;\nuniform float opacity;\n#include <common>\n#include <packing>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <logdepthbuf_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvoid main() {\n\t#include <logdepthbuf_fragment>\n\tgl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n}',
    sprite_vert: 'uniform float rotation;\nuniform vec2 center;\n#include <common>\n#include <uv_pars_vertex>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\tvec4 mvPosition = modelViewMatrix[ 3 ];\n\tvec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );\n\t#ifndef USE_SIZEATTENUATION\n\t\tbool isPerspective = isPerspectiveMatrix( projectionMatrix );\n\t\tif ( isPerspective ) scale *= - mvPosition.z;\n\t#endif\n\tvec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;\n\tvec2 rotatedPosition;\n\trotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;\n\trotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;\n\tmvPosition.xy += rotatedPosition;\n\tgl_Position = projectionMatrix * mvPosition;\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <fog_vertex>\n}',
    sprite_frag: 'uniform vec3 diffuse;\nuniform float opacity;\n#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\nvoid main() {\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\tvec3 outgoingLight = vec3( 0.0 );\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\toutgoingLight = diffuseColor.rgb;\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n}'
  }, st = {
    common: {
      diffuse: {
        value: new kt(16777215)
      },
      opacity: {
        value: 1
      },
      map: {
        value: null
      },
      mapTransform: {
        value: new Lt
      },
      alphaMap: {
        value: null
      },
      alphaMapTransform: {
        value: new Lt
      },
      alphaTest: {
        value: 0
      }
    },
    specularmap: {
      specularMap: {
        value: null
      },
      specularMapTransform: {
        value: new Lt
      }
    },
    envmap: {
      envMap: {
        value: null
      },
      envMapRotation: {
        value: new Lt
      },
      flipEnvMap: {
        value: -1
      },
      reflectivity: {
        value: 1
      },
      ior: {
        value: 1.5
      },
      refractionRatio: {
        value: .98
      }
    },
    aomap: {
      aoMap: {
        value: null
      },
      aoMapIntensity: {
        value: 1
      },
      aoMapTransform: {
        value: new Lt
      }
    },
    lightmap: {
      lightMap: {
        value: null
      },
      lightMapIntensity: {
        value: 1
      },
      lightMapTransform: {
        value: new Lt
      }
    },
    bumpmap: {
      bumpMap: {
        value: null
      },
      bumpMapTransform: {
        value: new Lt
      },
      bumpScale: {
        value: 1
      }
    },
    normalmap: {
      normalMap: {
        value: null
      },
      normalMapTransform: {
        value: new Lt
      },
      normalScale: {
        value: new Gt(1, 1)
      }
    },
    displacementmap: {
      displacementMap: {
        value: null
      },
      displacementMapTransform: {
        value: new Lt
      },
      displacementScale: {
        value: 1
      },
      displacementBias: {
        value: 0
      }
    },
    emissivemap: {
      emissiveMap: {
        value: null
      },
      emissiveMapTransform: {
        value: new Lt
      }
    },
    metalnessmap: {
      metalnessMap: {
        value: null
      },
      metalnessMapTransform: {
        value: new Lt
      }
    },
    roughnessmap: {
      roughnessMap: {
        value: null
      },
      roughnessMapTransform: {
        value: new Lt
      }
    },
    gradientmap: {
      gradientMap: {
        value: null
      }
    },
    fog: {
      fogDensity: {
        value: 25e-5
      },
      fogNear: {
        value: 1
      },
      fogFar: {
        value: 2e3
      },
      fogColor: {
        value: new kt(16777215)
      }
    },
    lights: {
      ambientLightColor: {
        value: []
      },
      lightProbe: {
        value: []
      },
      directionalLights: {
        value: [],
        properties: {
          direction: {},
          color: {}
        }
      },
      directionalLightShadows: {
        value: [],
        properties: {
          shadowIntensity: 1,
          shadowBias: {},
          shadowNormalBias: {},
          shadowRadius: {},
          shadowMapSize: {}
        }
      },
      directionalShadowMap: {
        value: []
      },
      directionalShadowMatrix: {
        value: []
      },
      spotLights: {
        value: [],
        properties: {
          color: {},
          position: {},
          direction: {},
          distance: {},
          coneCos: {},
          penumbraCos: {},
          decay: {}
        }
      },
      spotLightShadows: {
        value: [],
        properties: {
          shadowIntensity: 1,
          shadowBias: {},
          shadowNormalBias: {},
          shadowRadius: {},
          shadowMapSize: {}
        }
      },
      spotLightMap: {
        value: []
      },
      spotShadowMap: {
        value: []
      },
      spotLightMatrix: {
        value: []
      },
      pointLights: {
        value: [],
        properties: {
          color: {},
          position: {},
          decay: {},
          distance: {}
        }
      },
      pointLightShadows: {
        value: [],
        properties: {
          shadowIntensity: 1,
          shadowBias: {},
          shadowNormalBias: {},
          shadowRadius: {},
          shadowMapSize: {},
          shadowCameraNear: {},
          shadowCameraFar: {}
        }
      },
      pointShadowMap: {
        value: []
      },
      pointShadowMatrix: {
        value: []
      },
      hemisphereLights: {
        value: [],
        properties: {
          direction: {},
          skyColor: {},
          groundColor: {}
        }
      },
      rectAreaLights: {
        value: [],
        properties: {
          color: {},
          position: {},
          width: {},
          height: {}
        }
      },
      ltc_1: {
        value: null
      },
      ltc_2: {
        value: null
      }
    },
    points: {
      diffuse: {
        value: new kt(16777215)
      },
      opacity: {
        value: 1
      },
      size: {
        value: 1
      },
      scale: {
        value: 1
      },
      map: {
        value: null
      },
      alphaMap: {
        value: null
      },
      alphaMapTransform: {
        value: new Lt
      },
      alphaTest: {
        value: 0
      },
      uvTransform: {
        value: new Lt
      }
    },
    sprite: {
      diffuse: {
        value: new kt(16777215)
      },
      opacity: {
        value: 1
      },
      center: {
        value: new Gt(.5, .5)
      },
      rotation: {
        value: 0
      },
      map: {
        value: null
      },
      mapTransform: {
        value: new Lt
      },
      alphaMap: {
        value: null
      },
      alphaMapTransform: {
        value: new Lt
      },
      alphaTest: {
        value: 0
      }
    }
  }, Qe = {
    basic: {
      uniforms: xe([ st.common, st.specularmap, st.envmap, st.aomap, st.lightmap, st.fog ]),
      vertexShader: Nt.meshbasic_vert,
      fragmentShader: Nt.meshbasic_frag
    },
    lambert: {
      uniforms: xe([ st.common, st.specularmap, st.envmap, st.aomap, st.lightmap, st.emissivemap, st.bumpmap, st.normalmap, st.displacementmap, st.fog, st.lights, {
        emissive: {
          value: new kt(0)
        }
      } ]),
      vertexShader: Nt.meshlambert_vert,
      fragmentShader: Nt.meshlambert_frag
    },
    phong: {
      uniforms: xe([ st.common, st.specularmap, st.envmap, st.aomap, st.lightmap, st.emissivemap, st.bumpmap, st.normalmap, st.displacementmap, st.fog, st.lights, {
        emissive: {
          value: new kt(0)
        },
        specular: {
          value: new kt(1118481)
        },
        shininess: {
          value: 30
        }
      } ]),
      vertexShader: Nt.meshphong_vert,
      fragmentShader: Nt.meshphong_frag
    },
    standard: {
      uniforms: xe([ st.common, st.envmap, st.aomap, st.lightmap, st.emissivemap, st.bumpmap, st.normalmap, st.displacementmap, st.roughnessmap, st.metalnessmap, st.fog, st.lights, {
        emissive: {
          value: new kt(0)
        },
        roughness: {
          value: 1
        },
        metalness: {
          value: 0
        },
        envMapIntensity: {
          value: 1
        }
      } ]),
      vertexShader: Nt.meshphysical_vert,
      fragmentShader: Nt.meshphysical_frag
    },
    toon: {
      uniforms: xe([ st.common, st.aomap, st.lightmap, st.emissivemap, st.bumpmap, st.normalmap, st.displacementmap, st.gradientmap, st.fog, st.lights, {
        emissive: {
          value: new kt(0)
        }
      } ]),
      vertexShader: Nt.meshtoon_vert,
      fragmentShader: Nt.meshtoon_frag
    },
    matcap: {
      uniforms: xe([ st.common, st.bumpmap, st.normalmap, st.displacementmap, st.fog, {
        matcap: {
          value: null
        }
      } ]),
      vertexShader: Nt.meshmatcap_vert,
      fragmentShader: Nt.meshmatcap_frag
    },
    points: {
      uniforms: xe([ st.points, st.fog ]),
      vertexShader: Nt.points_vert,
      fragmentShader: Nt.points_frag
    },
    dashed: {
      uniforms: xe([ st.common, st.fog, {
        scale: {
          value: 1
        },
        dashSize: {
          value: 1
        },
        totalSize: {
          value: 2
        }
      } ]),
      vertexShader: Nt.linedashed_vert,
      fragmentShader: Nt.linedashed_frag
    },
    depth: {
      uniforms: xe([ st.common, st.displacementmap ]),
      vertexShader: Nt.depth_vert,
      fragmentShader: Nt.depth_frag
    },
    normal: {
      uniforms: xe([ st.common, st.bumpmap, st.normalmap, st.displacementmap, {
        opacity: {
          value: 1
        }
      } ]),
      vertexShader: Nt.meshnormal_vert,
      fragmentShader: Nt.meshnormal_frag
    },
    sprite: {
      uniforms: xe([ st.sprite, st.fog ]),
      vertexShader: Nt.sprite_vert,
      fragmentShader: Nt.sprite_frag
    },
    background: {
      uniforms: {
        uvTransform: {
          value: new Lt
        },
        t2D: {
          value: null
        },
        backgroundIntensity: {
          value: 1
        }
      },
      vertexShader: Nt.background_vert,
      fragmentShader: Nt.background_frag
    },
    backgroundCube: {
      uniforms: {
        envMap: {
          value: null
        },
        flipEnvMap: {
          value: -1
        },
        backgroundBlurriness: {
          value: 0
        },
        backgroundIntensity: {
          value: 1
        },
        backgroundRotation: {
          value: new Lt
        }
      },
      vertexShader: Nt.backgroundCube_vert,
      fragmentShader: Nt.backgroundCube_frag
    },
    cube: {
      uniforms: {
        tCube: {
          value: null
        },
        tFlip: {
          value: -1
        },
        opacity: {
          value: 1
        }
      },
      vertexShader: Nt.cube_vert,
      fragmentShader: Nt.cube_frag
    },
    equirect: {
      uniforms: {
        tEquirect: {
          value: null
        }
      },
      vertexShader: Nt.equirect_vert,
      fragmentShader: Nt.equirect_frag
    },
    distanceRGBA: {
      uniforms: xe([ st.common, st.displacementmap, {
        referencePosition: {
          value: new F
        },
        nearDistance: {
          value: 1
        },
        farDistance: {
          value: 1e3
        }
      } ]),
      vertexShader: Nt.distanceRGBA_vert,
      fragmentShader: Nt.distanceRGBA_frag
    },
    shadow: {
      uniforms: xe([ st.lights, st.fog, {
        color: {
          value: new kt(0)
        },
        opacity: {
          value: 1
        }
      } ]),
      vertexShader: Nt.shadow_vert,
      fragmentShader: Nt.shadow_frag
    }
  };
  Qe.physical = {
    uniforms: xe([ Qe.standard.uniforms, {
      clearcoat: {
        value: 0
      },
      clearcoatMap: {
        value: null
      },
      clearcoatMapTransform: {
        value: new Lt
      },
      clearcoatNormalMap: {
        value: null
      },
      clearcoatNormalMapTransform: {
        value: new Lt
      },
      clearcoatNormalScale: {
        value: new Gt(1, 1)
      },
      clearcoatRoughness: {
        value: 0
      },
      clearcoatRoughnessMap: {
        value: null
      },
      clearcoatRoughnessMapTransform: {
        value: new Lt
      },
      dispersion: {
        value: 0
      },
      iridescence: {
        value: 0
      },
      iridescenceMap: {
        value: null
      },
      iridescenceMapTransform: {
        value: new Lt
      },
      iridescenceIOR: {
        value: 1.3
      },
      iridescenceThicknessMinimum: {
        value: 100
      },
      iridescenceThicknessMaximum: {
        value: 400
      },
      iridescenceThicknessMap: {
        value: null
      },
      iridescenceThicknessMapTransform: {
        value: new Lt
      },
      sheen: {
        value: 0
      },
      sheenColor: {
        value: new kt(0)
      },
      sheenColorMap: {
        value: null
      },
      sheenColorMapTransform: {
        value: new Lt
      },
      sheenRoughness: {
        value: 1
      },
      sheenRoughnessMap: {
        value: null
      },
      sheenRoughnessMapTransform: {
        value: new Lt
      },
      transmission: {
        value: 0
      },
      transmissionMap: {
        value: null
      },
      transmissionMapTransform: {
        value: new Lt
      },
      transmissionSamplerSize: {
        value: new Gt
      },
      transmissionSamplerMap: {
        value: null
      },
      thickness: {
        value: 0
      },
      thicknessMap: {
        value: null
      },
      thicknessMapTransform: {
        value: new Lt
      },
      attenuationDistance: {
        value: 0
      },
      attenuationColor: {
        value: new kt(0)
      },
      specularColor: {
        value: new kt(1, 1, 1)
      },
      specularColorMap: {
        value: null
      },
      specularColorMapTransform: {
        value: new Lt
      },
      specularIntensity: {
        value: 1
      },
      specularIntensityMap: {
        value: null
      },
      specularIntensityMapTransform: {
        value: new Lt
      },
      anisotropyVector: {
        value: new Gt
      },
      anisotropyMap: {
        value: null
      },
      anisotropyMapTransform: {
        value: new Lt
      }
    } ]),
    vertexShader: Nt.meshphysical_vert,
    fragmentShader: Nt.meshphysical_frag
  };
  var Wr = {
    r: 0,
    b: 0,
    g: 0
  }, qn = new Ge, Rd = new oe;
  function Id(i, t, e, n, s, r, a) {
    let l, h, o = new kt(0), c = !0 === r ? 0 : 1, d = null, f = 0, p = null;
    function _(T) {
      let b = !0 === T.isScene ? T.background : null;
      return b && b.isTexture && (b = (T.backgroundBlurriness > 0 ? e : t).get(b)), b;
    }
    function u(T, b) {
      T.getRGB(Wr, Ka(i)), n.buffers.color.setClear(Wr.r, Wr.g, Wr.b, b, a);
    }
    return {
      getClearColor: function() {
        return o;
      },
      setClearColor: function(T, b = 1) {
        o.set(T), c = b, u(o, c);
      },
      getClearAlpha: function() {
        return c;
      },
      setClearAlpha: function(T) {
        c = T, u(o, c);
      },
      render: function v(T) {
        let b = !1, R = _(T);
        null === R ? u(o, c) : R && R.isColor && (u(R, 1), b = !0);
        let w = i.xr.getEnvironmentBlendMode();
        'additive' === w ? n.buffers.color.setClear(0, 0, 0, 1, a) : 'alpha-blend' === w && n.buffers.color.setClear(0, 0, 0, 0, a), 
        (i.autoClear || b) && (n.buffers.depth.setTest(!0), n.buffers.depth.setMask(!0), 
        n.buffers.color.setMask(!0), i.clear(i.autoClearColor, i.autoClearDepth, i.autoClearStencil));
      },
      addToRenderList: function m(T, b) {
        let R = _(b);
        R && (R.isCubeTexture || 306 === R.mapping) ? (void 0 === h && (h = new Te(new An(1, 1, 1), new We({
          name: 'BackgroundCubeMaterial',
          uniforms: Xn(Qe.backgroundCube.uniforms),
          vertexShader: Qe.backgroundCube.vertexShader,
          fragmentShader: Qe.backgroundCube.fragmentShader,
          side: 1,
          depthTest: !1,
          depthWrite: !1,
          fog: !1,
          allowOverride: !1
        })), h.geometry.deleteAttribute('normal'), h.geometry.deleteAttribute('uv'), h.onBeforeRender = function(w, P, N) {
          this.matrixWorld.copyPosition(N.matrixWorld);
        }, Object.defineProperty(h.material, 'envMap', {
          get: function() {
            return this.uniforms.envMap.value;
          }
        }), s.update(h)), qn.copy(b.backgroundRotation), qn.x *= -1, qn.y *= -1, qn.z *= -1, 
        R.isCubeTexture && !1 === R.isRenderTargetTexture && (qn.y *= -1, qn.z *= -1), h.material.uniforms.envMap.value = R, 
        h.material.uniforms.flipEnvMap.value = R.isCubeTexture && !1 === R.isRenderTargetTexture ? -1 : 1, 
        h.material.uniforms.backgroundBlurriness.value = b.backgroundBlurriness, h.material.uniforms.backgroundIntensity.value = b.backgroundIntensity, 
        h.material.uniforms.backgroundRotation.value.setFromMatrix4(Rd.makeRotationFromEuler(qn)), 
        h.material.toneMapped = Vt.getTransfer(R.colorSpace) !== qt, (d !== R || f !== R.version || p !== i.toneMapping) && (h.material.needsUpdate = !0, 
        d = R, f = R.version, p = i.toneMapping), h.layers.enableAll(), T.unshift(h, h.geometry, h.material, 0, 0, null)) : R && R.isTexture && (void 0 === l && (l = new Te(new Zi(2, 2), new We({
          name: 'BackgroundMaterial',
          uniforms: Xn(Qe.background.uniforms),
          vertexShader: Qe.background.vertexShader,
          fragmentShader: Qe.background.fragmentShader,
          side: 0,
          depthTest: !1,
          depthWrite: !1,
          fog: !1,
          allowOverride: !1
        })), l.geometry.deleteAttribute('normal'), Object.defineProperty(l.material, 'map', {
          get: function() {
            return this.uniforms.t2D.value;
          }
        }), s.update(l)), l.material.uniforms.t2D.value = R, l.material.uniforms.backgroundIntensity.value = b.backgroundIntensity, 
        l.material.toneMapped = Vt.getTransfer(R.colorSpace) !== qt, !0 === R.matrixAutoUpdate && R.updateMatrix(), 
        l.material.uniforms.uvTransform.value.copy(R.matrix), (d !== R || f !== R.version || p !== i.toneMapping) && (l.material.needsUpdate = !0, 
        d = R, f = R.version, p = i.toneMapping), l.layers.enableAll(), T.unshift(l, l.geometry, l.material, 0, 0, null));
      },
      dispose: function A() {
        void 0 !== h && (h.geometry.dispose(), h.material.dispose(), h = void 0), void 0 !== l && (l.geometry.dispose(), 
        l.material.dispose(), l = void 0);
      }
    };
  }
  function Pd(i, t) {
    let e = i.getParameter(i.MAX_VERTEX_ATTRIBS), n = {}, s = f(null), r = s, a = !1;
    function c() {
      return i.createVertexArray();
    }
    function l(y) {
      return i.bindVertexArray(y);
    }
    function h(y) {
      return i.deleteVertexArray(y);
    }
    function d(y, I, z) {
      let H = !0 === z.wireframe, X = n[y.id];
      void 0 === X && (X = {}, n[y.id] = X);
      let Z = X[I.id];
      void 0 === Z && (Z = {}, X[I.id] = Z);
      let W = Z[H];
      return void 0 === W && (W = f(c()), Z[H] = W), W;
    }
    function f(y) {
      let I = [], z = [], H = [];
      for (let X = 0; X < e; X++) {
        I[X] = 0, z[X] = 0, H[X] = 0;
      }
      return {
        geometry: null,
        program: null,
        wireframe: !1,
        newAttributes: I,
        enabledAttributes: z,
        attributeDivisors: H,
        object: y,
        attributes: {},
        index: null
      };
    }
    function p(y, I, z, H) {
      let X = r.attributes, Z = I.attributes, W = 0, et = z.getAttributes();
      for (let k in et) {
        if (et[k].location >= 0) {
          let ct = X[k], St = Z[k];
          if (void 0 === St && ('instanceMatrix' === k && y.instanceMatrix && (St = y.instanceMatrix), 
          'instanceColor' === k && y.instanceColor && (St = y.instanceColor)), void 0 === ct || ct.attribute !== St || St && ct.data !== St.data) {
            return !0;
          }
          W++;
        }
      }
      return r.attributesNum !== W || r.index !== H;
    }
    function _(y, I, z, H) {
      let X = {}, Z = I.attributes, W = 0, et = z.getAttributes();
      for (let k in et) {
        if (et[k].location >= 0) {
          let ct = Z[k];
          void 0 === ct && ('instanceMatrix' === k && y.instanceMatrix && (ct = y.instanceMatrix), 
          'instanceColor' === k && y.instanceColor && (ct = y.instanceColor));
          let St = {};
          St.attribute = ct, ct && ct.data && (St.data = ct.data), X[k] = St, W++;
        }
      }
      r.attributes = X, r.attributesNum = W, r.index = H;
    }
    function v() {
      let y = r.newAttributes;
      for (let I = 0, z = y.length; I < z; I++) {
        y[I] = 0;
      }
    }
    function m(y) {
      u(y, 0);
    }
    function u(y, I) {
      let z = r.newAttributes, H = r.enabledAttributes, X = r.attributeDivisors;
      z[y] = 1, 0 === H[y] && (i.enableVertexAttribArray(y), H[y] = 1), X[y] !== I && (i.vertexAttribDivisor(y, I), 
      X[y] = I);
    }
    function A() {
      let y = r.newAttributes, I = r.enabledAttributes;
      for (let z = 0, H = I.length; z < H; z++) {
        I[z] !== y[z] && (i.disableVertexAttribArray(z), I[z] = 0);
      }
    }
    function T(y, I, z, H, X, Z, W) {
      !0 === W ? i.vertexAttribIPointer(y, I, z, X, Z) : i.vertexAttribPointer(y, I, z, H, X, Z);
    }
    function b(y, I, z, H) {
      v();
      let X = H.attributes, Z = z.getAttributes(), W = I.defaultAttributeValues;
      for (let et in Z) {
        let k = Z[et];
        if (k.location >= 0) {
          let rt = X[et];
          if (void 0 === rt && ('instanceMatrix' === et && y.instanceMatrix && (rt = y.instanceMatrix), 
          'instanceColor' === et && y.instanceColor && (rt = y.instanceColor)), void 0 !== rt) {
            let ct = rt.normalized, St = rt.itemSize, Ft = t.get(rt);
            if (void 0 === Ft) {
              continue;
            }
            let Jt = Ft.buffer, jt = Ft.type, Wt = Ft.bytesPerElement, q = jt === i.INT || jt === i.UNSIGNED_INT || 1013 === rt.gpuType;
            if (rt.isInterleavedBufferAttribute) {
              let $ = rt.data, dt = $.stride, Rt = rt.offset;
              if ($.isInstancedInterleavedBuffer) {
                for (let Mt = 0; Mt < k.locationSize; Mt++) {
                  u(k.location + Mt, $.meshPerAttribute);
                }
                !0 !== y.isInstancedMesh && void 0 === H._maxInstanceCount && (H._maxInstanceCount = $.meshPerAttribute * $.count);
              } else {
                for (let Mt = 0; Mt < k.locationSize; Mt++) {
                  m(k.location + Mt);
                }
              }
              i.bindBuffer(i.ARRAY_BUFFER, Jt);
              for (let Mt = 0; Mt < k.locationSize; Mt++) {
                T(k.location + Mt, St / k.locationSize, jt, ct, dt * Wt, (Rt + St / k.locationSize * Mt) * Wt, q);
              }
            } else {
              if (rt.isInstancedBufferAttribute) {
                for (let $ = 0; $ < k.locationSize; $++) {
                  u(k.location + $, rt.meshPerAttribute);
                }
                !0 !== y.isInstancedMesh && void 0 === H._maxInstanceCount && (H._maxInstanceCount = rt.meshPerAttribute * rt.count);
              } else {
                for (let $ = 0; $ < k.locationSize; $++) {
                  m(k.location + $);
                }
              }
              i.bindBuffer(i.ARRAY_BUFFER, Jt);
              for (let $ = 0; $ < k.locationSize; $++) {
                T(k.location + $, St / k.locationSize, jt, ct, St * Wt, St / k.locationSize * $ * Wt, q);
              }
            }
          } else if (void 0 !== W) {
            let ct = W[et];
            if (void 0 !== ct) {
              switch (ct.length) {
               case 2:
                i.vertexAttrib2fv(k.location, ct);
                break;

               case 3:
                i.vertexAttrib3fv(k.location, ct);
                break;

               case 4:
                i.vertexAttrib4fv(k.location, ct);
                break;

               default:
                i.vertexAttrib1fv(k.location, ct);
              }
            }
          }
        }
      }
      A();
    }
    function N() {
      M(), a = !0, r !== s && (r = s, l(r.object));
    }
    function M() {
      s.geometry = null, s.program = null, s.wireframe = !1;
    }
    return {
      setup: function o(y, I, z, H, X) {
        let Z = !1, W = d(H, z, I);
        r !== W && (r = W, l(r.object)), Z = p(y, H, z, X), Z && _(y, H, z, X), null !== X && t.update(X, i.ELEMENT_ARRAY_BUFFER), 
        (Z || a) && (a = !1, b(y, I, z, H), null !== X && i.bindBuffer(i.ELEMENT_ARRAY_BUFFER, t.get(X).buffer));
      },
      reset: N,
      resetDefaultState: M,
      dispose: function R() {
        N();
        for (let y in n) {
          let I = n[y];
          for (let z in I) {
            let H = I[z];
            for (let X in H) {
              h(H[X].object), delete H[X];
            }
            delete I[z];
          }
          delete n[y];
        }
      },
      releaseStatesOfGeometry: function w(y) {
        if (void 0 === n[y.id]) {
          return;
        }
        let I = n[y.id];
        for (let z in I) {
          let H = I[z];
          for (let X in H) {
            h(H[X].object), delete H[X];
          }
          delete I[z];
        }
        delete n[y.id];
      },
      releaseStatesOfProgram: function P(y) {
        for (let I in n) {
          let z = n[I];
          if (void 0 === z[y.id]) {
            continue;
          }
          let H = z[y.id];
          for (let X in H) {
            h(H[X].object), delete H[X];
          }
          delete z[y.id];
        }
      },
      initAttributes: v,
      enableAttribute: m,
      disableUnusedAttributes: A
    };
  }
  function Ld(i, t, e) {
    let n;
    function a(l, h, d) {
      0 !== d && (i.drawArraysInstanced(n, l, h, d), e.update(h, n, d));
    }
    this.setMode = function s(l) {
      n = l;
    }, this.render = function r(l, h) {
      i.drawArrays(n, l, h), e.update(h, n, 1);
    }, this.renderInstances = a, this.renderMultiDraw = function o(l, h, d) {
      if (0 === d) {
        return;
      }
      t.get('WEBGL_multi_draw').multiDrawArraysWEBGL(n, l, 0, h, 0, d);
      let p = 0;
      for (let _ = 0; _ < d; _++) {
        p += h[_];
      }
      e.update(p, n, 1);
    }, this.renderMultiDrawInstances = function c(l, h, d, f) {
      if (0 === d) {
        return;
      }
      let p = t.get('WEBGL_multi_draw');
      if (null === p) {
        for (let _ = 0; _ < l.length; _++) {
          a(l[_], h[_], f[_]);
        }
      } else {
        p.multiDrawArraysInstancedWEBGL(n, l, 0, h, 0, f, 0, d);
        let _ = 0;
        for (let v = 0; v < d; v++) {
          _ += h[v] * f[v];
        }
        e.update(_, n, 1);
      }
    };
  }
  function Dd(i, t, e, n) {
    let s;
    function c(P) {
      if ('highp' === P) {
        if (i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.HIGH_FLOAT).precision > 0 && i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision > 0) {
          return 'highp';
        }
        P = 'mediump';
      }
      return 'mediump' === P && i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.MEDIUM_FLOAT).precision > 0 && i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.MEDIUM_FLOAT).precision > 0 ? 'mediump' : 'lowp';
    }
    let l = void 0 !== e.precision ? e.precision : 'highp', h = c(l);
    h !== l && (console.warn('THREE.WebGLRenderer:', l, 'not supported, using', h, 'instead.'), 
    l = h);
    let d = !0 === e.logarithmicDepthBuffer, f = !0 === e.reversedDepthBuffer && t.has('EXT_clip_control'), p = i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS), _ = i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS), v = i.getParameter(i.MAX_TEXTURE_SIZE), m = i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE), u = i.getParameter(i.MAX_VERTEX_ATTRIBS), A = i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS), T = i.getParameter(i.MAX_VARYING_VECTORS), b = i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS), R = _ > 0, w = i.getParameter(i.MAX_SAMPLES);
    return {
      isWebGL2: !0,
      getMaxAnisotropy: function r() {
        if (void 0 !== s) {
          return s;
        }
        if (!0 === t.has('EXT_texture_filter_anisotropic')) {
          let P = t.get('EXT_texture_filter_anisotropic');
          s = i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        } else {
          s = 0;
        }
        return s;
      },
      getMaxPrecision: c,
      textureFormatReadable: function a(P) {
        return !(P !== Oe && n.convert(P) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT));
      },
      textureTypeReadable: function o(P) {
        let N = P === vi && (t.has('EXT_color_buffer_half_float') || t.has('EXT_color_buffer_float'));
        return !(P !== Xe && n.convert(P) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE) && P !== Ke && !N);
      },
      precision: l,
      logarithmicDepthBuffer: d,
      reversedDepthBuffer: f,
      maxTextures: p,
      maxVertexTextures: _,
      maxTextureSize: v,
      maxCubemapSize: m,
      maxAttributes: u,
      maxVertexUniforms: A,
      maxVaryings: T,
      maxFragmentUniforms: b,
      vertexTextures: R,
      maxSamples: w
    };
  }
  function Ud(i) {
    let t = this, e = null, n = 0, s = !1, r = !1, a = new Ye, o = new Lt, c = {
      value: null,
      needsUpdate: !1
    };
    this.uniform = c, this.numPlanes = 0, this.numIntersection = 0, this.init = function(d, f) {
      let p = 0 !== d.length || f || 0 !== n || s;
      return s = f, n = d.length, p;
    }, this.beginShadows = function() {
      r = !0, h(null);
    }, this.endShadows = function() {
      r = !1;
    }, this.setGlobalState = function(d, f) {
      e = h(d, f, 0);
    }, this.setState = function(d, f, p) {
      let _ = d.clippingPlanes, v = d.clipIntersection, m = d.clipShadows, u = i.get(d);
      if (!s || null === _ || 0 === _.length || r && !m) {
        r ? h(null) : l();
      } else {
        let A = r ? 0 : n, T = 4 * A, b = u.clippingState || null;
        c.value = b, b = h(_, f, T, p);
        for (let R = 0; R !== T; ++R) {
          b[R] = e[R];
        }
        u.clippingState = b, this.numIntersection = v ? this.numPlanes : 0, this.numPlanes += A;
      }
    };
    function l() {
      c.value !== e && (c.value = e, c.needsUpdate = n > 0), t.numPlanes = n, t.numIntersection = 0;
    }
    function h(d, f, p, _) {
      let v = null !== d ? d.length : 0, m = null;
      if (0 !== v) {
        if (m = c.value, !0 !== _ || null === m) {
          let u = p + 4 * v, A = f.matrixWorldInverse;
          o.getNormalMatrix(A), (null === m || m.length < u) && (m = new Float32Array(u));
          for (let T = 0, b = p; T !== v; ++T, b += 4) {
            a.copy(d[T]).applyMatrix4(A, o), a.normal.toArray(m, b), m[b + 3] = a.constant;
          }
        }
        c.value = m, c.needsUpdate = !0;
      }
      return t.numPlanes = v, t.numIntersection = 0, m;
    }
  }
  function Nd(i) {
    let t = new WeakMap;
    function e(a, o) {
      return 303 === o ? a.mapping = 301 : 304 === o && (a.mapping = 302), a;
    }
    function s(a) {
      let o = a.target;
      o.removeEventListener('dispose', s);
      let c = t.get(o);
      void 0 !== c && (t.delete(o), c.dispose());
    }
    return {
      get: function n(a) {
        if (a && a.isTexture) {
          let o = a.mapping;
          if (303 === o || 304 === o) {
            if (t.has(a)) {
              let c = t.get(a).texture;
              return e(c, a.mapping);
            }
            {
              let c = a.image;
              if (c && c.height > 0) {
                let l = new Vs(c.height);
                return l.fromEquirectangularTexture(i, a), t.set(a, l), a.addEventListener('dispose', s), 
                e(l.texture, a.mapping);
              }
              return null;
            }
          }
        }
        return a;
      },
      dispose: function r() {
        t = new WeakMap;
      }
    };
  }
  var Nl = [ .125, .215, .35, .446, .526, .582 ], eo = new Qi, Fl = new kt, no = null, io = 0, so = 0, ro = !1, Zn = (1 + Math.sqrt(5)) / 2, Si = 1 / Zn, Ol = [ new F(-Zn, Si, 0), new F(Zn, Si, 0), new F(-Si, 0, Zn), new F(Si, 0, Zn), new F(0, Zn, -Si), new F(0, Zn, Si), new F(-1, 1, -1), new F(1, 1, -1), new F(-1, 1, 1), new F(1, 1, 1) ], Fd = new F, Yr = class {
    constructor(t) {
      this._renderer = t, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, 
      this._lodPlanes = [], this._sizeLods = [], this._sigmas = [], this._blurMaterial = null, 
      this._cubemapMaterial = null, this._equirectMaterial = null, this._compileMaterial(this._blurMaterial);
    }
    fromScene(t, e = 0, n = .1, s = 100, r = {}) {
      let {size: a = 256, position: o = Fd} = r;
      no = this._renderer.getRenderTarget(), io = this._renderer.getActiveCubeFace(), 
      so = this._renderer.getActiveMipmapLevel(), ro = this._renderer.xr.enabled, this._renderer.xr.enabled = !1, 
      this._setSize(a);
      let c = this._allocateTargets();
      return c.depthBuffer = !0, this._sceneToCubeUV(t, n, s, c, o), e > 0 && this._blur(c, 0, 0, e), 
      this._applyPMREM(c), this._cleanup(c), c;
    }
    fromEquirectangular(t, e = null) {
      return this._fromTexture(t, e);
    }
    fromCubemap(t, e = null) {
      return this._fromTexture(t, e);
    }
    compileCubemapShader() {
      null === this._cubemapMaterial && (this._cubemapMaterial = kl(), this._compileMaterial(this._cubemapMaterial));
    }
    compileEquirectangularShader() {
      null === this._equirectMaterial && (this._equirectMaterial = zl(), this._compileMaterial(this._equirectMaterial));
    }
    dispose() {
      this._dispose(), null !== this._cubemapMaterial && this._cubemapMaterial.dispose(), 
      null !== this._equirectMaterial && this._equirectMaterial.dispose();
    }
    _setSize(t) {
      this._lodMax = Math.floor(Math.log2(t)), this._cubeSize = Math.pow(2, this._lodMax);
    }
    _dispose() {
      null !== this._blurMaterial && this._blurMaterial.dispose(), null !== this._pingPongRenderTarget && this._pingPongRenderTarget.dispose();
      for (let t = 0; t < this._lodPlanes.length; t++) {
        this._lodPlanes[t].dispose();
      }
    }
    _cleanup(t) {
      this._renderer.setRenderTarget(no, io, so), this._renderer.xr.enabled = ro, t.scissorTest = !1, 
      Xr(t, 0, 0, t.width, t.height);
    }
    _fromTexture(t, e) {
      301 === t.mapping || 302 === t.mapping ? this._setSize(0 === t.image.length ? 16 : t.image[0].width || t.image[0].image.width) : this._setSize(t.image.width / 4), 
      no = this._renderer.getRenderTarget(), io = this._renderer.getActiveCubeFace(), 
      so = this._renderer.getActiveMipmapLevel(), ro = this._renderer.xr.enabled, this._renderer.xr.enabled = !1;
      let n = e || this._allocateTargets();
      return this._textureToCubeUV(t, n), this._applyPMREM(n), this._cleanup(n), n;
    }
    _allocateTargets() {
      let t = 3 * Math.max(this._cubeSize, 112), e = 4 * this._cubeSize, n = {
        magFilter: He,
        minFilter: He,
        generateMipmaps: !1,
        type: vi,
        format: Oe,
        colorSpace: Vn,
        depthBuffer: !1
      }, s = Bl(t, e, n);
      if (null === this._pingPongRenderTarget || this._pingPongRenderTarget.width !== t || this._pingPongRenderTarget.height !== e) {
        null !== this._pingPongRenderTarget && this._dispose(), this._pingPongRenderTarget = Bl(t, e, n);
        let {_lodMax: r} = this;
        ({sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas} = Od(r)), 
        this._blurMaterial = Bd(r, t, e);
      }
      return s;
    }
    _compileMaterial(t) {
      let e = new Te(this._lodPlanes[0], t);
      this._renderer.compile(e, eo);
    }
    _sceneToCubeUV(t, e, n, s, r) {
      let c = new _e(90, 1, e, n), l = [ 1, -1, 1, 1, 1, 1 ], h = [ 1, 1, 1, -1, -1, -1 ], d = this._renderer, f = d.autoClear, p = d.toneMapping;
      d.getClearColor(Fl), d.toneMapping = 0, d.autoClear = !1, d.state.buffers.depth.getReversed() && (d.setRenderTarget(s), 
      d.clearDepth(), d.setRenderTarget(null));
      let v = new zi({
        name: 'PMREM.Background',
        side: 1,
        depthWrite: !1,
        depthTest: !1
      }), m = new Te(new An, v), u = !1, A = t.background;
      A ? A.isColor && (v.color.copy(A), t.background = null, u = !0) : (v.color.copy(Fl), 
      u = !0);
      for (let T = 0; T < 6; T++) {
        let b = T % 3;
        0 === b ? (c.up.set(0, l[T], 0), c.position.set(r.x, r.y, r.z), c.lookAt(r.x + h[T], r.y, r.z)) : 1 === b ? (c.up.set(0, 0, l[T]), 
        c.position.set(r.x, r.y, r.z), c.lookAt(r.x, r.y + h[T], r.z)) : (c.up.set(0, l[T], 0), 
        c.position.set(r.x, r.y, r.z), c.lookAt(r.x, r.y, r.z + h[T]));
        let R = this._cubeSize;
        Xr(s, b * R, T > 2 ? R : 0, R, R), d.setRenderTarget(s), u && d.render(m, c), d.render(t, c);
      }
      m.geometry.dispose(), m.material.dispose(), d.toneMapping = p, d.autoClear = f, 
      t.background = A;
    }
    _textureToCubeUV(t, e) {
      let n = this._renderer, s = 301 === t.mapping || 302 === t.mapping;
      s ? (null === this._cubemapMaterial && (this._cubemapMaterial = kl()), this._cubemapMaterial.uniforms.flipEnvMap.value = !1 === t.isRenderTargetTexture ? -1 : 1) : null === this._equirectMaterial && (this._equirectMaterial = zl());
      let r = s ? this._cubemapMaterial : this._equirectMaterial, a = new Te(this._lodPlanes[0], r), o = r.uniforms;
      o.envMap.value = t;
      let c = this._cubeSize;
      Xr(e, 0, 0, 3 * c, 2 * c), n.setRenderTarget(e), n.render(a, eo);
    }
    _applyPMREM(t) {
      let e = this._renderer, n = e.autoClear;
      e.autoClear = !1;
      let s = this._lodPlanes.length;
      for (let r = 1; r < s; r++) {
        let a = Math.sqrt(this._sigmas[r] * this._sigmas[r] - this._sigmas[r - 1] * this._sigmas[r - 1]), o = Ol[(s - r - 1) % Ol.length];
        this._blur(t, r - 1, r, a, o);
      }
      e.autoClear = n;
    }
    _blur(t, e, n, s, r) {
      let a = this._pingPongRenderTarget;
      this._halfBlur(t, a, e, n, s, 'latitudinal', r), this._halfBlur(a, t, n, n, s, 'longitudinal', r);
    }
    _halfBlur(t, e, n, s, r, a, o) {
      let c = this._renderer, l = this._blurMaterial;
      'latitudinal' !== a && 'longitudinal' !== a && console.error('blur direction must be either latitudinal or longitudinal!');
      let d = new Te(this._lodPlanes[s], l), f = l.uniforms, p = this._sizeLods[n] - 1, _ = isFinite(r) ? Math.PI / (2 * p) : 2 * Math.PI / 39, v = r / _, m = isFinite(r) ? 1 + Math.floor(3 * v) : 20;
      m > 20 && console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to 20`);
      let u = [], A = 0;
      for (let P = 0; P < 20; ++P) {
        let N = P / v, M = Math.exp(-N * N / 2);
        u.push(M), 0 === P ? A += M : P < m && (A += 2 * M);
      }
      for (let P = 0; P < u.length; P++) {
        u[P] = u[P] / A;
      }
      f.envMap.value = t.texture, f.samples.value = m, f.weights.value = u, f.latitudinal.value = 'latitudinal' === a, 
      o && (f.poleAxis.value = o);
      let {_lodMax: T} = this;
      f.dTheta.value = _, f.mipInt.value = T - n;
      let b = this._sizeLods[s], R = 3 * b * (s > T - 4 ? s - T + 4 : 0), w = 4 * (this._cubeSize - b);
      Xr(e, R, w, 3 * b, 2 * b), c.setRenderTarget(e), c.render(d, eo);
    }
  };
  function Od(i) {
    let t = [], e = [], n = [], s = i, r = i - 4 + 1 + Nl.length;
    for (let a = 0; a < r; a++) {
      let o = Math.pow(2, s);
      e.push(o);
      let c = 1 / o;
      a > i - 4 ? c = Nl[a - i + 4 - 1] : 0 === a && (c = 0), n.push(c);
      let l = 1 / (o - 2), h = -l, d = 1 + l, f = [ h, h, d, h, d, d, h, h, d, d, h, d ], p = 6, _ = 6, v = 3, m = 2, u = 1, A = new Float32Array(v * _ * p), T = new Float32Array(m * _ * p), b = new Float32Array(u * _ * p);
      for (let w = 0; w < p; w++) {
        let P = w % 3 * 2 / 3 - 1, N = w > 2 ? 0 : -1, M = [ P, N, 0, P + 2 / 3, N, 0, P + 2 / 3, N + 1, 0, P, N, 0, P + 2 / 3, N + 1, 0, P, N + 1, 0 ];
        A.set(M, v * _ * w), T.set(f, m * _ * w);
        let y = [ w, w, w, w, w, w ];
        b.set(y, u * _ * w);
      }
      let R = new un;
      R.setAttribute('position', new Ie(A, v)), R.setAttribute('uv', new Ie(T, m)), R.setAttribute('faceIndex', new Ie(b, u)), 
      t.push(R), s > 4 && s--;
    }
    return {
      lodPlanes: t,
      sizeLods: e,
      sigmas: n
    };
  }
  function Bl(i, t, e) {
    let n = new Ze(i, t, e);
    return n.texture.mapping = 306, n.texture.name = 'PMREM.cubeUv', n.scissorTest = !0, 
    n;
  }
  function Xr(i, t, e, n, s) {
    i.viewport.set(t, e, n, s), i.scissor.set(t, e, n, s);
  }
  function Bd(i, t, e) {
    let n = new Float32Array(20), s = new F(0, 1, 0);
    return new We({
      name: 'SphericalGaussianBlur',
      defines: {
        n: 20,
        CUBEUV_TEXEL_WIDTH: 1 / t,
        CUBEUV_TEXEL_HEIGHT: 1 / e,
        CUBEUV_MAX_MIP: `${i}.0`
      },
      uniforms: {
        envMap: {
          value: null
        },
        samples: {
          value: 1
        },
        weights: {
          value: n
        },
        latitudinal: {
          value: !1
        },
        dTheta: {
          value: 0
        },
        mipInt: {
          value: 0
        },
        poleAxis: {
          value: s
        }
      },
      vertexShader: go(),
      fragmentShader: '\n\n\t\t\tprecision mediump float;\n\t\t\tprecision mediump int;\n\n\t\t\tvarying vec3 vOutputDirection;\n\n\t\t\tuniform sampler2D envMap;\n\t\t\tuniform int samples;\n\t\t\tuniform float weights[ n ];\n\t\t\tuniform bool latitudinal;\n\t\t\tuniform float dTheta;\n\t\t\tuniform float mipInt;\n\t\t\tuniform vec3 poleAxis;\n\n\t\t\t#define ENVMAP_TYPE_CUBE_UV\n\t\t\t#include <cube_uv_reflection_fragment>\n\n\t\t\tvec3 getSample( float theta, vec3 axis ) {\n\n\t\t\t\tfloat cosTheta = cos( theta );\n\t\t\t\t// Rodrigues\' axis-angle rotation\n\t\t\t\tvec3 sampleDirection = vOutputDirection * cosTheta\n\t\t\t\t\t+ cross( axis, vOutputDirection ) * sin( theta )\n\t\t\t\t\t+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );\n\n\t\t\t\treturn bilinearCubeUV( envMap, sampleDirection, mipInt );\n\n\t\t\t}\n\n\t\t\tvoid main() {\n\n\t\t\t\tvec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );\n\n\t\t\t\tif ( all( equal( axis, vec3( 0.0 ) ) ) ) {\n\n\t\t\t\t\taxis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );\n\n\t\t\t\t}\n\n\t\t\t\taxis = normalize( axis );\n\n\t\t\t\tgl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );\n\t\t\t\tgl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );\n\n\t\t\t\tfor ( int i = 1; i < n; i++ ) {\n\n\t\t\t\t\tif ( i >= samples ) {\n\n\t\t\t\t\t\tbreak;\n\n\t\t\t\t\t}\n\n\t\t\t\t\tfloat theta = dTheta * float( i );\n\t\t\t\t\tgl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );\n\t\t\t\t\tgl_FragColor.rgb += weights[ i ] * getSample( theta, axis );\n\n\t\t\t\t}\n\n\t\t\t}\n\t\t',
      blending: 0,
      depthTest: !1,
      depthWrite: !1
    });
  }
  function zl() {
    return new We({
      name: 'EquirectangularToCubeUV',
      uniforms: {
        envMap: {
          value: null
        }
      },
      vertexShader: go(),
      fragmentShader: '\n\n\t\t\tprecision mediump float;\n\t\t\tprecision mediump int;\n\n\t\t\tvarying vec3 vOutputDirection;\n\n\t\t\tuniform sampler2D envMap;\n\n\t\t\t#include <common>\n\n\t\t\tvoid main() {\n\n\t\t\t\tvec3 outputDirection = normalize( vOutputDirection );\n\t\t\t\tvec2 uv = equirectUv( outputDirection );\n\n\t\t\t\tgl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );\n\n\t\t\t}\n\t\t',
      blending: 0,
      depthTest: !1,
      depthWrite: !1
    });
  }
  function kl() {
    return new We({
      name: 'CubemapToCubeUV',
      uniforms: {
        envMap: {
          value: null
        },
        flipEnvMap: {
          value: -1
        }
      },
      vertexShader: go(),
      fragmentShader: '\n\n\t\t\tprecision mediump float;\n\t\t\tprecision mediump int;\n\n\t\t\tuniform float flipEnvMap;\n\n\t\t\tvarying vec3 vOutputDirection;\n\n\t\t\tuniform samplerCube envMap;\n\n\t\t\tvoid main() {\n\n\t\t\t\tgl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );\n\n\t\t\t}\n\t\t',
      blending: 0,
      depthTest: !1,
      depthWrite: !1
    });
  }
  function go() {
    return '\n\n\t\tprecision mediump float;\n\t\tprecision mediump int;\n\n\t\tattribute float faceIndex;\n\n\t\tvarying vec3 vOutputDirection;\n\n\t\t// RH coordinate system; PMREM face-indexing convention\n\t\tvec3 getDirection( vec2 uv, float face ) {\n\n\t\t\tuv = 2.0 * uv - 1.0;\n\n\t\t\tvec3 direction = vec3( uv, 1.0 );\n\n\t\t\tif ( face == 0.0 ) {\n\n\t\t\t\tdirection = direction.zyx; // ( 1, v, u ) pos x\n\n\t\t\t} else if ( face == 1.0 ) {\n\n\t\t\t\tdirection = direction.xzy;\n\t\t\t\tdirection.xz *= -1.0; // ( -u, 1, -v ) pos y\n\n\t\t\t} else if ( face == 2.0 ) {\n\n\t\t\t\tdirection.x *= -1.0; // ( -u, v, 1 ) pos z\n\n\t\t\t} else if ( face == 3.0 ) {\n\n\t\t\t\tdirection = direction.zyx;\n\t\t\t\tdirection.xz *= -1.0; // ( -1, v, -u ) neg x\n\n\t\t\t} else if ( face == 4.0 ) {\n\n\t\t\t\tdirection = direction.xzy;\n\t\t\t\tdirection.xy *= -1.0; // ( -u, -1, v ) neg y\n\n\t\t\t} else if ( face == 5.0 ) {\n\n\t\t\t\tdirection.z *= -1.0; // ( u, v, -1 ) neg z\n\n\t\t\t}\n\n\t\t\treturn direction;\n\n\t\t}\n\n\t\tvoid main() {\n\n\t\t\tvOutputDirection = getDirection( uv, faceIndex );\n\t\t\tgl_Position = vec4( position, 1.0 );\n\n\t\t}\n\t';
  }
  function zd(i) {
    let t = new WeakMap, e = null;
    function s(o) {
      let c = 0;
      for (let h = 0; h < 6; h++) {
        void 0 !== o[h] && c++;
      }
      return 6 === c;
    }
    function r(o) {
      let c = o.target;
      c.removeEventListener('dispose', r);
      let l = t.get(c);
      void 0 !== l && (t.delete(c), l.dispose());
    }
    return {
      get: function n(o) {
        if (o && o.isTexture) {
          let c = o.mapping, l = 303 === c || 304 === c, h = 301 === c || 302 === c;
          if (l || h) {
            let d = t.get(o), f = void 0 !== d ? d.texture.pmremVersion : 0;
            if (o.isRenderTargetTexture && o.pmremVersion !== f) {
              return null === e && (e = new Yr(i)), d = l ? e.fromEquirectangular(o, d) : e.fromCubemap(o, d), 
              d.texture.pmremVersion = o.pmremVersion, t.set(o, d), d.texture;
            }
            if (void 0 !== d) {
              return d.texture;
            }
            {
              let p = o.image;
              return l && p && p.height > 0 || h && p && s(p) ? (null === e && (e = new Yr(i)), 
              d = l ? e.fromEquirectangular(o) : e.fromCubemap(o), d.texture.pmremVersion = o.pmremVersion, 
              t.set(o, d), o.addEventListener('dispose', r), d.texture) : null;
            }
          }
        }
        return o;
      },
      dispose: function a() {
        t = new WeakMap, null !== e && (e.dispose(), e = null);
      }
    };
  }
  function kd(i) {
    let t = {};
    function e(n) {
      if (void 0 !== t[n]) {
        return t[n];
      }
      let s;
      switch (n) {
       case 'WEBGL_depth_texture':
        s = i.getExtension('WEBGL_depth_texture') || i.getExtension('MOZ_WEBGL_depth_texture') || i.getExtension('WEBKIT_WEBGL_depth_texture');
        break;

       case 'EXT_texture_filter_anisotropic':
        s = i.getExtension('EXT_texture_filter_anisotropic') || i.getExtension('MOZ_EXT_texture_filter_anisotropic') || i.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
        break;

       case 'WEBGL_compressed_texture_s3tc':
        s = i.getExtension('WEBGL_compressed_texture_s3tc') || i.getExtension('MOZ_WEBGL_compressed_texture_s3tc') || i.getExtension('WEBKIT_WEBGL_compressed_texture_s3tc');
        break;

       case 'WEBGL_compressed_texture_pvrtc':
        s = i.getExtension('WEBGL_compressed_texture_pvrtc') || i.getExtension('WEBKIT_WEBGL_compressed_texture_pvrtc');
        break;

       default:
        s = i.getExtension(n);
      }
      return t[n] = s, s;
    }
    return {
      has: function(n) {
        return null !== e(n);
      },
      init: function() {
        e('EXT_color_buffer_float'), e('WEBGL_clip_cull_distance'), e('OES_texture_float_linear'), 
        e('EXT_color_buffer_half_float'), e('WEBGL_multisampled_render_to_texture'), e('WEBGL_render_shared_exponent');
      },
      get: function(n) {
        let s = e(n);
        return null === s && ui('THREE.WebGLRenderer: ' + n + ' extension not supported.'), 
        s;
      }
    };
  }
  function Vd(i, t, e, n) {
    let s = {}, r = new WeakMap;
    function a(d) {
      let f = d.target;
      null !== f.index && t.remove(f.index);
      for (let _ in f.attributes) {
        t.remove(f.attributes[_]);
      }
      f.removeEventListener('dispose', a), delete s[f.id];
      let p = r.get(f);
      p && (t.remove(p), r.delete(f)), n.releaseStatesOfGeometry(f), !0 === f.isInstancedBufferGeometry && delete f._maxInstanceCount, 
      e.memory.geometries--;
    }
    function l(d) {
      let f = [], p = d.index, _ = d.attributes.position, v = 0;
      if (null !== p) {
        let A = p.array;
        v = p.version;
        for (let T = 0, b = A.length; T < b; T += 3) {
          let R = A[T + 0], w = A[T + 1], P = A[T + 2];
          f.push(R, w, w, P, P, R);
        }
      } else {
        if (void 0 === _) {
          return;
        }
        {
          let A = _.array;
          v = _.version;
          for (let T = 0, b = A.length / 3 - 1; T < b; T += 3) {
            let R = T + 0, w = T + 1, P = T + 2;
            f.push(R, w, w, P, P, R);
          }
        }
      }
      let m = new ($a(f) ? Vi : ki)(f, 1);
      m.version = v;
      let u = r.get(d);
      u && t.remove(u), r.set(d, m);
    }
    return {
      get: function o(d, f) {
        return !0 === s[f.id] || (f.addEventListener('dispose', a), s[f.id] = !0, e.memory.geometries++), 
        f;
      },
      update: function c(d) {
        let f = d.attributes;
        for (let p in f) {
          t.update(f[p], i.ARRAY_BUFFER);
        }
      },
      getWireframeAttribute: function h(d) {
        let f = r.get(d);
        if (f) {
          let p = d.index;
          null !== p && f.version < p.version && l(d);
        } else {
          l(d);
        }
        return r.get(d);
      }
    };
  }
  function Hd(i, t, e) {
    let n;
    let r, a;
    function l(f, p, _) {
      0 !== _ && (i.drawElementsInstanced(n, p, r, f * a, _), e.update(p, n, _));
    }
    this.setMode = function s(f) {
      n = f;
    }, this.setIndex = function o(f) {
      r = f.type, a = f.bytesPerElement;
    }, this.render = function c(f, p) {
      i.drawElements(n, p, r, f * a), e.update(p, n, 1);
    }, this.renderInstances = l, this.renderMultiDraw = function h(f, p, _) {
      if (0 === _) {
        return;
      }
      t.get('WEBGL_multi_draw').multiDrawElementsWEBGL(n, p, 0, r, f, 0, _);
      let m = 0;
      for (let u = 0; u < _; u++) {
        m += p[u];
      }
      e.update(m, n, 1);
    }, this.renderMultiDrawInstances = function d(f, p, _, v) {
      if (0 === _) {
        return;
      }
      let m = t.get('WEBGL_multi_draw');
      if (null === m) {
        for (let u = 0; u < f.length; u++) {
          l(f[u] / a, p[u], v[u]);
        }
      } else {
        m.multiDrawElementsInstancedWEBGL(n, p, 0, r, f, 0, v, 0, _);
        let u = 0;
        for (let A = 0; A < _; A++) {
          u += p[A] * v[A];
        }
        e.update(u, n, 1);
      }
    };
  }
  function Gd(i) {
    let e = {
      frame: 0,
      calls: 0,
      triangles: 0,
      points: 0,
      lines: 0
    };
    return {
      memory: {
        geometries: 0,
        textures: 0
      },
      render: e,
      programs: null,
      autoReset: !0,
      reset: function s() {
        e.calls = 0, e.triangles = 0, e.points = 0, e.lines = 0;
      },
      update: function n(r, a, o) {
        switch (e.calls++, a) {
         case i.TRIANGLES:
          e.triangles += o * (r / 3);
          break;

         case i.LINES:
          e.lines += o * (r / 2);
          break;

         case i.LINE_STRIP:
          e.lines += o * (r - 1);
          break;

         case i.LINE_LOOP:
          e.lines += o * r;
          break;

         case i.POINTS:
          e.points += o * r;
          break;

         default:
          console.error('THREE.WebGLInfo: Unknown draw mode:', a);
        }
      }
    };
  }
  function Wd(i, t, e) {
    let n = new WeakMap, s = new se;
    return {
      update: function r(a, o, c) {
        let l = a.morphTargetInfluences, h = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color, d = void 0 !== h ? h.length : 0, f = n.get(o);
        if (void 0 === f || f.count !== d) {
          let M = function() {
            P.dispose(), n.delete(o), o.removeEventListener('dispose', M);
          };
          void 0 !== f && f.texture.dispose();
          let p = void 0 !== o.morphAttributes.position, _ = void 0 !== o.morphAttributes.normal, v = void 0 !== o.morphAttributes.color, m = o.morphAttributes.position || [], u = o.morphAttributes.normal || [], A = o.morphAttributes.color || [], T = 0;
          !0 === p && (T = 1), !0 === _ && (T = 2), !0 === v && (T = 3);
          let b = o.attributes.position.count * T, R = 1;
          b > t.maxTextureSize && (R = Math.ceil(b / t.maxTextureSize), b = t.maxTextureSize);
          let w = new Float32Array(b * R * 4 * d), P = new Oi(w, b, R, d);
          P.type = Ke, P.needsUpdate = !0;
          let N = 4 * T;
          for (let y = 0; y < d; y++) {
            let I = m[y], z = u[y], H = A[y], X = b * R * 4 * y;
            for (let Z = 0; Z < I.count; Z++) {
              let W = Z * N;
              !0 === p && (s.fromBufferAttribute(I, Z), w[X + W + 0] = s.x, w[X + W + 1] = s.y, 
              w[X + W + 2] = s.z, w[X + W + 3] = 0), !0 === _ && (s.fromBufferAttribute(z, Z), 
              w[X + W + 4] = s.x, w[X + W + 5] = s.y, w[X + W + 6] = s.z, w[X + W + 7] = 0), !0 === v && (s.fromBufferAttribute(H, Z), 
              w[X + W + 8] = s.x, w[X + W + 9] = s.y, w[X + W + 10] = s.z, w[X + W + 11] = 4 === H.itemSize ? s.w : 1);
            }
          }
          f = {
            count: d,
            texture: P,
            size: new Gt(b, R)
          }, n.set(o, f), o.addEventListener('dispose', M);
        }
        if (!0 === a.isInstancedMesh && null !== a.morphTexture) {
          c.getUniforms().setValue(i, 'morphTexture', a.morphTexture, e);
        } else {
          let p = 0;
          for (let v = 0; v < l.length; v++) {
            p += l[v];
          }
          let _ = o.morphTargetsRelative ? 1 : 1 - p;
          c.getUniforms().setValue(i, 'morphTargetBaseInfluence', _), c.getUniforms().setValue(i, 'morphTargetInfluences', l);
        }
        c.getUniforms().setValue(i, 'morphTargetsTexture', f.texture, e), c.getUniforms().setValue(i, 'morphTargetsTextureSize', f.size);
      }
    };
  }
  function Xd(i, t, e, n) {
    let s = new WeakMap;
    function o(c) {
      let l = c.target;
      l.removeEventListener('dispose', o), e.remove(l.instanceMatrix), null !== l.instanceColor && e.remove(l.instanceColor);
    }
    return {
      update: function r(c) {
        let l = n.render.frame, h = c.geometry, d = t.get(c, h);
        if (s.get(d) !== l && (t.update(d), s.set(d, l)), c.isInstancedMesh && (!1 === c.hasEventListener('dispose', o) && c.addEventListener('dispose', o), 
        s.get(c) !== l && (e.update(c.instanceMatrix, i.ARRAY_BUFFER), null !== c.instanceColor && e.update(c.instanceColor, i.ARRAY_BUFFER), 
        s.set(c, l))), c.isSkinnedMesh) {
          let f = c.skeleton;
          s.get(f) !== l && (f.update(), s.set(f, l));
        }
        return d;
      },
      dispose: function a() {
        s = new WeakMap;
      }
    };
  }
  var rc = new Ee, Vl = new qi(1, 1), ac = new Oi, oc = new class extends Ee {
    constructor(t = null, e = 1, n = 1, s = 1) {
      super(null), this.isData3DTexture = !0, this.image = {
        data: t,
        width: e,
        height: n,
        depth: s
      }, this.magFilter = Fe, this.minFilter = Fe, this.wrapR = Sn, this.generateMipmaps = !1, 
      this.flipY = !1, this.unpackAlignment = 1;
    }
  }, lc = new Gi, Hl = [], Gl = [], Wl = new Float32Array(16), Xl = new Float32Array(9), ql = new Float32Array(4);
  function Ti(i, t, e) {
    let n = i[0];
    if (n <= 0 || n > 0) {
      return i;
    }
    let s = t * e, r = Hl[s];
    if (void 0 === r && (r = new Float32Array(s), Hl[s] = r), 0 !== t) {
      n.toArray(r, 0);
      for (let a = 1, o = 0; a !== t; ++a) {
        o += e, i[a].toArray(r, o);
      }
    }
    return r;
  }
  function ce(i, t) {
    if (i.length !== t.length) {
      return !1;
    }
    for (let e = 0, n = i.length; e < n; e++) {
      if (i[e] !== t[e]) {
        return !1;
      }
    }
    return !0;
  }
  function he(i, t) {
    for (let e = 0, n = t.length; e < n; e++) {
      i[e] = t[e];
    }
  }
  function Jr(i, t) {
    let e = Gl[t];
    void 0 === e && (e = new Int32Array(t), Gl[t] = e);
    for (let n = 0; n !== t; ++n) {
      e[n] = i.allocateTextureUnit();
    }
    return e;
  }
  function qd(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1f(this.addr, t), e[0] = t);
  }
  function Yd(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y) && (i.uniform2f(this.addr, t.x, t.y), e[0] = t.x, 
      e[1] = t.y);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform2fv(this.addr, t), he(e, t);
    }
  }
  function Zd(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3f(this.addr, t.x, t.y, t.z), 
      e[0] = t.x, e[1] = t.y, e[2] = t.z);
    } else if (void 0 !== t.r) {
      (e[0] !== t.r || e[1] !== t.g || e[2] !== t.b) && (i.uniform3f(this.addr, t.r, t.g, t.b), 
      e[0] = t.r, e[1] = t.g, e[2] = t.b);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform3fv(this.addr, t), he(e, t);
    }
  }
  function Jd(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4f(this.addr, t.x, t.y, t.z, t.w), 
      e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform4fv(this.addr, t), he(e, t);
    }
  }
  function $d(i, t) {
    let e = this.cache, n = t.elements;
    if (void 0 === n) {
      if (ce(e, t)) {
        return;
      }
      i.uniformMatrix2fv(this.addr, !1, t), he(e, t);
    } else {
      if (ce(e, n)) {
        return;
      }
      ql.set(n), i.uniformMatrix2fv(this.addr, !1, ql), he(e, n);
    }
  }
  function Kd(i, t) {
    let e = this.cache, n = t.elements;
    if (void 0 === n) {
      if (ce(e, t)) {
        return;
      }
      i.uniformMatrix3fv(this.addr, !1, t), he(e, t);
    } else {
      if (ce(e, n)) {
        return;
      }
      Xl.set(n), i.uniformMatrix3fv(this.addr, !1, Xl), he(e, n);
    }
  }
  function Qd(i, t) {
    let e = this.cache, n = t.elements;
    if (void 0 === n) {
      if (ce(e, t)) {
        return;
      }
      i.uniformMatrix4fv(this.addr, !1, t), he(e, t);
    } else {
      if (ce(e, n)) {
        return;
      }
      Wl.set(n), i.uniformMatrix4fv(this.addr, !1, Wl), he(e, n);
    }
  }
  function jd(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1i(this.addr, t), e[0] = t);
  }
  function tf(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y) && (i.uniform2i(this.addr, t.x, t.y), e[0] = t.x, 
      e[1] = t.y);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform2iv(this.addr, t), he(e, t);
    }
  }
  function ef(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3i(this.addr, t.x, t.y, t.z), 
      e[0] = t.x, e[1] = t.y, e[2] = t.z);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform3iv(this.addr, t), he(e, t);
    }
  }
  function nf(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4i(this.addr, t.x, t.y, t.z, t.w), 
      e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform4iv(this.addr, t), he(e, t);
    }
  }
  function sf(i, t) {
    let e = this.cache;
    e[0] !== t && (i.uniform1ui(this.addr, t), e[0] = t);
  }
  function rf(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y) && (i.uniform2ui(this.addr, t.x, t.y), e[0] = t.x, 
      e[1] = t.y);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform2uiv(this.addr, t), he(e, t);
    }
  }
  function af(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3ui(this.addr, t.x, t.y, t.z), 
      e[0] = t.x, e[1] = t.y, e[2] = t.z);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform3uiv(this.addr, t), he(e, t);
    }
  }
  function of(i, t) {
    let e = this.cache;
    if (void 0 !== t.x) {
      (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4ui(this.addr, t.x, t.y, t.z, t.w), 
      e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    } else {
      if (ce(e, t)) {
        return;
      }
      i.uniform4uiv(this.addr, t), he(e, t);
    }
  }
  function lf(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s);
    let r;
    this.type === i.SAMPLER_2D_SHADOW ? (Vl.compareFunction = 515, r = Vl) : r = rc, 
    e.setTexture2D(t || r, s);
  }
  function cf(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s), e.setTexture3D(t || oc, s);
  }
  function hf(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s), e.setTextureCube(t || lc, s);
  }
  function uf(i, t, e) {
    let n = this.cache, s = e.allocateTextureUnit();
    n[0] !== s && (i.uniform1i(this.addr, s), n[0] = s), e.setTexture2DArray(t || ac, s);
  }
  function df(i) {
    switch (i) {
     case 5126:
      return qd;

     case 35664:
      return Yd;

     case 35665:
      return Zd;

     case 35666:
      return Jd;

     case 35674:
      return $d;

     case 35675:
      return Kd;

     case 35676:
      return Qd;

     case 5124:
     case 35670:
      return jd;

     case 35667:
     case 35671:
      return tf;

     case 35668:
     case 35672:
      return ef;

     case 35669:
     case 35673:
      return nf;

     case 5125:
      return sf;

     case 36294:
      return rf;

     case 36295:
      return af;

     case 36296:
      return of;

     case 35678:
     case 36198:
     case 36298:
     case 36306:
     case 35682:
      return lf;

     case 35679:
     case 36299:
     case 36307:
      return cf;

     case 35680:
     case 36300:
     case 36308:
     case 36293:
      return hf;

     case 36289:
     case 36303:
     case 36311:
     case 36292:
      return uf;
    }
  }
  function ff(i, t) {
    i.uniform1fv(this.addr, t);
  }
  function pf(i, t) {
    let e = Ti(t, this.size, 2);
    i.uniform2fv(this.addr, e);
  }
  function mf(i, t) {
    let e = Ti(t, this.size, 3);
    i.uniform3fv(this.addr, e);
  }
  function gf(i, t) {
    let e = Ti(t, this.size, 4);
    i.uniform4fv(this.addr, e);
  }
  function _f(i, t) {
    let e = Ti(t, this.size, 4);
    i.uniformMatrix2fv(this.addr, !1, e);
  }
  function xf(i, t) {
    let e = Ti(t, this.size, 9);
    i.uniformMatrix3fv(this.addr, !1, e);
  }
  function vf(i, t) {
    let e = Ti(t, this.size, 16);
    i.uniformMatrix4fv(this.addr, !1, e);
  }
  function yf(i, t) {
    i.uniform1iv(this.addr, t);
  }
  function Mf(i, t) {
    i.uniform2iv(this.addr, t);
  }
  function Sf(i, t) {
    i.uniform3iv(this.addr, t);
  }
  function bf(i, t) {
    i.uniform4iv(this.addr, t);
  }
  function Ef(i, t) {
    i.uniform1uiv(this.addr, t);
  }
  function Tf(i, t) {
    i.uniform2uiv(this.addr, t);
  }
  function Af(i, t) {
    i.uniform3uiv(this.addr, t);
  }
  function wf(i, t) {
    i.uniform4uiv(this.addr, t);
  }
  function Cf(i, t, e) {
    let n = this.cache, s = t.length, r = Jr(e, s);
    ce(n, r) || (i.uniform1iv(this.addr, r), he(n, r));
    for (let a = 0; a !== s; ++a) {
      e.setTexture2D(t[a] || rc, r[a]);
    }
  }
  function Rf(i, t, e) {
    let n = this.cache, s = t.length, r = Jr(e, s);
    ce(n, r) || (i.uniform1iv(this.addr, r), he(n, r));
    for (let a = 0; a !== s; ++a) {
      e.setTexture3D(t[a] || oc, r[a]);
    }
  }
  function If(i, t, e) {
    let n = this.cache, s = t.length, r = Jr(e, s);
    ce(n, r) || (i.uniform1iv(this.addr, r), he(n, r));
    for (let a = 0; a !== s; ++a) {
      e.setTextureCube(t[a] || lc, r[a]);
    }
  }
  function Pf(i, t, e) {
    let n = this.cache, s = t.length, r = Jr(e, s);
    ce(n, r) || (i.uniform1iv(this.addr, r), he(n, r));
    for (let a = 0; a !== s; ++a) {
      e.setTexture2DArray(t[a] || ac, r[a]);
    }
  }
  function Lf(i) {
    switch (i) {
     case 5126:
      return ff;

     case 35664:
      return pf;

     case 35665:
      return mf;

     case 35666:
      return gf;

     case 35674:
      return _f;

     case 35675:
      return xf;

     case 35676:
      return vf;

     case 5124:
     case 35670:
      return yf;

     case 35667:
     case 35671:
      return Mf;

     case 35668:
     case 35672:
      return Sf;

     case 35669:
     case 35673:
      return bf;

     case 5125:
      return Ef;

     case 36294:
      return Tf;

     case 36295:
      return Af;

     case 36296:
      return wf;

     case 35678:
     case 36198:
     case 36298:
     case 36306:
     case 35682:
      return Cf;

     case 35679:
     case 36299:
     case 36307:
      return Rf;

     case 35680:
     case 36300:
     case 36308:
     case 36293:
      return If;

     case 36289:
     case 36303:
     case 36311:
     case 36292:
      return Pf;
    }
  }
  var oo = class {
    constructor(t, e, n) {
      this.id = t, this.addr = n, this.cache = [], this.type = e.type, this.setValue = df(e.type);
    }
  }, lo = class {
    constructor(t, e, n) {
      this.id = t, this.addr = n, this.cache = [], this.type = e.type, this.size = e.size, 
      this.setValue = Lf(e.type);
    }
  }, co = class {
    constructor(t) {
      this.id = t, this.seq = [], this.map = {};
    }
    setValue(t, e, n) {
      let s = this.seq;
      for (let r = 0, a = s.length; r !== a; ++r) {
        let o = s[r];
        o.setValue(t, e[o.id], n);
      }
    }
  }, ao = /(\w+)(\])?(\[|\.)?/g;
  function Yl(i, t) {
    i.seq.push(t), i.map[t.id] = t;
  }
  function Df(i, t, e) {
    let n = i.name, s = n.length;
    for (ao.lastIndex = 0; ;) {
      let r = ao.exec(n), a = ao.lastIndex, o = r[1], c = ']' === r[2], l = r[3];
      if (c && (o |= 0), void 0 === l || '[' === l && a + 2 === s) {
        Yl(e, void 0 === l ? new oo(o, i, t) : new lo(o, i, t));
        break;
      }
      {
        let d = e.map[o];
        void 0 === d && (d = new co(o), Yl(e, d)), e = d;
      }
    }
  }
  var Ei = class {
    constructor(t, e) {
      this.seq = [], this.map = {};
      let n = t.getProgramParameter(e, t.ACTIVE_UNIFORMS);
      for (let s = 0; s < n; ++s) {
        let r = t.getActiveUniform(e, s), a = t.getUniformLocation(e, r.name);
        Df(r, a, this);
      }
    }
    setValue(t, e, n, s) {
      let r = this.map[e];
      void 0 !== r && r.setValue(t, n, s);
    }
    setOptional(t, e, n) {
      let s = e[n];
      void 0 !== s && this.setValue(t, n, s);
    }
    static upload(t, e, n, s) {
      for (let r = 0, a = e.length; r !== a; ++r) {
        let o = e[r], c = n[o.id];
        !1 !== c.needsUpdate && o.setValue(t, c.value, s);
      }
    }
    static seqWithValue(t, e) {
      let n = [];
      for (let s = 0, r = t.length; s !== r; ++s) {
        let a = t[s];
        a.id in e && n.push(a);
      }
      return n;
    }
  };
  function Zl(i, t, e) {
    let n = i.createShader(t);
    return i.shaderSource(n, e), i.compileShader(n), n;
  }
  var Nf = 0;
  function Ff(i, t) {
    let e = i.split('\n'), n = [], s = Math.max(t - 6, 0), r = Math.min(t + 6, e.length);
    for (let a = s; a < r; a++) {
      let o = a + 1;
      n.push(`${o === t ? '>' : ' '} ${o}: ${e[a]}`);
    }
    return n.join('\n');
  }
  var Jl = new Lt;
  function Of(i) {
    Vt._getMatrix(Jl, Vt.workingColorSpace, i);
    let t = `mat3( ${Jl.elements.map(e => e.toFixed(4))} )`;
    switch (Vt.getTransfer(i)) {
     case Ui:
      return [ t, 'LinearTransferOETF' ];

     case qt:
      return [ t, 'sRGBTransferOETF' ];

     default:
      return console.warn('THREE.WebGLProgram: Unsupported color space: ', i), [ t, 'LinearTransferOETF' ];
    }
  }
  function $l(i, t, e) {
    let n = i.getShaderParameter(t, i.COMPILE_STATUS), r = (i.getShaderInfoLog(t) || '').trim();
    if (n && '' === r) {
      return '';
    }
    let a = /ERROR: 0:(\d+)/.exec(r);
    if (a) {
      let o = parseInt(a[1]);
      return e.toUpperCase() + '\n\n' + r + '\n\n' + Ff(i.getShaderSource(t), o);
    }
    return r;
  }
  function Bf(i, t) {
    let e = Of(t);
    return [ `vec4 ${i}( vec4 value ) {`, `\treturn ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`, '}' ].join('\n');
  }
  function zf(i, t) {
    let e;
    switch (t) {
     case 1:
      e = 'Linear';
      break;

     case 2:
      e = 'Reinhard';
      break;

     case 3:
      e = 'Cineon';
      break;

     case 4:
      e = 'ACESFilmic';
      break;

     case 6:
      e = 'AgX';
      break;

     case 7:
      e = 'Neutral';
      break;

     case 5:
      e = 'Custom';
      break;

     default:
      console.warn('THREE.WebGLProgram: Unsupported toneMapping:', t), e = 'Linear';
    }
    return 'vec3 ' + i + '( vec3 color ) { return ' + e + 'ToneMapping( color ); }';
  }
  var qr = new F;
  function kf() {
    Vt.getLuminanceCoefficients(qr);
    let i = qr.x.toFixed(4), t = qr.y.toFixed(4), e = qr.z.toFixed(4);
    return [ 'float luminance( const in vec3 rgb ) {', `\tconst vec3 weights = vec3( ${i}, ${t}, ${e} );`, '\treturn dot( weights, rgb );', '}' ].join('\n');
  }
  function Vf(i) {
    return [ i.extensionClipCullDistance ? '#extension GL_ANGLE_clip_cull_distance : require' : '', i.extensionMultiDraw ? '#extension GL_ANGLE_multi_draw : require' : '' ].filter(os).join('\n');
  }
  function Hf(i) {
    let t = [];
    for (let e in i) {
      let n = i[e];
      !1 !== n && t.push('#define ' + e + ' ' + n);
    }
    return t.join('\n');
  }
  function Gf(i, t) {
    let e = {}, n = i.getProgramParameter(t, i.ACTIVE_ATTRIBUTES);
    for (let s = 0; s < n; s++) {
      let r = i.getActiveAttrib(t, s), a = r.name, o = 1;
      r.type === i.FLOAT_MAT2 && (o = 2), r.type === i.FLOAT_MAT3 && (o = 3), r.type === i.FLOAT_MAT4 && (o = 4), 
      e[a] = {
        type: r.type,
        location: i.getAttribLocation(t, a),
        locationSize: o
      };
    }
    return e;
  }
  function os(i) {
    return '' !== i;
  }
  function Kl(i, t) {
    let e = t.numSpotLightShadows + t.numSpotLightMaps - t.numSpotLightShadowsWithMaps;
    return i.replace(/NUM_DIR_LIGHTS/g, t.numDirLights).replace(/NUM_SPOT_LIGHTS/g, t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, e).replace(/NUM_RECT_AREA_LIGHTS/g, t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, t.numPointLights).replace(/NUM_HEMI_LIGHTS/g, t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g, t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, t.numPointLightShadows);
  }
  function Ql(i, t) {
    return i.replace(/NUM_CLIPPING_PLANES/g, t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, t.numClippingPlanes - t.numClipIntersection);
  }
  var Wf = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function ho(i) {
    return i.replace(Wf, qf);
  }
  var Xf = new Map;
  function qf(i, t) {
    let e = Nt[t];
    if (void 0 === e) {
      let n = Xf.get(t);
      if (void 0 === n) {
        throw new Error('Can not resolve #include <' + t + '>');
      }
      e = Nt[n], console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', t, n);
    }
    return ho(e);
  }
  var Yf = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function jl(i) {
    return i.replace(Yf, Zf);
  }
  function Zf(i, t, e, n) {
    let s = '';
    for (let r = parseInt(t); r < parseInt(e); r++) {
      s += n.replace(/\[\s*i\s*\]/g, '[ ' + r + ' ]').replace(/UNROLLED_LOOP_INDEX/g, r);
    }
    return s;
  }
  function tc(i) {
    let t = `precision ${i.precision} float;\n\tprecision ${i.precision} int;\n\tprecision ${i.precision} sampler2D;\n\tprecision ${i.precision} samplerCube;\n\tprecision ${i.precision} sampler3D;\n\tprecision ${i.precision} sampler2DArray;\n\tprecision ${i.precision} sampler2DShadow;\n\tprecision ${i.precision} samplerCubeShadow;\n\tprecision ${i.precision} sampler2DArrayShadow;\n\tprecision ${i.precision} isampler2D;\n\tprecision ${i.precision} isampler3D;\n\tprecision ${i.precision} isamplerCube;\n\tprecision ${i.precision} isampler2DArray;\n\tprecision ${i.precision} usampler2D;\n\tprecision ${i.precision} usampler3D;\n\tprecision ${i.precision} usamplerCube;\n\tprecision ${i.precision} usampler2DArray;\n\t`;
    return 'highp' === i.precision ? t += '\n#define HIGH_PRECISION' : 'mediump' === i.precision ? t += '\n#define MEDIUM_PRECISION' : 'lowp' === i.precision && (t += '\n#define LOW_PRECISION'), 
    t;
  }
  function Jf(i) {
    let t = 'SHADOWMAP_TYPE_BASIC';
    return 1 === i.shadowMapType ? t = 'SHADOWMAP_TYPE_PCF' : 2 === i.shadowMapType ? t = 'SHADOWMAP_TYPE_PCF_SOFT' : 3 === i.shadowMapType && (t = 'SHADOWMAP_TYPE_VSM'), 
    t;
  }
  function $f(i) {
    let t = 'ENVMAP_TYPE_CUBE';
    if (i.envMap) {
      switch (i.envMapMode) {
       case 301:
       case 302:
        t = 'ENVMAP_TYPE_CUBE';
        break;

       case 306:
        t = 'ENVMAP_TYPE_CUBE_UV';
      }
    }
    return t;
  }
  function Kf(i) {
    let t = 'ENVMAP_MODE_REFLECTION';
    i.envMap && 302 === i.envMapMode && (t = 'ENVMAP_MODE_REFRACTION');
    return t;
  }
  function Qf(i) {
    let t = 'ENVMAP_BLENDING_NONE';
    if (i.envMap) {
      switch (i.combine) {
       case 0:
        t = 'ENVMAP_BLENDING_MULTIPLY';
        break;

       case 1:
        t = 'ENVMAP_BLENDING_MIX';
        break;

       case 2:
        t = 'ENVMAP_BLENDING_ADD';
      }
    }
    return t;
  }
  function jf(i) {
    let t = i.envMapCubeUVHeight;
    if (null === t) {
      return null;
    }
    let e = Math.log2(t) - 2, n = 1 / t;
    return {
      texelWidth: 1 / (3 * Math.max(Math.pow(2, e), 112)),
      texelHeight: n,
      maxMip: e
    };
  }
  function tp(i, t, e, n) {
    let m, u, s = i.getContext(), r = e.defines, a = e.vertexShader, o = e.fragmentShader, c = Jf(e), l = $f(e), h = Kf(e), d = Qf(e), f = jf(e), p = Vf(e), _ = Hf(r), v = s.createProgram(), A = e.glslVersion ? '#version ' + e.glslVersion + '\n' : '';
    e.isRawShaderMaterial ? (m = [ '#define SHADER_TYPE ' + e.shaderType, '#define SHADER_NAME ' + e.shaderName, _ ].filter(os).join('\n'), 
    m.length > 0 && (m += '\n'), u = [ '#define SHADER_TYPE ' + e.shaderType, '#define SHADER_NAME ' + e.shaderName, _ ].filter(os).join('\n'), 
    u.length > 0 && (u += '\n')) : (m = [ tc(e), '#define SHADER_TYPE ' + e.shaderType, '#define SHADER_NAME ' + e.shaderName, _, e.extensionClipCullDistance ? '#define USE_CLIP_DISTANCE' : '', e.batching ? '#define USE_BATCHING' : '', e.batchingColor ? '#define USE_BATCHING_COLOR' : '', e.instancing ? '#define USE_INSTANCING' : '', e.instancingColor ? '#define USE_INSTANCING_COLOR' : '', e.instancingMorph ? '#define USE_INSTANCING_MORPH' : '', e.useFog && e.fog ? '#define USE_FOG' : '', e.useFog && e.fogExp2 ? '#define FOG_EXP2' : '', e.map ? '#define USE_MAP' : '', e.envMap ? '#define USE_ENVMAP' : '', e.envMap ? '#define ' + h : '', e.lightMap ? '#define USE_LIGHTMAP' : '', e.aoMap ? '#define USE_AOMAP' : '', e.bumpMap ? '#define USE_BUMPMAP' : '', e.normalMap ? '#define USE_NORMALMAP' : '', e.normalMapObjectSpace ? '#define USE_NORMALMAP_OBJECTSPACE' : '', e.normalMapTangentSpace ? '#define USE_NORMALMAP_TANGENTSPACE' : '', e.displacementMap ? '#define USE_DISPLACEMENTMAP' : '', e.emissiveMap ? '#define USE_EMISSIVEMAP' : '', e.anisotropy ? '#define USE_ANISOTROPY' : '', e.anisotropyMap ? '#define USE_ANISOTROPYMAP' : '', e.clearcoatMap ? '#define USE_CLEARCOATMAP' : '', e.clearcoatRoughnessMap ? '#define USE_CLEARCOAT_ROUGHNESSMAP' : '', e.clearcoatNormalMap ? '#define USE_CLEARCOAT_NORMALMAP' : '', e.iridescenceMap ? '#define USE_IRIDESCENCEMAP' : '', e.iridescenceThicknessMap ? '#define USE_IRIDESCENCE_THICKNESSMAP' : '', e.specularMap ? '#define USE_SPECULARMAP' : '', e.specularColorMap ? '#define USE_SPECULAR_COLORMAP' : '', e.specularIntensityMap ? '#define USE_SPECULAR_INTENSITYMAP' : '', e.roughnessMap ? '#define USE_ROUGHNESSMAP' : '', e.metalnessMap ? '#define USE_METALNESSMAP' : '', e.alphaMap ? '#define USE_ALPHAMAP' : '', e.alphaHash ? '#define USE_ALPHAHASH' : '', e.transmission ? '#define USE_TRANSMISSION' : '', e.transmissionMap ? '#define USE_TRANSMISSIONMAP' : '', e.thicknessMap ? '#define USE_THICKNESSMAP' : '', e.sheenColorMap ? '#define USE_SHEEN_COLORMAP' : '', e.sheenRoughnessMap ? '#define USE_SHEEN_ROUGHNESSMAP' : '', e.mapUv ? '#define MAP_UV ' + e.mapUv : '', e.alphaMapUv ? '#define ALPHAMAP_UV ' + e.alphaMapUv : '', e.lightMapUv ? '#define LIGHTMAP_UV ' + e.lightMapUv : '', e.aoMapUv ? '#define AOMAP_UV ' + e.aoMapUv : '', e.emissiveMapUv ? '#define EMISSIVEMAP_UV ' + e.emissiveMapUv : '', e.bumpMapUv ? '#define BUMPMAP_UV ' + e.bumpMapUv : '', e.normalMapUv ? '#define NORMALMAP_UV ' + e.normalMapUv : '', e.displacementMapUv ? '#define DISPLACEMENTMAP_UV ' + e.displacementMapUv : '', e.metalnessMapUv ? '#define METALNESSMAP_UV ' + e.metalnessMapUv : '', e.roughnessMapUv ? '#define ROUGHNESSMAP_UV ' + e.roughnessMapUv : '', e.anisotropyMapUv ? '#define ANISOTROPYMAP_UV ' + e.anisotropyMapUv : '', e.clearcoatMapUv ? '#define CLEARCOATMAP_UV ' + e.clearcoatMapUv : '', e.clearcoatNormalMapUv ? '#define CLEARCOAT_NORMALMAP_UV ' + e.clearcoatNormalMapUv : '', e.clearcoatRoughnessMapUv ? '#define CLEARCOAT_ROUGHNESSMAP_UV ' + e.clearcoatRoughnessMapUv : '', e.iridescenceMapUv ? '#define IRIDESCENCEMAP_UV ' + e.iridescenceMapUv : '', e.iridescenceThicknessMapUv ? '#define IRIDESCENCE_THICKNESSMAP_UV ' + e.iridescenceThicknessMapUv : '', e.sheenColorMapUv ? '#define SHEEN_COLORMAP_UV ' + e.sheenColorMapUv : '', e.sheenRoughnessMapUv ? '#define SHEEN_ROUGHNESSMAP_UV ' + e.sheenRoughnessMapUv : '', e.specularMapUv ? '#define SPECULARMAP_UV ' + e.specularMapUv : '', e.specularColorMapUv ? '#define SPECULAR_COLORMAP_UV ' + e.specularColorMapUv : '', e.specularIntensityMapUv ? '#define SPECULAR_INTENSITYMAP_UV ' + e.specularIntensityMapUv : '', e.transmissionMapUv ? '#define TRANSMISSIONMAP_UV ' + e.transmissionMapUv : '', e.thicknessMapUv ? '#define THICKNESSMAP_UV ' + e.thicknessMapUv : '', e.vertexTangents && !1 === e.flatShading ? '#define USE_TANGENT' : '', e.vertexColors ? '#define USE_COLOR' : '', e.vertexAlphas ? '#define USE_COLOR_ALPHA' : '', e.vertexUv1s ? '#define USE_UV1' : '', e.vertexUv2s ? '#define USE_UV2' : '', e.vertexUv3s ? '#define USE_UV3' : '', e.pointsUvs ? '#define USE_POINTS_UV' : '', e.flatShading ? '#define FLAT_SHADED' : '', e.skinning ? '#define USE_SKINNING' : '', e.morphTargets ? '#define USE_MORPHTARGETS' : '', e.morphNormals && !1 === e.flatShading ? '#define USE_MORPHNORMALS' : '', e.morphColors ? '#define USE_MORPHCOLORS' : '', e.morphTargetsCount > 0 ? '#define MORPHTARGETS_TEXTURE_STRIDE ' + e.morphTextureStride : '', e.morphTargetsCount > 0 ? '#define MORPHTARGETS_COUNT ' + e.morphTargetsCount : '', e.doubleSided ? '#define DOUBLE_SIDED' : '', e.flipSided ? '#define FLIP_SIDED' : '', e.shadowMapEnabled ? '#define USE_SHADOWMAP' : '', e.shadowMapEnabled ? '#define ' + c : '', e.sizeAttenuation ? '#define USE_SIZEATTENUATION' : '', e.numLightProbes > 0 ? '#define USE_LIGHT_PROBES' : '', e.logarithmicDepthBuffer ? '#define USE_LOGARITHMIC_DEPTH_BUFFER' : '', e.reversedDepthBuffer ? '#define USE_REVERSED_DEPTH_BUFFER' : '', 'uniform mat4 modelMatrix;', 'uniform mat4 modelViewMatrix;', 'uniform mat4 projectionMatrix;', 'uniform mat4 viewMatrix;', 'uniform mat3 normalMatrix;', 'uniform vec3 cameraPosition;', 'uniform bool isOrthographic;', '#ifdef USE_INSTANCING', '\tattribute mat4 instanceMatrix;', '#endif', '#ifdef USE_INSTANCING_COLOR', '\tattribute vec3 instanceColor;', '#endif', '#ifdef USE_INSTANCING_MORPH', '\tuniform sampler2D morphTexture;', '#endif', 'attribute vec3 position;', 'attribute vec3 normal;', 'attribute vec2 uv;', '#ifdef USE_UV1', '\tattribute vec2 uv1;', '#endif', '#ifdef USE_UV2', '\tattribute vec2 uv2;', '#endif', '#ifdef USE_UV3', '\tattribute vec2 uv3;', '#endif', '#ifdef USE_TANGENT', '\tattribute vec4 tangent;', '#endif', '#if defined( USE_COLOR_ALPHA )', '\tattribute vec4 color;', '#elif defined( USE_COLOR )', '\tattribute vec3 color;', '#endif', '#ifdef USE_SKINNING', '\tattribute vec4 skinIndex;', '\tattribute vec4 skinWeight;', '#endif', '\n' ].filter(os).join('\n'), 
    u = [ tc(e), '#define SHADER_TYPE ' + e.shaderType, '#define SHADER_NAME ' + e.shaderName, _, e.useFog && e.fog ? '#define USE_FOG' : '', e.useFog && e.fogExp2 ? '#define FOG_EXP2' : '', e.alphaToCoverage ? '#define ALPHA_TO_COVERAGE' : '', e.map ? '#define USE_MAP' : '', e.matcap ? '#define USE_MATCAP' : '', e.envMap ? '#define USE_ENVMAP' : '', e.envMap ? '#define ' + l : '', e.envMap ? '#define ' + h : '', e.envMap ? '#define ' + d : '', f ? '#define CUBEUV_TEXEL_WIDTH ' + f.texelWidth : '', f ? '#define CUBEUV_TEXEL_HEIGHT ' + f.texelHeight : '', f ? '#define CUBEUV_MAX_MIP ' + f.maxMip + '.0' : '', e.lightMap ? '#define USE_LIGHTMAP' : '', e.aoMap ? '#define USE_AOMAP' : '', e.bumpMap ? '#define USE_BUMPMAP' : '', e.normalMap ? '#define USE_NORMALMAP' : '', e.normalMapObjectSpace ? '#define USE_NORMALMAP_OBJECTSPACE' : '', e.normalMapTangentSpace ? '#define USE_NORMALMAP_TANGENTSPACE' : '', e.emissiveMap ? '#define USE_EMISSIVEMAP' : '', e.anisotropy ? '#define USE_ANISOTROPY' : '', e.anisotropyMap ? '#define USE_ANISOTROPYMAP' : '', e.clearcoat ? '#define USE_CLEARCOAT' : '', e.clearcoatMap ? '#define USE_CLEARCOATMAP' : '', e.clearcoatRoughnessMap ? '#define USE_CLEARCOAT_ROUGHNESSMAP' : '', e.clearcoatNormalMap ? '#define USE_CLEARCOAT_NORMALMAP' : '', e.dispersion ? '#define USE_DISPERSION' : '', e.iridescence ? '#define USE_IRIDESCENCE' : '', e.iridescenceMap ? '#define USE_IRIDESCENCEMAP' : '', e.iridescenceThicknessMap ? '#define USE_IRIDESCENCE_THICKNESSMAP' : '', e.specularMap ? '#define USE_SPECULARMAP' : '', e.specularColorMap ? '#define USE_SPECULAR_COLORMAP' : '', e.specularIntensityMap ? '#define USE_SPECULAR_INTENSITYMAP' : '', e.roughnessMap ? '#define USE_ROUGHNESSMAP' : '', e.metalnessMap ? '#define USE_METALNESSMAP' : '', e.alphaMap ? '#define USE_ALPHAMAP' : '', e.alphaTest ? '#define USE_ALPHATEST' : '', e.alphaHash ? '#define USE_ALPHAHASH' : '', e.sheen ? '#define USE_SHEEN' : '', e.sheenColorMap ? '#define USE_SHEEN_COLORMAP' : '', e.sheenRoughnessMap ? '#define USE_SHEEN_ROUGHNESSMAP' : '', e.transmission ? '#define USE_TRANSMISSION' : '', e.transmissionMap ? '#define USE_TRANSMISSIONMAP' : '', e.thicknessMap ? '#define USE_THICKNESSMAP' : '', e.vertexTangents && !1 === e.flatShading ? '#define USE_TANGENT' : '', e.vertexColors || e.instancingColor || e.batchingColor ? '#define USE_COLOR' : '', e.vertexAlphas ? '#define USE_COLOR_ALPHA' : '', e.vertexUv1s ? '#define USE_UV1' : '', e.vertexUv2s ? '#define USE_UV2' : '', e.vertexUv3s ? '#define USE_UV3' : '', e.pointsUvs ? '#define USE_POINTS_UV' : '', e.gradientMap ? '#define USE_GRADIENTMAP' : '', e.flatShading ? '#define FLAT_SHADED' : '', e.doubleSided ? '#define DOUBLE_SIDED' : '', e.flipSided ? '#define FLIP_SIDED' : '', e.shadowMapEnabled ? '#define USE_SHADOWMAP' : '', e.shadowMapEnabled ? '#define ' + c : '', e.premultipliedAlpha ? '#define PREMULTIPLIED_ALPHA' : '', e.numLightProbes > 0 ? '#define USE_LIGHT_PROBES' : '', e.decodeVideoTexture ? '#define DECODE_VIDEO_TEXTURE' : '', e.decodeVideoTextureEmissive ? '#define DECODE_VIDEO_TEXTURE_EMISSIVE' : '', e.logarithmicDepthBuffer ? '#define USE_LOGARITHMIC_DEPTH_BUFFER' : '', e.reversedDepthBuffer ? '#define USE_REVERSED_DEPTH_BUFFER' : '', 'uniform mat4 viewMatrix;', 'uniform vec3 cameraPosition;', 'uniform bool isOrthographic;', 0 !== e.toneMapping ? '#define TONE_MAPPING' : '', 0 !== e.toneMapping ? Nt.tonemapping_pars_fragment : '', 0 !== e.toneMapping ? zf('toneMapping', e.toneMapping) : '', e.dithering ? '#define DITHERING' : '', e.opaque ? '#define OPAQUE' : '', Nt.colorspace_pars_fragment, Bf('linearToOutputTexel', e.outputColorSpace), kf(), e.useDepthPacking ? '#define DEPTH_PACKING ' + e.depthPacking : '', '\n' ].filter(os).join('\n')), 
    a = ho(a), a = Kl(a, e), a = Ql(a, e), o = ho(o), o = Kl(o, e), o = Ql(o, e), a = jl(a), 
    o = jl(o), !0 !== e.isRawShaderMaterial && (A = '#version 300 es\n', m = [ p, '#define attribute in', '#define varying out', '#define texture2D texture' ].join('\n') + '\n' + m, 
    u = [ '#define varying in', '300 es' === e.glslVersion ? '' : 'layout(location = 0) out highp vec4 pc_fragColor;', '300 es' === e.glslVersion ? '' : '#define gl_FragColor pc_fragColor', '#define gl_FragDepthEXT gl_FragDepth', '#define texture2D texture', '#define textureCube texture', '#define texture2DProj textureProj', '#define texture2DLodEXT textureLod', '#define texture2DProjLodEXT textureProjLod', '#define textureCubeLodEXT textureLod', '#define texture2DGradEXT textureGrad', '#define texture2DProjGradEXT textureProjGrad', '#define textureCubeGradEXT textureGrad' ].join('\n') + '\n' + u);
    let T = A + m + a, b = A + u + o, R = Zl(s, s.VERTEX_SHADER, T), w = Zl(s, s.FRAGMENT_SHADER, b);
    s.attachShader(v, R), s.attachShader(v, w), void 0 !== e.index0AttributeName ? s.bindAttribLocation(v, 0, e.index0AttributeName) : !0 === e.morphTargets && s.bindAttribLocation(v, 0, 'position'), 
    s.linkProgram(v);
    function P(I) {
      if (i.debug.checkShaderErrors) {
        let z = s.getProgramInfoLog(v) || '', H = s.getShaderInfoLog(R) || '', X = s.getShaderInfoLog(w) || '', Z = z.trim(), W = H.trim(), et = X.trim(), k = !0, rt = !0;
        if (!1 === s.getProgramParameter(v, s.LINK_STATUS)) {
          if (k = !1, 'function' == typeof i.debug.onShaderError) {
            i.debug.onShaderError(s, v, R, w);
          } else {
            let ct = $l(s, R, 'vertex'), St = $l(s, w, 'fragment');
            console.error('THREE.WebGLProgram: Shader Error ' + s.getError() + ' - VALIDATE_STATUS ' + s.getProgramParameter(v, s.VALIDATE_STATUS) + '\n\nMaterial Name: ' + I.name + '\nMaterial Type: ' + I.type + '\n\nProgram Info Log: ' + Z + '\n' + ct + '\n' + St);
          }
        } else {
          '' !== Z ? console.warn('THREE.WebGLProgram: Program Info Log:', Z) : ('' === W || '' === et) && (rt = !1);
        }
        rt && (I.diagnostics = {
          runnable: k,
          programLog: Z,
          vertexShader: {
            log: W,
            prefix: m
          },
          fragmentShader: {
            log: et,
            prefix: u
          }
        });
      }
      s.deleteShader(R), s.deleteShader(w), N = new Ei(s, v), M = Gf(s, v);
    }
    let N;
    this.getUniforms = function() {
      return void 0 === N && P(this), N;
    };
    let M;
    this.getAttributes = function() {
      return void 0 === M && P(this), M;
    };
    let y = !1 === e.rendererExtensionParallelShaderCompile;
    return this.isReady = function() {
      return !1 === y && (y = s.getProgramParameter(v, 37297)), y;
    }, this.destroy = function() {
      n.releaseStatesOfProgram(this), s.deleteProgram(v), this.program = void 0;
    }, this.type = e.shaderType, this.name = e.shaderName, this.id = Nf++, this.cacheKey = t, 
    this.usedTimes = 1, this.program = v, this.vertexShader = R, this.fragmentShader = w, 
    this;
  }
  var ep = 0, uo = class {
    constructor() {
      this.shaderCache = new Map, this.materialCache = new Map;
    }
    update(t) {
      let e = t.vertexShader, n = t.fragmentShader, s = this._getShaderStage(e), r = this._getShaderStage(n), a = this._getShaderCacheForMaterial(t);
      return !1 === a.has(s) && (a.add(s), s.usedTimes++), !1 === a.has(r) && (a.add(r), 
      r.usedTimes++), this;
    }
    remove(t) {
      let e = this.materialCache.get(t);
      for (let n of e) {
        n.usedTimes--, 0 === n.usedTimes && this.shaderCache.delete(n.code);
      }
      return this.materialCache.delete(t), this;
    }
    getVertexShaderID(t) {
      return this._getShaderStage(t.vertexShader).id;
    }
    getFragmentShaderID(t) {
      return this._getShaderStage(t.fragmentShader).id;
    }
    dispose() {
      this.shaderCache.clear(), this.materialCache.clear();
    }
    _getShaderCacheForMaterial(t) {
      let e = this.materialCache, n = e.get(t);
      return void 0 === n && (n = new Set, e.set(t, n)), n;
    }
    _getShaderStage(t) {
      let e = this.shaderCache, n = e.get(t);
      return void 0 === n && (n = new fo(t), e.set(t, n)), n;
    }
  }, fo = class {
    constructor(t) {
      this.id = ep++, this.code = t, this.usedTimes = 0;
    }
  };
  function np(i, t, e, n, s, r, a) {
    let o = new Bi, c = new uo, l = new Set, h = [], d = s.logarithmicDepthBuffer, f = s.vertexTextures, p = s.precision, _ = {
      MeshDepthMaterial: 'depth',
      MeshDistanceMaterial: 'distanceRGBA',
      MeshNormalMaterial: 'normal',
      MeshBasicMaterial: 'basic',
      MeshLambertMaterial: 'lambert',
      MeshPhongMaterial: 'phong',
      MeshToonMaterial: 'toon',
      MeshStandardMaterial: 'physical',
      MeshPhysicalMaterial: 'physical',
      MeshMatcapMaterial: 'matcap',
      LineBasicMaterial: 'basic',
      LineDashedMaterial: 'dashed',
      PointsMaterial: 'points',
      ShadowMaterial: 'shadow',
      SpriteMaterial: 'sprite'
    };
    function v(M) {
      return l.add(M), 0 === M ? 'uv' : `uv${M}`;
    }
    function A(M, y) {
      M.push(y.precision), M.push(y.outputColorSpace), M.push(y.envMapMode), M.push(y.envMapCubeUVHeight), 
      M.push(y.mapUv), M.push(y.alphaMapUv), M.push(y.lightMapUv), M.push(y.aoMapUv), 
      M.push(y.bumpMapUv), M.push(y.normalMapUv), M.push(y.displacementMapUv), M.push(y.emissiveMapUv), 
      M.push(y.metalnessMapUv), M.push(y.roughnessMapUv), M.push(y.anisotropyMapUv), M.push(y.clearcoatMapUv), 
      M.push(y.clearcoatNormalMapUv), M.push(y.clearcoatRoughnessMapUv), M.push(y.iridescenceMapUv), 
      M.push(y.iridescenceThicknessMapUv), M.push(y.sheenColorMapUv), M.push(y.sheenRoughnessMapUv), 
      M.push(y.specularMapUv), M.push(y.specularColorMapUv), M.push(y.specularIntensityMapUv), 
      M.push(y.transmissionMapUv), M.push(y.thicknessMapUv), M.push(y.combine), M.push(y.fogExp2), 
      M.push(y.sizeAttenuation), M.push(y.morphTargetsCount), M.push(y.morphAttributeCount), 
      M.push(y.numDirLights), M.push(y.numPointLights), M.push(y.numSpotLights), M.push(y.numSpotLightMaps), 
      M.push(y.numHemiLights), M.push(y.numRectAreaLights), M.push(y.numDirLightShadows), 
      M.push(y.numPointLightShadows), M.push(y.numSpotLightShadows), M.push(y.numSpotLightShadowsWithMaps), 
      M.push(y.numLightProbes), M.push(y.shadowMapType), M.push(y.toneMapping), M.push(y.numClippingPlanes), 
      M.push(y.numClipIntersection), M.push(y.depthPacking);
    }
    function T(M, y) {
      o.disableAll(), y.supportsVertexTextures && o.enable(0), y.instancing && o.enable(1), 
      y.instancingColor && o.enable(2), y.instancingMorph && o.enable(3), y.matcap && o.enable(4), 
      y.envMap && o.enable(5), y.normalMapObjectSpace && o.enable(6), y.normalMapTangentSpace && o.enable(7), 
      y.clearcoat && o.enable(8), y.iridescence && o.enable(9), y.alphaTest && o.enable(10), 
      y.vertexColors && o.enable(11), y.vertexAlphas && o.enable(12), y.vertexUv1s && o.enable(13), 
      y.vertexUv2s && o.enable(14), y.vertexUv3s && o.enable(15), y.vertexTangents && o.enable(16), 
      y.anisotropy && o.enable(17), y.alphaHash && o.enable(18), y.batching && o.enable(19), 
      y.dispersion && o.enable(20), y.batchingColor && o.enable(21), y.gradientMap && o.enable(22), 
      M.push(o.mask), o.disableAll(), y.fog && o.enable(0), y.useFog && o.enable(1), y.flatShading && o.enable(2), 
      y.logarithmicDepthBuffer && o.enable(3), y.reversedDepthBuffer && o.enable(4), y.skinning && o.enable(5), 
      y.morphTargets && o.enable(6), y.morphNormals && o.enable(7), y.morphColors && o.enable(8), 
      y.premultipliedAlpha && o.enable(9), y.shadowMapEnabled && o.enable(10), y.doubleSided && o.enable(11), 
      y.flipSided && o.enable(12), y.useDepthPacking && o.enable(13), y.dithering && o.enable(14), 
      y.transmission && o.enable(15), y.sheen && o.enable(16), y.opaque && o.enable(17), 
      y.pointsUvs && o.enable(18), y.decodeVideoTexture && o.enable(19), y.decodeVideoTextureEmissive && o.enable(20), 
      y.alphaToCoverage && o.enable(21), M.push(o.mask);
    }
    return {
      getParameters: function m(M, y, I, z, H) {
        let X = z.fog, Z = H.geometry, W = M.isMeshStandardMaterial ? z.environment : null, et = (M.isMeshStandardMaterial ? e : t).get(M.envMap || W), k = et && 306 === et.mapping ? et.image.height : null, rt = _[M.type];
        null !== M.precision && (p = s.getMaxPrecision(M.precision), p !== M.precision && console.warn('THREE.WebGLProgram.getParameters:', M.precision, 'not supported, using', p, 'instead.'));
        let ct = Z.morphAttributes.position || Z.morphAttributes.normal || Z.morphAttributes.color, St = void 0 !== ct ? ct.length : 0, Ft = 0;
        void 0 !== Z.morphAttributes.position && (Ft = 1), void 0 !== Z.morphAttributes.normal && (Ft = 2), 
        void 0 !== Z.morphAttributes.color && (Ft = 3);
        let Jt, jt, Wt, q;
        if (rt) {
          let Xt = Qe[rt];
          Jt = Xt.vertexShader, jt = Xt.fragmentShader;
        } else {
          Jt = M.vertexShader, jt = M.fragmentShader, c.update(M), Wt = c.getVertexShaderID(M), 
          q = c.getFragmentShaderID(M);
        }
        let $ = i.getRenderTarget(), dt = i.state.buffers.depth.getReversed(), Rt = !0 === H.isInstancedMesh, Mt = !0 === H.isBatchedMesh, zt = !!M.map, fe = !!M.matcap, E = !!et, te = !!M.aoMap, Pt = !!M.lightMap, wt = !!M.bumpMap, mt = !!M.normalMap, ee = !!M.displacementMap, gt = !!M.emissiveMap, Ut = !!M.metalnessMap, ue = !!M.roughnessMap, ae = M.anisotropy > 0, S = M.clearcoat > 0, g = M.dispersion > 0, U = M.iridescence > 0, G = M.sheen > 0, J = M.transmission > 0, V = ae && !!M.anisotropyMap, yt = S && !!M.clearcoatMap, nt = S && !!M.clearcoatNormalMap, _t = S && !!M.clearcoatRoughnessMap, xt = U && !!M.iridescenceMap, j = U && !!M.iridescenceThicknessMap, lt = G && !!M.sheenColorMap, At = G && !!M.sheenRoughnessMap, vt = !!M.specularMap, at = !!M.specularColorMap, Dt = !!M.specularIntensityMap, C = J && !!M.transmissionMap, tt = J && !!M.thicknessMap, it = !!M.gradientMap, ut = !!M.alphaMap, K = M.alphaTest > 0, Y = !!M.alphaHash, pt = !!M.extensions, It = 0;
        M.toneMapped && (null === $ || !0 === $.isXRRenderTarget) && (It = i.toneMapping);
        let $t = {
          shaderID: rt,
          shaderType: M.type,
          shaderName: M.name,
          vertexShader: Jt,
          fragmentShader: jt,
          defines: M.defines,
          customVertexShaderID: Wt,
          customFragmentShaderID: q,
          isRawShaderMaterial: !0 === M.isRawShaderMaterial,
          glslVersion: M.glslVersion,
          precision: p,
          batching: Mt,
          batchingColor: Mt && null !== H._colorsTexture,
          instancing: Rt,
          instancingColor: Rt && null !== H.instanceColor,
          instancingMorph: Rt && null !== H.morphTexture,
          supportsVertexTextures: f,
          outputColorSpace: null === $ ? i.outputColorSpace : !0 === $.isXRRenderTarget ? $.texture.colorSpace : Vn,
          alphaToCoverage: !!M.alphaToCoverage,
          map: zt,
          matcap: fe,
          envMap: E,
          envMapMode: E && et.mapping,
          envMapCubeUVHeight: k,
          aoMap: te,
          lightMap: Pt,
          bumpMap: wt,
          normalMap: mt,
          displacementMap: f && ee,
          emissiveMap: gt,
          normalMapObjectSpace: mt && 1 === M.normalMapType,
          normalMapTangentSpace: mt && 0 === M.normalMapType,
          metalnessMap: Ut,
          roughnessMap: ue,
          anisotropy: ae,
          anisotropyMap: V,
          clearcoat: S,
          clearcoatMap: yt,
          clearcoatNormalMap: nt,
          clearcoatRoughnessMap: _t,
          dispersion: g,
          iridescence: U,
          iridescenceMap: xt,
          iridescenceThicknessMap: j,
          sheen: G,
          sheenColorMap: lt,
          sheenRoughnessMap: At,
          specularMap: vt,
          specularColorMap: at,
          specularIntensityMap: Dt,
          transmission: J,
          transmissionMap: C,
          thicknessMap: tt,
          gradientMap: it,
          opaque: !1 === M.transparent && 1 === M.blending && !1 === M.alphaToCoverage,
          alphaMap: ut,
          alphaTest: K,
          alphaHash: Y,
          combine: M.combine,
          mapUv: zt && v(M.map.channel),
          aoMapUv: te && v(M.aoMap.channel),
          lightMapUv: Pt && v(M.lightMap.channel),
          bumpMapUv: wt && v(M.bumpMap.channel),
          normalMapUv: mt && v(M.normalMap.channel),
          displacementMapUv: ee && v(M.displacementMap.channel),
          emissiveMapUv: gt && v(M.emissiveMap.channel),
          metalnessMapUv: Ut && v(M.metalnessMap.channel),
          roughnessMapUv: ue && v(M.roughnessMap.channel),
          anisotropyMapUv: V && v(M.anisotropyMap.channel),
          clearcoatMapUv: yt && v(M.clearcoatMap.channel),
          clearcoatNormalMapUv: nt && v(M.clearcoatNormalMap.channel),
          clearcoatRoughnessMapUv: _t && v(M.clearcoatRoughnessMap.channel),
          iridescenceMapUv: xt && v(M.iridescenceMap.channel),
          iridescenceThicknessMapUv: j && v(M.iridescenceThicknessMap.channel),
          sheenColorMapUv: lt && v(M.sheenColorMap.channel),
          sheenRoughnessMapUv: At && v(M.sheenRoughnessMap.channel),
          specularMapUv: vt && v(M.specularMap.channel),
          specularColorMapUv: at && v(M.specularColorMap.channel),
          specularIntensityMapUv: Dt && v(M.specularIntensityMap.channel),
          transmissionMapUv: C && v(M.transmissionMap.channel),
          thicknessMapUv: tt && v(M.thicknessMap.channel),
          alphaMapUv: ut && v(M.alphaMap.channel),
          vertexTangents: !!Z.attributes.tangent && (mt || ae),
          vertexColors: M.vertexColors,
          vertexAlphas: !0 === M.vertexColors && !!Z.attributes.color && 4 === Z.attributes.color.itemSize,
          pointsUvs: !0 === H.isPoints && !!Z.attributes.uv && (zt || ut),
          fog: !!X,
          useFog: !0 === M.fog,
          fogExp2: !!X && X.isFogExp2,
          flatShading: !0 === M.flatShading && !1 === M.wireframe,
          sizeAttenuation: !0 === M.sizeAttenuation,
          logarithmicDepthBuffer: d,
          reversedDepthBuffer: dt,
          skinning: !0 === H.isSkinnedMesh,
          morphTargets: void 0 !== Z.morphAttributes.position,
          morphNormals: void 0 !== Z.morphAttributes.normal,
          morphColors: void 0 !== Z.morphAttributes.color,
          morphTargetsCount: St,
          morphTextureStride: Ft,
          numDirLights: y.directional.length,
          numPointLights: y.point.length,
          numSpotLights: y.spot.length,
          numSpotLightMaps: y.spotLightMap.length,
          numRectAreaLights: y.rectArea.length,
          numHemiLights: y.hemi.length,
          numDirLightShadows: y.directionalShadowMap.length,
          numPointLightShadows: y.pointShadowMap.length,
          numSpotLightShadows: y.spotShadowMap.length,
          numSpotLightShadowsWithMaps: y.numSpotLightShadowsWithMaps,
          numLightProbes: y.numLightProbes,
          numClippingPlanes: a.numPlanes,
          numClipIntersection: a.numIntersection,
          dithering: M.dithering,
          shadowMapEnabled: i.shadowMap.enabled && I.length > 0,
          shadowMapType: i.shadowMap.type,
          toneMapping: It,
          decodeVideoTexture: zt && !0 === M.map.isVideoTexture && Vt.getTransfer(M.map.colorSpace) === qt,
          decodeVideoTextureEmissive: gt && !0 === M.emissiveMap.isVideoTexture && Vt.getTransfer(M.emissiveMap.colorSpace) === qt,
          premultipliedAlpha: M.premultipliedAlpha,
          doubleSided: 2 === M.side,
          flipSided: 1 === M.side,
          useDepthPacking: M.depthPacking >= 0,
          depthPacking: M.depthPacking || 0,
          index0AttributeName: M.index0AttributeName,
          extensionClipCullDistance: pt && !0 === M.extensions.clipCullDistance && n.has('WEBGL_clip_cull_distance'),
          extensionMultiDraw: (pt && !0 === M.extensions.multiDraw || Mt) && n.has('WEBGL_multi_draw'),
          rendererExtensionParallelShaderCompile: n.has('KHR_parallel_shader_compile'),
          customProgramCacheKey: M.customProgramCacheKey()
        };
        return $t.vertexUv1s = l.has(1), $t.vertexUv2s = l.has(2), $t.vertexUv3s = l.has(3), 
        l.clear(), $t;
      },
      getProgramCacheKey: function u(M) {
        let y = [];
        if (M.shaderID ? y.push(M.shaderID) : (y.push(M.customVertexShaderID), y.push(M.customFragmentShaderID)), 
        void 0 !== M.defines) {
          for (let I in M.defines) {
            y.push(I), y.push(M.defines[I]);
          }
        }
        return !1 === M.isRawShaderMaterial && (A(y, M), T(y, M), y.push(i.outputColorSpace)), 
        y.push(M.customProgramCacheKey), y.join();
      },
      getUniforms: function b(M) {
        let I, y = _[M.type];
        if (y) {
          let z = Qe[y];
          I = Dl.clone(z.uniforms);
        } else {
          I = M.uniforms;
        }
        return I;
      },
      acquireProgram: function R(M, y) {
        let I;
        for (let z = 0, H = h.length; z < H; z++) {
          let X = h[z];
          if (X.cacheKey === y) {
            I = X, ++I.usedTimes;
            break;
          }
        }
        return void 0 === I && (I = new tp(i, y, M, r), h.push(I)), I;
      },
      releaseProgram: function w(M) {
        if (0 === --M.usedTimes) {
          let y = h.indexOf(M);
          h[y] = h[h.length - 1], h.pop(), M.destroy();
        }
      },
      releaseShaderCache: function P(M) {
        c.remove(M);
      },
      programs: h,
      dispose: function N() {
        c.dispose();
      }
    };
  }
  function ip() {
    let i = new WeakMap;
    return {
      has: function t(a) {
        return i.has(a);
      },
      get: function e(a) {
        let o = i.get(a);
        return void 0 === o && (o = {}, i.set(a, o)), o;
      },
      remove: function n(a) {
        i.delete(a);
      },
      update: function s(a, o, c) {
        i.get(a)[o] = c;
      },
      dispose: function r() {
        i = new WeakMap;
      }
    };
  }
  function sp(i, t) {
    return i.groupOrder !== t.groupOrder ? i.groupOrder - t.groupOrder : i.renderOrder !== t.renderOrder ? i.renderOrder - t.renderOrder : i.material.id !== t.material.id ? i.material.id - t.material.id : i.z !== t.z ? i.z - t.z : i.id - t.id;
  }
  function ec(i, t) {
    return i.groupOrder !== t.groupOrder ? i.groupOrder - t.groupOrder : i.renderOrder !== t.renderOrder ? i.renderOrder - t.renderOrder : i.z !== t.z ? t.z - i.z : i.id - t.id;
  }
  function nc() {
    let i = [], t = 0, e = [], n = [], s = [];
    function a(d, f, p, _, v, m) {
      let u = i[t];
      return void 0 === u ? (u = {
        id: d.id,
        object: d,
        geometry: f,
        material: p,
        groupOrder: _,
        renderOrder: d.renderOrder,
        z: v,
        group: m
      }, i[t] = u) : (u.id = d.id, u.object = d, u.geometry = f, u.material = p, u.groupOrder = _, 
      u.renderOrder = d.renderOrder, u.z = v, u.group = m), t++, u;
    }
    return {
      opaque: e,
      transmissive: n,
      transparent: s,
      init: function r() {
        t = 0, e.length = 0, n.length = 0, s.length = 0;
      },
      push: function o(d, f, p, _, v, m) {
        let u = a(d, f, p, _, v, m);
        p.transmission > 0 ? n.push(u) : !0 === p.transparent ? s.push(u) : e.push(u);
      },
      unshift: function c(d, f, p, _, v, m) {
        let u = a(d, f, p, _, v, m);
        p.transmission > 0 ? n.unshift(u) : !0 === p.transparent ? s.unshift(u) : e.unshift(u);
      },
      finish: function h() {
        for (let d = t, f = i.length; d < f; d++) {
          let p = i[d];
          if (null === p.id) {
            break;
          }
          p.id = null, p.object = null, p.geometry = null, p.material = null, p.group = null;
        }
      },
      sort: function l(d, f) {
        e.length > 1 && e.sort(d || sp), n.length > 1 && n.sort(f || ec), s.length > 1 && s.sort(f || ec);
      }
    };
  }
  function rp() {
    let i = new WeakMap;
    return {
      get: function t(n, s) {
        let a, r = i.get(n);
        return void 0 === r ? (a = new nc, i.set(n, [ a ])) : s >= r.length ? (a = new nc, 
        r.push(a)) : a = r[s], a;
      },
      dispose: function e() {
        i = new WeakMap;
      }
    };
  }
  function ap() {
    let i = {};
    return {
      get: function(t) {
        if (void 0 !== i[t.id]) {
          return i[t.id];
        }
        let e;
        switch (t.type) {
         case 'DirectionalLight':
          e = {
            direction: new F,
            color: new kt
          };
          break;

         case 'SpotLight':
          e = {
            position: new F,
            direction: new F,
            color: new kt,
            distance: 0,
            coneCos: 0,
            penumbraCos: 0,
            decay: 0
          };
          break;

         case 'PointLight':
          e = {
            position: new F,
            color: new kt,
            distance: 0,
            decay: 0
          };
          break;

         case 'HemisphereLight':
          e = {
            direction: new F,
            skyColor: new kt,
            groundColor: new kt
          };
          break;

         case 'RectAreaLight':
          e = {
            color: new kt,
            position: new F,
            halfWidth: new F,
            halfHeight: new F
          };
        }
        return i[t.id] = e, e;
      }
    };
  }
  function op() {
    let i = {};
    return {
      get: function(t) {
        if (void 0 !== i[t.id]) {
          return i[t.id];
        }
        let e;
        switch (t.type) {
         case 'DirectionalLight':
         case 'SpotLight':
          e = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new Gt
          };
          break;

         case 'PointLight':
          e = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new Gt,
            shadowCameraNear: 1,
            shadowCameraFar: 1e3
          };
        }
        return i[t.id] = e, e;
      }
    };
  }
  var lp = 0;
  function cp(i, t) {
    return (t.castShadow ? 2 : 0) - (i.castShadow ? 2 : 0) + (t.map ? 1 : 0) - (i.map ? 1 : 0);
  }
  function hp(i) {
    let t = new ap, e = op(), n = {
      version: 0,
      hash: {
        directionalLength: -1,
        pointLength: -1,
        spotLength: -1,
        rectAreaLength: -1,
        hemiLength: -1,
        numDirectionalShadows: -1,
        numPointShadows: -1,
        numSpotShadows: -1,
        numSpotMaps: -1,
        numLightProbes: -1
      },
      ambient: [ 0, 0, 0 ],
      probe: [],
      directional: [],
      directionalShadow: [],
      directionalShadowMap: [],
      directionalShadowMatrix: [],
      spot: [],
      spotLightMap: [],
      spotShadow: [],
      spotShadowMap: [],
      spotLightMatrix: [],
      rectArea: [],
      rectAreaLTC1: null,
      rectAreaLTC2: null,
      point: [],
      pointShadow: [],
      pointShadowMap: [],
      pointShadowMatrix: [],
      hemi: [],
      numSpotLightShadowsWithMaps: 0,
      numLightProbes: 0
    };
    for (let l = 0; l < 9; l++) {
      n.probe.push(new F);
    }
    let s = new F, r = new oe, a = new oe;
    return {
      setup: function o(l) {
        let h = 0, d = 0, f = 0;
        for (let M = 0; M < 9; M++) {
          n.probe[M].set(0, 0, 0);
        }
        let p = 0, _ = 0, v = 0, m = 0, u = 0, A = 0, T = 0, b = 0, R = 0, w = 0, P = 0;
        l.sort(cp);
        for (let M = 0, y = l.length; M < y; M++) {
          let I = l[M], z = I.color, H = I.intensity, X = I.distance, Z = I.shadow && I.shadow.map ? I.shadow.map.texture : null;
          if (I.isAmbientLight) {
            h += z.r * H, d += z.g * H, f += z.b * H;
          } else if (I.isLightProbe) {
            for (let W = 0; W < 9; W++) {
              n.probe[W].addScaledVector(I.sh.coefficients[W], H);
            }
            P++;
          } else if (I.isDirectionalLight) {
            let W = t.get(I);
            if (W.color.copy(I.color).multiplyScalar(I.intensity), I.castShadow) {
              let et = I.shadow, k = e.get(I);
              k.shadowIntensity = et.intensity, k.shadowBias = et.bias, k.shadowNormalBias = et.normalBias, 
              k.shadowRadius = et.radius, k.shadowMapSize = et.mapSize, n.directionalShadow[p] = k, 
              n.directionalShadowMap[p] = Z, n.directionalShadowMatrix[p] = I.shadow.matrix, A++;
            }
            n.directional[p] = W, p++;
          } else if (I.isSpotLight) {
            let W = t.get(I);
            W.position.setFromMatrixPosition(I.matrixWorld), W.color.copy(z).multiplyScalar(H), 
            W.distance = X, W.coneCos = Math.cos(I.angle), W.penumbraCos = Math.cos(I.angle * (1 - I.penumbra)), 
            W.decay = I.decay, n.spot[v] = W;
            let et = I.shadow;
            if (I.map && (n.spotLightMap[R] = I.map, R++, et.updateMatrices(I), I.castShadow && w++), 
            n.spotLightMatrix[v] = et.matrix, I.castShadow) {
              let k = e.get(I);
              k.shadowIntensity = et.intensity, k.shadowBias = et.bias, k.shadowNormalBias = et.normalBias, 
              k.shadowRadius = et.radius, k.shadowMapSize = et.mapSize, n.spotShadow[v] = k, n.spotShadowMap[v] = Z, 
              b++;
            }
            v++;
          } else if (I.isRectAreaLight) {
            let W = t.get(I);
            W.color.copy(z).multiplyScalar(H), W.halfWidth.set(.5 * I.width, 0, 0), W.halfHeight.set(0, .5 * I.height, 0), 
            n.rectArea[m] = W, m++;
          } else if (I.isPointLight) {
            let W = t.get(I);
            if (W.color.copy(I.color).multiplyScalar(I.intensity), W.distance = I.distance, 
            W.decay = I.decay, I.castShadow) {
              let et = I.shadow, k = e.get(I);
              k.shadowIntensity = et.intensity, k.shadowBias = et.bias, k.shadowNormalBias = et.normalBias, 
              k.shadowRadius = et.radius, k.shadowMapSize = et.mapSize, k.shadowCameraNear = et.camera.near, 
              k.shadowCameraFar = et.camera.far, n.pointShadow[_] = k, n.pointShadowMap[_] = Z, 
              n.pointShadowMatrix[_] = I.shadow.matrix, T++;
            }
            n.point[_] = W, _++;
          } else if (I.isHemisphereLight) {
            let W = t.get(I);
            W.skyColor.copy(I.color).multiplyScalar(H), W.groundColor.copy(I.groundColor).multiplyScalar(H), 
            n.hemi[u] = W, u++;
          }
        }
        m > 0 && (!0 === i.has('OES_texture_float_linear') ? (n.rectAreaLTC1 = st.LTC_FLOAT_1, 
        n.rectAreaLTC2 = st.LTC_FLOAT_2) : (n.rectAreaLTC1 = st.LTC_HALF_1, n.rectAreaLTC2 = st.LTC_HALF_2)), 
        n.ambient[0] = h, n.ambient[1] = d, n.ambient[2] = f;
        let N = n.hash;
        (N.directionalLength !== p || N.pointLength !== _ || N.spotLength !== v || N.rectAreaLength !== m || N.hemiLength !== u || N.numDirectionalShadows !== A || N.numPointShadows !== T || N.numSpotShadows !== b || N.numSpotMaps !== R || N.numLightProbes !== P) && (n.directional.length = p, 
        n.spot.length = v, n.rectArea.length = m, n.point.length = _, n.hemi.length = u, 
        n.directionalShadow.length = A, n.directionalShadowMap.length = A, n.pointShadow.length = T, 
        n.pointShadowMap.length = T, n.spotShadow.length = b, n.spotShadowMap.length = b, 
        n.directionalShadowMatrix.length = A, n.pointShadowMatrix.length = T, n.spotLightMatrix.length = b + R - w, 
        n.spotLightMap.length = R, n.numSpotLightShadowsWithMaps = w, n.numLightProbes = P, 
        N.directionalLength = p, N.pointLength = _, N.spotLength = v, N.rectAreaLength = m, 
        N.hemiLength = u, N.numDirectionalShadows = A, N.numPointShadows = T, N.numSpotShadows = b, 
        N.numSpotMaps = R, N.numLightProbes = P, n.version = lp++);
      },
      setupView: function c(l, h) {
        let d = 0, f = 0, p = 0, _ = 0, v = 0, m = h.matrixWorldInverse;
        for (let u = 0, A = l.length; u < A; u++) {
          let T = l[u];
          if (T.isDirectionalLight) {
            let b = n.directional[d];
            b.direction.setFromMatrixPosition(T.matrixWorld), s.setFromMatrixPosition(T.target.matrixWorld), 
            b.direction.sub(s), b.direction.transformDirection(m), d++;
          } else if (T.isSpotLight) {
            let b = n.spot[p];
            b.position.setFromMatrixPosition(T.matrixWorld), b.position.applyMatrix4(m), b.direction.setFromMatrixPosition(T.matrixWorld), 
            s.setFromMatrixPosition(T.target.matrixWorld), b.direction.sub(s), b.direction.transformDirection(m), 
            p++;
          } else if (T.isRectAreaLight) {
            let b = n.rectArea[_];
            b.position.setFromMatrixPosition(T.matrixWorld), b.position.applyMatrix4(m), a.identity(), 
            r.copy(T.matrixWorld), r.premultiply(m), a.extractRotation(r), b.halfWidth.set(.5 * T.width, 0, 0), 
            b.halfHeight.set(0, .5 * T.height, 0), b.halfWidth.applyMatrix4(a), b.halfHeight.applyMatrix4(a), 
            _++;
          } else if (T.isPointLight) {
            let b = n.point[f];
            b.position.setFromMatrixPosition(T.matrixWorld), b.position.applyMatrix4(m), f++;
          } else if (T.isHemisphereLight) {
            let b = n.hemi[v];
            b.direction.setFromMatrixPosition(T.matrixWorld), b.direction.transformDirection(m), 
            v++;
          }
        }
      },
      state: n
    };
  }
  function ic(i) {
    let t = new hp(i), e = [], n = [];
    let l = {
      lightsArray: e,
      shadowsArray: n,
      camera: null,
      lights: t,
      transmissionRenderTarget: {}
    };
    return {
      init: function s(h) {
        l.camera = h, e.length = 0, n.length = 0;
      },
      state: l,
      setupLights: function o() {
        t.setup(e);
      },
      setupLightsView: function c(h) {
        t.setupView(e, h);
      },
      pushLight: function r(h) {
        e.push(h);
      },
      pushShadow: function a(h) {
        n.push(h);
      }
    };
  }
  function up(i) {
    let t = new WeakMap;
    return {
      get: function e(s, r = 0) {
        let o, a = t.get(s);
        return void 0 === a ? (o = new ic(i), t.set(s, [ o ])) : r >= a.length ? (o = new ic(i), 
        a.push(o)) : o = a[r], o;
      },
      dispose: function n() {
        t = new WeakMap;
      }
    };
  }
  function pp(i, t, e) {
    let n = new mi, s = new Gt, r = new Gt, a = new se, o = new Hs({
      depthPacking: 3201
    }), c = new Gs, l = {}, h = e.maxTextureSize, d = {
      [ln]: 1,
      [Me]: 0,
      [$e]: 2
    }, f = new We({
      defines: {
        VSM_SAMPLES: 8
      },
      uniforms: {
        shadow_pass: {
          value: null
        },
        resolution: {
          value: new Gt
        },
        radius: {
          value: 4
        }
      },
      vertexShader: 'void main() {\n\tgl_Position = vec4( position, 1.0 );\n}',
      fragmentShader: 'uniform sampler2D shadow_pass;\nuniform vec2 resolution;\nuniform float radius;\n#include <packing>\nvoid main() {\n\tconst float samples = float( VSM_SAMPLES );\n\tfloat mean = 0.0;\n\tfloat squared_mean = 0.0;\n\tfloat uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );\n\tfloat uvStart = samples <= 1.0 ? 0.0 : - 1.0;\n\tfor ( float i = 0.0; i < samples; i ++ ) {\n\t\tfloat uvOffset = uvStart + i * uvStride;\n\t\t#ifdef HORIZONTAL_PASS\n\t\t\tvec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );\n\t\t\tmean += distribution.x;\n\t\t\tsquared_mean += distribution.y * distribution.y + distribution.x * distribution.x;\n\t\t#else\n\t\t\tfloat depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );\n\t\t\tmean += depth;\n\t\t\tsquared_mean += depth * depth;\n\t\t#endif\n\t}\n\tmean = mean / samples;\n\tsquared_mean = squared_mean / samples;\n\tfloat std_dev = sqrt( squared_mean - mean * mean );\n\tgl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );\n}'
    }), p = f.clone();
    p.defines.HORIZONTAL_PASS = 1;
    let _ = new un;
    _.setAttribute('position', new Ie(new Float32Array([ -1, -1, .5, 3, -1, .5, -1, 3, .5 ]), 3));
    let v = new Te(_, f), m = this;
    this.enabled = !1, this.autoUpdate = !0, this.needsUpdate = !1, this.type = 1;
    let u = this.type;
    this.render = function(w, P, N) {
      if (!1 === m.enabled || !1 === m.autoUpdate && !1 === m.needsUpdate || 0 === w.length) {
        return;
      }
      let M = i.getRenderTarget(), y = i.getActiveCubeFace(), I = i.getActiveMipmapLevel(), z = i.state;
      z.setBlending(0), !0 === z.buffers.depth.getReversed() ? z.buffers.color.setClear(0, 0, 0, 0) : z.buffers.color.setClear(1, 1, 1, 1), 
      z.buffers.depth.setTest(!0), z.setScissorTest(!1);
      let H = 3 !== u && 3 === this.type, X = 3 === u && 3 !== this.type;
      for (let Z = 0, W = w.length; Z < W; Z++) {
        let et = w[Z], k = et.shadow;
        if (void 0 === k) {
          console.warn('THREE.WebGLShadowMap:', et, 'has no shadow.');
          continue;
        }
        if (!1 === k.autoUpdate && !1 === k.needsUpdate) {
          continue;
        }
        s.copy(k.mapSize);
        let rt = k.getFrameExtents();
        if (s.multiply(rt), r.copy(k.mapSize), (s.x > h || s.y > h) && (s.x > h && (r.x = Math.floor(h / rt.x), 
        s.x = r.x * rt.x, k.mapSize.x = r.x), s.y > h && (r.y = Math.floor(h / rt.y), s.y = r.y * rt.y, 
        k.mapSize.y = r.y)), null === k.map || !0 === H || !0 === X) {
          let St = 3 !== this.type ? {
            minFilter: Fe,
            magFilter: Fe
          } : {};
          null !== k.map && k.map.dispose(), k.map = new Ze(s.x, s.y, St), k.map.texture.name = et.name + '.shadowMap', 
          k.camera.updateProjectionMatrix();
        }
        i.setRenderTarget(k.map), i.clear();
        let ct = k.getViewportCount();
        for (let St = 0; St < ct; St++) {
          let Ft = k.getViewport(St);
          a.set(r.x * Ft.x, r.y * Ft.y, r.x * Ft.z, r.y * Ft.w), z.viewport(a), k.updateMatrices(et, St), 
          n = k.getFrustum(), b(P, N, k.camera, et, this.type);
        }
        !0 !== k.isPointLightShadow && 3 === this.type && A(k, N), k.needsUpdate = !1;
      }
      u = this.type, m.needsUpdate = !1, i.setRenderTarget(M, y, I);
    };
    function A(w, P) {
      let N = t.update(v);
      f.defines.VSM_SAMPLES !== w.blurSamples && (f.defines.VSM_SAMPLES = w.blurSamples, 
      p.defines.VSM_SAMPLES = w.blurSamples, f.needsUpdate = !0, p.needsUpdate = !0), 
      null === w.mapPass && (w.mapPass = new Ze(s.x, s.y)), f.uniforms.shadow_pass.value = w.map.texture, 
      f.uniforms.resolution.value = w.mapSize, f.uniforms.radius.value = w.radius, i.setRenderTarget(w.mapPass), 
      i.clear(), i.renderBufferDirect(P, null, N, f, v, null), p.uniforms.shadow_pass.value = w.mapPass.texture, 
      p.uniforms.resolution.value = w.mapSize, p.uniforms.radius.value = w.radius, i.setRenderTarget(w.map), 
      i.clear(), i.renderBufferDirect(P, null, N, p, v, null);
    }
    function T(w, P, N, M) {
      let y = null, I = !0 === N.isPointLight ? w.customDistanceMaterial : w.customDepthMaterial;
      if (void 0 !== I) {
        y = I;
      } else if (y = !0 === N.isPointLight ? c : o, i.localClippingEnabled && !0 === P.clipShadows && Array.isArray(P.clippingPlanes) && 0 !== P.clippingPlanes.length || P.displacementMap && 0 !== P.displacementScale || P.alphaMap && P.alphaTest > 0 || P.map && P.alphaTest > 0 || !0 === P.alphaToCoverage) {
        let z = y.uuid, H = P.uuid, X = l[z];
        void 0 === X && (X = {}, l[z] = X);
        let Z = X[H];
        void 0 === Z && (Z = y.clone(), X[H] = Z, P.addEventListener('dispose', R)), y = Z;
      }
      if (y.visible = P.visible, y.wireframe = P.wireframe, y.side = 3 === M ? null !== P.shadowSide ? P.shadowSide : P.side : null !== P.shadowSide ? P.shadowSide : d[P.side], 
      y.alphaMap = P.alphaMap, y.alphaTest = !0 === P.alphaToCoverage ? .5 : P.alphaTest, 
      y.map = P.map, y.clipShadows = P.clipShadows, y.clippingPlanes = P.clippingPlanes, 
      y.clipIntersection = P.clipIntersection, y.displacementMap = P.displacementMap, 
      y.displacementScale = P.displacementScale, y.displacementBias = P.displacementBias, 
      y.wireframeLinewidth = P.wireframeLinewidth, y.linewidth = P.linewidth, !0 === N.isPointLight && !0 === y.isMeshDistanceMaterial) {
        let z = i.properties.get(y);
        z.light = N;
      }
      return y;
    }
    function b(w, P, N, M, y) {
      if (!1 === w.visible) {
        return;
      }
      if (w.layers.test(P.layers) && (w.isMesh || w.isLine || w.isPoints) && (w.castShadow || w.receiveShadow && 3 === y) && (!w.frustumCulled || n.intersectsObject(w))) {
        w.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse, w.matrixWorld);
        let H = t.update(w), X = w.material;
        if (Array.isArray(X)) {
          let Z = H.groups;
          for (let W = 0, et = Z.length; W < et; W++) {
            let k = Z[W], rt = X[k.materialIndex];
            if (rt && rt.visible) {
              let ct = T(w, rt, M, y);
              w.onBeforeShadow(i, w, P, N, H, ct, k), i.renderBufferDirect(N, null, H, ct, w, k), 
              w.onAfterShadow(i, w, P, N, H, ct, k);
            }
          }
        } else if (X.visible) {
          let Z = T(w, X, M, y);
          w.onBeforeShadow(i, w, P, N, H, Z, null), i.renderBufferDirect(N, null, H, Z, w, null), 
          w.onAfterShadow(i, w, P, N, H, Z, null);
        }
      }
      let z = w.children;
      for (let H = 0, X = z.length; H < X; H++) {
        b(z[H], P, N, M, y);
      }
    }
    function R(w) {
      w.target.removeEventListener('dispose', R);
      for (let N in l) {
        let M = l[N], y = w.target.uuid;
        y in M && (M[y].dispose(), delete M[y]);
      }
    }
  }
  var mp = {
    [tr]: 1,
    [nr]: 6,
    [ir]: 7,
    [kn]: 5,
    [er]: 0,
    [rr]: 2,
    [ar]: 4,
    [sr]: 3
  };
  function gp(i, t) {
    let r = new function e() {
      let C = !1, tt = new se, it = null, ut = new se(0, 0, 0, 0);
      return {
        setMask: function(K) {
          it !== K && !C && (i.colorMask(K, K, K, K), it = K);
        },
        setLocked: function(K) {
          C = K;
        },
        setClear: function(K, Y, pt, It, $t) {
          !0 === $t && (K *= It, Y *= It, pt *= It), tt.set(K, Y, pt, It), !1 === ut.equals(tt) && (i.clearColor(K, Y, pt, It), 
          ut.copy(tt));
        },
        reset: function() {
          C = !1, it = null, ut.set(-1, 0, 0, 0);
        }
      };
    }, a = new function n() {
      let C = !1, tt = !1, it = null, ut = null, K = null;
      return {
        setReversed: function(Y) {
          if (tt !== Y) {
            let pt = t.get('EXT_clip_control');
            Y ? pt.clipControlEXT(pt.LOWER_LEFT_EXT, pt.ZERO_TO_ONE_EXT) : pt.clipControlEXT(pt.LOWER_LEFT_EXT, pt.NEGATIVE_ONE_TO_ONE_EXT), 
            tt = Y;
            let It = K;
            K = null, this.setClear(It);
          }
        },
        getReversed: function() {
          return tt;
        },
        setTest: function(Y) {
          Y ? $(i.DEPTH_TEST) : dt(i.DEPTH_TEST);
        },
        setMask: function(Y) {
          it !== Y && !C && (i.depthMask(Y), it = Y);
        },
        setFunc: function(Y) {
          if (tt && (Y = mp[Y]), ut !== Y) {
            switch (Y) {
             case 0:
              i.depthFunc(i.NEVER);
              break;

             case 1:
              i.depthFunc(i.ALWAYS);
              break;

             case 2:
              i.depthFunc(i.LESS);
              break;

             case 3:
             default:
              i.depthFunc(i.LEQUAL);
              break;

             case 4:
              i.depthFunc(i.EQUAL);
              break;

             case 5:
              i.depthFunc(i.GEQUAL);
              break;

             case 6:
              i.depthFunc(i.GREATER);
              break;

             case 7:
              i.depthFunc(i.NOTEQUAL);
            }
            ut = Y;
          }
        },
        setLocked: function(Y) {
          C = Y;
        },
        setClear: function(Y) {
          K !== Y && (tt && (Y = 1 - Y), i.clearDepth(Y), K = Y);
        },
        reset: function() {
          C = !1, it = null, ut = null, K = null, tt = !1;
        }
      };
    }, o = new function s() {
      let C = !1, tt = null, it = null, ut = null, K = null, Y = null, pt = null, It = null, $t = null;
      return {
        setTest: function(Xt) {
          C || (Xt ? $(i.STENCIL_TEST) : dt(i.STENCIL_TEST));
        },
        setMask: function(Xt) {
          tt !== Xt && !C && (i.stencilMask(Xt), tt = Xt);
        },
        setFunc: function(Xt, je, qe) {
          (it !== Xt || ut !== je || K !== qe) && (i.stencilFunc(Xt, je, qe), it = Xt, ut = je, 
          K = qe);
        },
        setOp: function(Xt, je, qe) {
          (Y !== Xt || pt !== je || It !== qe) && (i.stencilOp(Xt, je, qe), Y = Xt, pt = je, 
          It = qe);
        },
        setLocked: function(Xt) {
          C = Xt;
        },
        setClear: function(Xt) {
          $t !== Xt && (i.clearStencil(Xt), $t = Xt);
        },
        reset: function() {
          C = !1, tt = null, it = null, ut = null, K = null, Y = null, pt = null, It = null, 
          $t = null;
        }
      };
    }, c = new WeakMap, l = new WeakMap, h = {}, d = {}, f = new WeakMap, p = [], _ = null, v = !1, m = null, u = null, A = null, T = null, b = null, R = null, w = null, P = new kt(0, 0, 0), N = 0, M = !1, y = null, I = null, z = null, H = null, X = null, Z = i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS), W = !1, et = 0, k = i.getParameter(i.VERSION);
    -1 !== k.indexOf('WebGL') ? (et = parseFloat(/^WebGL (\d)/.exec(k)[1]), W = et >= 1) : -1 !== k.indexOf('OpenGL ES') && (et = parseFloat(/^OpenGL ES (\d)/.exec(k)[1]), 
    W = et >= 2);
    let rt = null, ct = {}, St = i.getParameter(i.SCISSOR_BOX), Ft = i.getParameter(i.VIEWPORT), Jt = (new se).fromArray(St), jt = (new se).fromArray(Ft);
    function Wt(C, tt, it, ut) {
      let K = new Uint8Array(4), Y = i.createTexture();
      i.bindTexture(C, Y), i.texParameteri(C, i.TEXTURE_MIN_FILTER, i.NEAREST), i.texParameteri(C, i.TEXTURE_MAG_FILTER, i.NEAREST);
      for (let pt = 0; pt < it; pt++) {
        C === i.TEXTURE_3D || C === i.TEXTURE_2D_ARRAY ? i.texImage3D(tt, 0, i.RGBA, 1, 1, ut, 0, i.RGBA, i.UNSIGNED_BYTE, K) : i.texImage2D(tt + pt, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, K);
      }
      return Y;
    }
    let q = {};
    q[i.TEXTURE_2D] = Wt(i.TEXTURE_2D, i.TEXTURE_2D, 1), q[i.TEXTURE_CUBE_MAP] = Wt(i.TEXTURE_CUBE_MAP, i.TEXTURE_CUBE_MAP_POSITIVE_X, 6), 
    q[i.TEXTURE_2D_ARRAY] = Wt(i.TEXTURE_2D_ARRAY, i.TEXTURE_2D_ARRAY, 1, 1), q[i.TEXTURE_3D] = Wt(i.TEXTURE_3D, i.TEXTURE_3D, 1, 1), 
    r.setClear(0, 0, 0, 1), a.setClear(1), o.setClear(0), $(i.DEPTH_TEST), a.setFunc(3), 
    wt(!1), mt(1), $(i.CULL_FACE), te(0);
    function $(C) {
      !0 !== h[C] && (i.enable(C), h[C] = !0);
    }
    function dt(C) {
      !1 !== h[C] && (i.disable(C), h[C] = !1);
    }
    let fe = {
      [bn]: i.FUNC_ADD,
      [Yo]: i.FUNC_SUBTRACT,
      [Zo]: i.FUNC_REVERSE_SUBTRACT
    };
    fe[103] = i.MIN, fe[104] = i.MAX;
    let E = {
      [Ko]: i.ZERO,
      [Qo]: i.ONE,
      [jo]: i.SRC_COLOR,
      [Is]: i.SRC_ALPHA,
      [rl]: i.SRC_ALPHA_SATURATE,
      [il]: i.DST_COLOR,
      [el]: i.DST_ALPHA,
      [tl]: i.ONE_MINUS_SRC_COLOR,
      [Ps]: i.ONE_MINUS_SRC_ALPHA,
      [sl]: i.ONE_MINUS_DST_COLOR,
      [nl]: i.ONE_MINUS_DST_ALPHA,
      [al]: i.CONSTANT_COLOR,
      [ol]: i.ONE_MINUS_CONSTANT_COLOR,
      [ll]: i.CONSTANT_ALPHA,
      [cl]: i.ONE_MINUS_CONSTANT_ALPHA
    };
    function te(C, tt, it, ut, K, Y, pt, It, $t, Xt) {
      if (0 !== C) {
        if (!1 === v && ($(i.BLEND), v = !0), 5 === C) {
          K = K || tt, Y = Y || it, pt = pt || ut, (tt !== u || K !== b) && (i.blendEquationSeparate(fe[tt], fe[K]), 
          u = tt, b = K), (it !== A || ut !== T || Y !== R || pt !== w) && (i.blendFuncSeparate(E[it], E[ut], E[Y], E[pt]), 
          A = it, T = ut, R = Y, w = pt), (!1 === It.equals(P) || $t !== N) && (i.blendColor(It.r, It.g, It.b, $t), 
          P.copy(It), N = $t), m = C, M = !1;
        } else if (C !== m || Xt !== M) {
          if ((100 !== u || 100 !== b) && (i.blendEquation(i.FUNC_ADD), u = 100, b = 100), 
          Xt) {
            switch (C) {
             case 1:
              i.blendFuncSeparate(i.ONE, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
              break;

             case 2:
              i.blendFunc(i.ONE, i.ONE);
              break;

             case 3:
              i.blendFuncSeparate(i.ZERO, i.ONE_MINUS_SRC_COLOR, i.ZERO, i.ONE);
              break;

             case 4:
              i.blendFuncSeparate(i.DST_COLOR, i.ONE_MINUS_SRC_ALPHA, i.ZERO, i.ONE);
              break;

             default:
              console.error('THREE.WebGLState: Invalid blending: ', C);
            }
          } else {
            switch (C) {
             case 1:
              i.blendFuncSeparate(i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
              break;

             case 2:
              i.blendFuncSeparate(i.SRC_ALPHA, i.ONE, i.ONE, i.ONE);
              break;

             case 3:
              console.error('THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true');
              break;

             case 4:
              console.error('THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true');
              break;

             default:
              console.error('THREE.WebGLState: Invalid blending: ', C);
            }
          }
          A = null, T = null, R = null, w = null, P.set(0, 0, 0), N = 0, m = C, M = Xt;
        }
      } else {
        !0 === v && (dt(i.BLEND), v = !1);
      }
    }
    function wt(C) {
      y !== C && (C ? i.frontFace(i.CW) : i.frontFace(i.CCW), y = C);
    }
    function mt(C) {
      0 !== C ? ($(i.CULL_FACE), C !== I && (1 === C ? i.cullFace(i.BACK) : 2 === C ? i.cullFace(i.FRONT) : i.cullFace(i.FRONT_AND_BACK))) : dt(i.CULL_FACE), 
      I = C;
    }
    function gt(C, tt, it) {
      C ? ($(i.POLYGON_OFFSET_FILL), (H !== tt || X !== it) && (i.polygonOffset(tt, it), 
      H = tt, X = it)) : dt(i.POLYGON_OFFSET_FILL);
    }
    return {
      buffers: {
        color: r,
        depth: a,
        stencil: o
      },
      enable: $,
      disable: dt,
      bindFramebuffer: function Rt(C, tt) {
        return d[C] !== tt && (i.bindFramebuffer(C, tt), d[C] = tt, C === i.DRAW_FRAMEBUFFER && (d[i.FRAMEBUFFER] = tt), 
        C === i.FRAMEBUFFER && (d[i.DRAW_FRAMEBUFFER] = tt), !0);
      },
      drawBuffers: function Mt(C, tt) {
        let it = p, ut = !1;
        if (C) {
          it = f.get(tt), void 0 === it && (it = [], f.set(tt, it));
          let K = C.textures;
          if (it.length !== K.length || it[0] !== i.COLOR_ATTACHMENT0) {
            for (let Y = 0, pt = K.length; Y < pt; Y++) {
              it[Y] = i.COLOR_ATTACHMENT0 + Y;
            }
            it.length = K.length, ut = !0;
          }
        } else {
          it[0] !== i.BACK && (it[0] = i.BACK, ut = !0);
        }
        ut && i.drawBuffers(it);
      },
      useProgram: function zt(C) {
        return _ !== C && (i.useProgram(C), _ = C, !0);
      },
      setBlending: te,
      setMaterial: function Pt(C, tt) {
        2 === C.side ? dt(i.CULL_FACE) : $(i.CULL_FACE);
        let it = 1 === C.side;
        tt && (it = !it), wt(it), 1 === C.blending && !1 === C.transparent ? te(0) : te(C.blending, C.blendEquation, C.blendSrc, C.blendDst, C.blendEquationAlpha, C.blendSrcAlpha, C.blendDstAlpha, C.blendColor, C.blendAlpha, C.premultipliedAlpha), 
        a.setFunc(C.depthFunc), a.setTest(C.depthTest), a.setMask(C.depthWrite), r.setMask(C.colorWrite);
        let ut = C.stencilWrite;
        o.setTest(ut), ut && (o.setMask(C.stencilWriteMask), o.setFunc(C.stencilFunc, C.stencilRef, C.stencilFuncMask), 
        o.setOp(C.stencilFail, C.stencilZFail, C.stencilZPass)), gt(C.polygonOffset, C.polygonOffsetFactor, C.polygonOffsetUnits), 
        !0 === C.alphaToCoverage ? $(i.SAMPLE_ALPHA_TO_COVERAGE) : dt(i.SAMPLE_ALPHA_TO_COVERAGE);
      },
      setFlipSided: wt,
      setCullFace: mt,
      setLineWidth: function ee(C) {
        C !== z && (W && i.lineWidth(C), z = C);
      },
      setPolygonOffset: gt,
      setScissorTest: function Ut(C) {
        C ? $(i.SCISSOR_TEST) : dt(i.SCISSOR_TEST);
      },
      activeTexture: function ue(C) {
        void 0 === C && (C = i.TEXTURE0 + Z - 1), rt !== C && (i.activeTexture(C), rt = C);
      },
      bindTexture: function ae(C, tt, it) {
        void 0 === it && (it = null === rt ? i.TEXTURE0 + Z - 1 : rt);
        let ut = ct[it];
        void 0 === ut && (ut = {
          type: void 0,
          texture: void 0
        }, ct[it] = ut), (ut.type !== C || ut.texture !== tt) && (rt !== it && (i.activeTexture(it), 
        rt = it), i.bindTexture(C, tt || q[C]), ut.type = C, ut.texture = tt);
      },
      unbindTexture: function S() {
        let C = ct[rt];
        void 0 !== C && void 0 !== C.type && (i.bindTexture(C.type, null), C.type = void 0, 
        C.texture = void 0);
      },
      compressedTexImage2D: function g() {
        try {
          i.compressedTexImage2D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      compressedTexImage3D: function U() {
        try {
          i.compressedTexImage3D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      texImage2D: function xt() {
        try {
          i.texImage2D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      texImage3D: function j() {
        try {
          i.texImage3D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      updateUBOMapping: function vt(C, tt) {
        let it = l.get(tt);
        void 0 === it && (it = new WeakMap, l.set(tt, it));
        let ut = it.get(C);
        void 0 === ut && (ut = i.getUniformBlockIndex(tt, C.name), it.set(C, ut));
      },
      uniformBlockBinding: function at(C, tt) {
        let ut = l.get(tt).get(C);
        c.get(tt) !== ut && (i.uniformBlockBinding(tt, ut, C.__bindingPointIndex), c.set(tt, ut));
      },
      texStorage2D: function nt() {
        try {
          i.texStorage2D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      texStorage3D: function _t() {
        try {
          i.texStorage3D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      texSubImage2D: function G() {
        try {
          i.texSubImage2D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      texSubImage3D: function J() {
        try {
          i.texSubImage3D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      compressedTexSubImage2D: function V() {
        try {
          i.compressedTexSubImage2D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      compressedTexSubImage3D: function yt() {
        try {
          i.compressedTexSubImage3D(...arguments);
        } catch (C) {
          console.error('THREE.WebGLState:', C);
        }
      },
      scissor: function lt(C) {
        !1 === Jt.equals(C) && (i.scissor(C.x, C.y, C.z, C.w), Jt.copy(C));
      },
      viewport: function At(C) {
        !1 === jt.equals(C) && (i.viewport(C.x, C.y, C.z, C.w), jt.copy(C));
      },
      reset: function Dt() {
        i.disable(i.BLEND), i.disable(i.CULL_FACE), i.disable(i.DEPTH_TEST), i.disable(i.POLYGON_OFFSET_FILL), 
        i.disable(i.SCISSOR_TEST), i.disable(i.STENCIL_TEST), i.disable(i.SAMPLE_ALPHA_TO_COVERAGE), 
        i.blendEquation(i.FUNC_ADD), i.blendFunc(i.ONE, i.ZERO), i.blendFuncSeparate(i.ONE, i.ZERO, i.ONE, i.ZERO), 
        i.blendColor(0, 0, 0, 0), i.colorMask(!0, !0, !0, !0), i.clearColor(0, 0, 0, 0), 
        i.depthMask(!0), i.depthFunc(i.LESS), a.setReversed(!1), i.clearDepth(1), i.stencilMask(4294967295), 
        i.stencilFunc(i.ALWAYS, 0, 4294967295), i.stencilOp(i.KEEP, i.KEEP, i.KEEP), i.clearStencil(0), 
        i.cullFace(i.BACK), i.frontFace(i.CCW), i.polygonOffset(0, 0), i.activeTexture(i.TEXTURE0), 
        i.bindFramebuffer(i.FRAMEBUFFER, null), i.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), 
        i.bindFramebuffer(i.READ_FRAMEBUFFER, null), i.useProgram(null), i.lineWidth(1), 
        i.scissor(0, 0, i.canvas.width, i.canvas.height), i.viewport(0, 0, i.canvas.width, i.canvas.height), 
        h = {}, rt = null, ct = {}, d = {}, f = new WeakMap, p = [], _ = null, v = !1, m = null, 
        u = null, A = null, T = null, b = null, R = null, w = null, P = new kt(0, 0, 0), 
        N = 0, M = !1, y = null, I = null, z = null, H = null, X = null, Jt.set(0, 0, i.canvas.width, i.canvas.height), 
        jt.set(0, 0, i.canvas.width, i.canvas.height), r.reset(), a.reset(), o.reset();
      }
    };
  }
  function _p(i, t, e, n, s, r, a) {
    let d, o = t.has('WEBGL_multisampled_render_to_texture') ? t.get('WEBGL_multisampled_render_to_texture') : null, c = !(typeof navigator > 'u') && /OculusBrowser/g.test(navigator.userAgent), l = new Gt, h = new WeakMap, f = new WeakMap, p = !1;
    try {
      p = typeof OffscreenCanvas < 'u' && null !== new OffscreenCanvas(1, 1).getContext('2d');
    } catch {}
    function _(S, g) {
      return p ? new OffscreenCanvas(S, g) : Fi('canvas');
    }
    function v(S, g, U) {
      let G = 1, J = ae(S);
      if ((J.width > U || J.height > U) && (G = U / Math.max(J.width, J.height)), G < 1) {
        if (typeof HTMLImageElement < 'u' && S instanceof HTMLImageElement || typeof HTMLCanvasElement < 'u' && S instanceof HTMLCanvasElement || typeof ImageBitmap < 'u' && S instanceof ImageBitmap || typeof VideoFrame < 'u' && S instanceof VideoFrame) {
          let V = Math.floor(G * J.width), yt = Math.floor(G * J.height);
          void 0 === d && (d = _(V, yt));
          let nt = g ? _(V, yt) : d;
          return nt.width = V, nt.height = yt, nt.getContext('2d').drawImage(S, 0, 0, V, yt), 
          console.warn('THREE.WebGLRenderer: Texture has been resized from (' + J.width + 'x' + J.height + ') to (' + V + 'x' + yt + ').'), 
          nt;
        }
        return 'data' in S && console.warn('THREE.WebGLRenderer: Image in DataTexture is too big (' + J.width + 'x' + J.height + ').'), 
        S;
      }
      return S;
    }
    function m(S) {
      return S.generateMipmaps;
    }
    function u(S) {
      i.generateMipmap(S);
    }
    function A(S) {
      return S.isWebGLCubeRenderTarget ? i.TEXTURE_CUBE_MAP : S.isWebGL3DRenderTarget ? i.TEXTURE_3D : S.isWebGLArrayRenderTarget || S.isCompressedArrayTexture ? i.TEXTURE_2D_ARRAY : i.TEXTURE_2D;
    }
    function T(S, g, U, G, J = !1) {
      if (null !== S) {
        if (void 0 !== i[S]) {
          return i[S];
        }
        console.warn('THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format \'' + S + '\'');
      }
      let V = g;
      if (g === i.RED && (U === i.FLOAT && (V = i.R32F), U === i.HALF_FLOAT && (V = i.R16F), 
      U === i.UNSIGNED_BYTE && (V = i.R8)), g === i.RED_INTEGER && (U === i.UNSIGNED_BYTE && (V = i.R8UI), 
      U === i.UNSIGNED_SHORT && (V = i.R16UI), U === i.UNSIGNED_INT && (V = i.R32UI), 
      U === i.BYTE && (V = i.R8I), U === i.SHORT && (V = i.R16I), U === i.INT && (V = i.R32I)), 
      g === i.RG && (U === i.FLOAT && (V = i.RG32F), U === i.HALF_FLOAT && (V = i.RG16F), 
      U === i.UNSIGNED_BYTE && (V = i.RG8)), g === i.RG_INTEGER && (U === i.UNSIGNED_BYTE && (V = i.RG8UI), 
      U === i.UNSIGNED_SHORT && (V = i.RG16UI), U === i.UNSIGNED_INT && (V = i.RG32UI), 
      U === i.BYTE && (V = i.RG8I), U === i.SHORT && (V = i.RG16I), U === i.INT && (V = i.RG32I)), 
      g === i.RGB_INTEGER && (U === i.UNSIGNED_BYTE && (V = i.RGB8UI), U === i.UNSIGNED_SHORT && (V = i.RGB16UI), 
      U === i.UNSIGNED_INT && (V = i.RGB32UI), U === i.BYTE && (V = i.RGB8I), U === i.SHORT && (V = i.RGB16I), 
      U === i.INT && (V = i.RGB32I)), g === i.RGBA_INTEGER && (U === i.UNSIGNED_BYTE && (V = i.RGBA8UI), 
      U === i.UNSIGNED_SHORT && (V = i.RGBA16UI), U === i.UNSIGNED_INT && (V = i.RGBA32UI), 
      U === i.BYTE && (V = i.RGBA8I), U === i.SHORT && (V = i.RGBA16I), U === i.INT && (V = i.RGBA32I)), 
      g === i.RGB && (U === i.UNSIGNED_INT_5_9_9_9_REV && (V = i.RGB9_E5), U === i.UNSIGNED_INT_10F_11F_11F_REV && (V = i.R11F_G11F_B10F)), 
      g === i.RGBA) {
        let yt = J ? Ui : Vt.getTransfer(G);
        U === i.FLOAT && (V = i.RGBA32F), U === i.HALF_FLOAT && (V = i.RGBA16F), U === i.UNSIGNED_BYTE && (V = yt === qt ? i.SRGB8_ALPHA8 : i.RGBA8), 
        U === i.UNSIGNED_SHORT_4_4_4_4 && (V = i.RGBA4), U === i.UNSIGNED_SHORT_5_5_5_1 && (V = i.RGB5_A1);
      }
      return (V === i.R16F || V === i.R32F || V === i.RG16F || V === i.RG32F || V === i.RGBA16F || V === i.RGBA32F) && t.get('EXT_color_buffer_float'), 
      V;
    }
    function b(S, g) {
      let U;
      return S ? null === g || g === In || g === yi ? U = i.DEPTH24_STENCIL8 : g === Ke ? U = i.DEPTH32F_STENCIL8 : g === xi && (U = i.DEPTH24_STENCIL8, 
      console.warn('DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.')) : null === g || g === In || g === yi ? U = i.DEPTH_COMPONENT24 : g === Ke ? U = i.DEPTH_COMPONENT32F : g === xi && (U = i.DEPTH_COMPONENT16), 
      U;
    }
    function R(S, g) {
      return !0 === m(S) || S.isFramebufferTexture && S.minFilter !== Fe && S.minFilter !== He ? Math.log2(Math.max(g.width, g.height)) + 1 : void 0 !== S.mipmaps && S.mipmaps.length > 0 ? S.mipmaps.length : S.isCompressedTexture && Array.isArray(S.image) ? g.mipmaps.length : 1;
    }
    function w(S) {
      let g = S.target;
      g.removeEventListener('dispose', w), N(g), g.isVideoTexture && h.delete(g);
    }
    function P(S) {
      let g = S.target;
      g.removeEventListener('dispose', P), y(g);
    }
    function N(S) {
      let g = n.get(S);
      if (void 0 === g.__webglInit) {
        return;
      }
      let U = S.source, G = f.get(U);
      if (G) {
        let J = G[g.__cacheKey];
        J.usedTimes--, 0 === J.usedTimes && M(S), 0 === Object.keys(G).length && f.delete(U);
      }
      n.remove(S);
    }
    function M(S) {
      let g = n.get(S);
      i.deleteTexture(g.__webglTexture);
      let U = S.source, G = f.get(U);
      delete G[g.__cacheKey], a.memory.textures--;
    }
    function y(S) {
      let g = n.get(S);
      if (S.depthTexture && (S.depthTexture.dispose(), n.remove(S.depthTexture)), S.isWebGLCubeRenderTarget) {
        for (let G = 0; G < 6; G++) {
          if (Array.isArray(g.__webglFramebuffer[G])) {
            for (let J = 0; J < g.__webglFramebuffer[G].length; J++) {
              i.deleteFramebuffer(g.__webglFramebuffer[G][J]);
            }
          } else {
            i.deleteFramebuffer(g.__webglFramebuffer[G]);
          }
          g.__webglDepthbuffer && i.deleteRenderbuffer(g.__webglDepthbuffer[G]);
        }
      } else {
        if (Array.isArray(g.__webglFramebuffer)) {
          for (let G = 0; G < g.__webglFramebuffer.length; G++) {
            i.deleteFramebuffer(g.__webglFramebuffer[G]);
          }
        } else {
          i.deleteFramebuffer(g.__webglFramebuffer);
        }
        if (g.__webglDepthbuffer && i.deleteRenderbuffer(g.__webglDepthbuffer), g.__webglMultisampledFramebuffer && i.deleteFramebuffer(g.__webglMultisampledFramebuffer), 
        g.__webglColorRenderbuffer) {
          for (let G = 0; G < g.__webglColorRenderbuffer.length; G++) {
            g.__webglColorRenderbuffer[G] && i.deleteRenderbuffer(g.__webglColorRenderbuffer[G]);
          }
        }
        g.__webglDepthRenderbuffer && i.deleteRenderbuffer(g.__webglDepthRenderbuffer);
      }
      let U = S.textures;
      for (let G = 0, J = U.length; G < J; G++) {
        let V = n.get(U[G]);
        V.__webglTexture && (i.deleteTexture(V.__webglTexture), a.memory.textures--), n.remove(U[G]);
      }
      n.remove(S);
    }
    let I = 0;
    function X(S) {
      let g = [];
      return g.push(S.wrapS), g.push(S.wrapT), g.push(S.wrapR || 0), g.push(S.magFilter), 
      g.push(S.minFilter), g.push(S.anisotropy), g.push(S.internalFormat), g.push(S.format), 
      g.push(S.type), g.push(S.generateMipmaps), g.push(S.premultiplyAlpha), g.push(S.flipY), 
      g.push(S.unpackAlignment), g.push(S.colorSpace), g.join();
    }
    function Z(S, g) {
      let U = n.get(S);
      if (S.isVideoTexture && Ut(S), !1 === S.isRenderTargetTexture && !0 !== S.isExternalTexture && S.version > 0 && U.__version !== S.version) {
        let G = S.image;
        if (null === G) {
          console.warn('THREE.WebGLRenderer: Texture marked for update but no image data found.');
        } else {
          if (!1 !== G.complete) {
            q(U, S, g);
            return;
          }
          console.warn('THREE.WebGLRenderer: Texture marked for update but image is incomplete');
        }
      } else {
        S.isExternalTexture && (U.__webglTexture = S.sourceTexture ? S.sourceTexture : null);
      }
      e.bindTexture(i.TEXTURE_2D, U.__webglTexture, i.TEXTURE0 + g);
    }
    let rt = {
      [Ls]: i.REPEAT,
      [Sn]: i.CLAMP_TO_EDGE,
      [Ds]: i.MIRRORED_REPEAT
    }, ct = {
      [Fe]: i.NEAREST,
      [vl]: i.NEAREST_MIPMAP_NEAREST,
      [es]: i.NEAREST_MIPMAP_LINEAR,
      [He]: i.LINEAR,
      [cr]: i.LINEAR_MIPMAP_NEAREST,
      [Rn]: i.LINEAR_MIPMAP_LINEAR
    }, St = {
      [bl]: i.NEVER,
      [Rl]: i.ALWAYS,
      [El]: i.LESS,
      [Za]: i.LEQUAL,
      [Tl]: i.EQUAL,
      [Cl]: i.GEQUAL,
      [Al]: i.GREATER,
      [wl]: i.NOTEQUAL
    };
    function Ft(S, g) {
      if (g.type === Ke && !1 === t.has('OES_texture_float_linear') && (g.magFilter === He || 1007 === g.magFilter || 1005 === g.magFilter || g.magFilter === Rn || g.minFilter === He || 1007 === g.minFilter || 1005 === g.minFilter || g.minFilter === Rn) && console.warn('THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.'), 
      i.texParameteri(S, i.TEXTURE_WRAP_S, rt[g.wrapS]), i.texParameteri(S, i.TEXTURE_WRAP_T, rt[g.wrapT]), 
      (S === i.TEXTURE_3D || S === i.TEXTURE_2D_ARRAY) && i.texParameteri(S, i.TEXTURE_WRAP_R, rt[g.wrapR]), 
      i.texParameteri(S, i.TEXTURE_MAG_FILTER, ct[g.magFilter]), i.texParameteri(S, i.TEXTURE_MIN_FILTER, ct[g.minFilter]), 
      g.compareFunction && (i.texParameteri(S, i.TEXTURE_COMPARE_MODE, i.COMPARE_REF_TO_TEXTURE), 
      i.texParameteri(S, i.TEXTURE_COMPARE_FUNC, St[g.compareFunction])), !0 === t.has('EXT_texture_filter_anisotropic')) {
        if (g.magFilter === Fe || 1005 !== g.minFilter && g.minFilter !== Rn || g.type === Ke && !1 === t.has('OES_texture_float_linear')) {
          return;
        }
        if (g.anisotropy > 1 || n.get(g).__currentAnisotropy) {
          let U = t.get('EXT_texture_filter_anisotropic');
          i.texParameterf(S, U.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(g.anisotropy, s.getMaxAnisotropy())), 
          n.get(g).__currentAnisotropy = g.anisotropy;
        }
      }
    }
    function Jt(S, g) {
      let U = !1;
      void 0 === S.__webglInit && (S.__webglInit = !0, g.addEventListener('dispose', w));
      let G = g.source, J = f.get(G);
      void 0 === J && (J = {}, f.set(G, J));
      let V = X(g);
      if (V !== S.__cacheKey) {
        void 0 === J[V] && (J[V] = {
          texture: i.createTexture(),
          usedTimes: 0
        }, a.memory.textures++, U = !0), J[V].usedTimes++;
        let yt = J[S.__cacheKey];
        void 0 !== yt && (J[S.__cacheKey].usedTimes--, 0 === yt.usedTimes && M(g)), S.__cacheKey = V, 
        S.__webglTexture = J[V].texture;
      }
      return U;
    }
    function jt(S, g, U) {
      return Math.floor(Math.floor(S / U) / g);
    }
    function Wt(S, g, U, G) {
      let V = S.updateRanges;
      if (0 === V.length) {
        e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, g.width, g.height, U, G, g.data);
      } else {
        V.sort((j, lt) => j.start - lt.start);
        let yt = 0;
        for (let j = 1; j < V.length; j++) {
          let lt = V[yt], At = V[j], vt = lt.start + lt.count, at = jt(At.start, g.width, 4), Dt = jt(lt.start, g.width, 4);
          At.start <= vt + 1 && at === Dt && jt(At.start + At.count - 1, g.width, 4) === at ? lt.count = Math.max(lt.count, At.start + At.count - lt.start) : (++yt, 
          V[yt] = At);
        }
        V.length = yt + 1;
        let nt = i.getParameter(i.UNPACK_ROW_LENGTH), _t = i.getParameter(i.UNPACK_SKIP_PIXELS), xt = i.getParameter(i.UNPACK_SKIP_ROWS);
        i.pixelStorei(i.UNPACK_ROW_LENGTH, g.width);
        for (let j = 0, lt = V.length; j < lt; j++) {
          let At = V[j], vt = Math.floor(At.start / 4), at = Math.ceil(At.count / 4), Dt = vt % g.width, C = Math.floor(vt / g.width), tt = at, it = 1;
          i.pixelStorei(i.UNPACK_SKIP_PIXELS, Dt), i.pixelStorei(i.UNPACK_SKIP_ROWS, C), e.texSubImage2D(i.TEXTURE_2D, 0, Dt, C, tt, it, U, G, g.data);
        }
        S.clearUpdateRanges(), i.pixelStorei(i.UNPACK_ROW_LENGTH, nt), i.pixelStorei(i.UNPACK_SKIP_PIXELS, _t), 
        i.pixelStorei(i.UNPACK_SKIP_ROWS, xt);
      }
    }
    function q(S, g, U) {
      let G = i.TEXTURE_2D;
      (g.isDataArrayTexture || g.isCompressedArrayTexture) && (G = i.TEXTURE_2D_ARRAY), 
      g.isData3DTexture && (G = i.TEXTURE_3D);
      let J = Jt(S, g), V = g.source;
      e.bindTexture(G, S.__webglTexture, i.TEXTURE0 + U);
      let yt = n.get(V);
      if (V.version !== yt.__version || !0 === J) {
        e.activeTexture(i.TEXTURE0 + U);
        let nt = Vt.getPrimaries(Vt.workingColorSpace), _t = '' === g.colorSpace ? null : Vt.getPrimaries(g.colorSpace), xt = '' === g.colorSpace || nt === _t ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
        i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, g.flipY), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, g.premultiplyAlpha), 
        i.pixelStorei(i.UNPACK_ALIGNMENT, g.unpackAlignment), i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, xt);
        let j = v(g.image, !1, s.maxTextureSize);
        j = ue(g, j);
        let lt = r.convert(g.format, g.colorSpace), At = r.convert(g.type), vt = T(g.internalFormat, lt, At, g.colorSpace, g.isVideoTexture);
        Ft(G, g);
        let at, Dt = g.mipmaps, C = !0 !== g.isVideoTexture, tt = void 0 === yt.__version || !0 === J, it = V.dataReady, ut = R(g, j);
        if (g.isDepthTexture) {
          vt = b(g.format === Mi, g.type), tt && (C ? e.texStorage2D(i.TEXTURE_2D, 1, vt, j.width, j.height) : e.texImage2D(i.TEXTURE_2D, 0, vt, j.width, j.height, 0, lt, At, null));
        } else if (g.isDataTexture) {
          if (Dt.length > 0) {
            C && tt && e.texStorage2D(i.TEXTURE_2D, ut, vt, Dt[0].width, Dt[0].height);
            for (let K = 0, Y = Dt.length; K < Y; K++) {
              at = Dt[K], C ? it && e.texSubImage2D(i.TEXTURE_2D, K, 0, 0, at.width, at.height, lt, At, at.data) : e.texImage2D(i.TEXTURE_2D, K, vt, at.width, at.height, 0, lt, At, at.data);
            }
            g.generateMipmaps = !1;
          } else {
            C ? (tt && e.texStorage2D(i.TEXTURE_2D, ut, vt, j.width, j.height), it && Wt(g, j, lt, At)) : e.texImage2D(i.TEXTURE_2D, 0, vt, j.width, j.height, 0, lt, At, j.data);
          }
        } else if (g.isCompressedTexture) {
          if (g.isCompressedArrayTexture) {
            C && tt && e.texStorage3D(i.TEXTURE_2D_ARRAY, ut, vt, Dt[0].width, Dt[0].height, j.depth);
            for (let K = 0, Y = Dt.length; K < Y; K++) {
              if (at = Dt[K], g.format !== Oe) {
                if (null !== lt) {
                  if (C) {
                    if (it) {
                      if (g.layerUpdates.size > 0) {
                        let pt = to(at.width, at.height, g.format, g.type);
                        for (let It of g.layerUpdates) {
                          let $t = at.data.subarray(It * pt / at.data.BYTES_PER_ELEMENT, (It + 1) * pt / at.data.BYTES_PER_ELEMENT);
                          e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, K, 0, 0, It, at.width, at.height, 1, lt, $t);
                        }
                        g.clearLayerUpdates();
                      } else {
                        e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, K, 0, 0, 0, at.width, at.height, j.depth, lt, at.data);
                      }
                    }
                  } else {
                    e.compressedTexImage3D(i.TEXTURE_2D_ARRAY, K, vt, at.width, at.height, j.depth, 0, at.data, 0, 0);
                  }
                } else {
                  console.warn('THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()');
                }
              } else {
                C ? it && e.texSubImage3D(i.TEXTURE_2D_ARRAY, K, 0, 0, 0, at.width, at.height, j.depth, lt, At, at.data) : e.texImage3D(i.TEXTURE_2D_ARRAY, K, vt, at.width, at.height, j.depth, 0, lt, At, at.data);
              }
            }
          } else {
            C && tt && e.texStorage2D(i.TEXTURE_2D, ut, vt, Dt[0].width, Dt[0].height);
            for (let K = 0, Y = Dt.length; K < Y; K++) {
              at = Dt[K], g.format !== Oe ? null !== lt ? C ? it && e.compressedTexSubImage2D(i.TEXTURE_2D, K, 0, 0, at.width, at.height, lt, at.data) : e.compressedTexImage2D(i.TEXTURE_2D, K, vt, at.width, at.height, 0, at.data) : console.warn('THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()') : C ? it && e.texSubImage2D(i.TEXTURE_2D, K, 0, 0, at.width, at.height, lt, At, at.data) : e.texImage2D(i.TEXTURE_2D, K, vt, at.width, at.height, 0, lt, At, at.data);
            }
          }
        } else if (g.isDataArrayTexture) {
          if (C) {
            if (tt && e.texStorage3D(i.TEXTURE_2D_ARRAY, ut, vt, j.width, j.height, j.depth), 
            it) {
              if (g.layerUpdates.size > 0) {
                let K = to(j.width, j.height, g.format, g.type);
                for (let Y of g.layerUpdates) {
                  let pt = j.data.subarray(Y * K / j.data.BYTES_PER_ELEMENT, (Y + 1) * K / j.data.BYTES_PER_ELEMENT);
                  e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, Y, j.width, j.height, 1, lt, At, pt);
                }
                g.clearLayerUpdates();
              } else {
                e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, 0, j.width, j.height, j.depth, lt, At, j.data);
              }
            }
          } else {
            e.texImage3D(i.TEXTURE_2D_ARRAY, 0, vt, j.width, j.height, j.depth, 0, lt, At, j.data);
          }
        } else if (g.isData3DTexture) {
          C ? (tt && e.texStorage3D(i.TEXTURE_3D, ut, vt, j.width, j.height, j.depth), it && e.texSubImage3D(i.TEXTURE_3D, 0, 0, 0, 0, j.width, j.height, j.depth, lt, At, j.data)) : e.texImage3D(i.TEXTURE_3D, 0, vt, j.width, j.height, j.depth, 0, lt, At, j.data);
        } else if (g.isFramebufferTexture) {
          if (tt) {
            if (C) {
              e.texStorage2D(i.TEXTURE_2D, ut, vt, j.width, j.height);
            } else {
              let K = j.width, Y = j.height;
              for (let pt = 0; pt < ut; pt++) {
                e.texImage2D(i.TEXTURE_2D, pt, vt, K, Y, 0, lt, At, null), K >>= 1, Y >>= 1;
              }
            }
          }
        } else if (Dt.length > 0) {
          if (C && tt) {
            let K = ae(Dt[0]);
            e.texStorage2D(i.TEXTURE_2D, ut, vt, K.width, K.height);
          }
          for (let K = 0, Y = Dt.length; K < Y; K++) {
            at = Dt[K], C ? it && e.texSubImage2D(i.TEXTURE_2D, K, 0, 0, lt, At, at) : e.texImage2D(i.TEXTURE_2D, K, vt, lt, At, at);
          }
          g.generateMipmaps = !1;
        } else if (C) {
          if (tt) {
            let K = ae(j);
            e.texStorage2D(i.TEXTURE_2D, ut, vt, K.width, K.height);
          }
          it && e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, lt, At, j);
        } else {
          e.texImage2D(i.TEXTURE_2D, 0, vt, lt, At, j);
        }
        m(g) && u(G), yt.__version = V.version, g.onUpdate && g.onUpdate(g);
      }
      S.__version = g.version;
    }
    function $(S, g, U) {
      if (6 !== g.image.length) {
        return;
      }
      let G = Jt(S, g), J = g.source;
      e.bindTexture(i.TEXTURE_CUBE_MAP, S.__webglTexture, i.TEXTURE0 + U);
      let V = n.get(J);
      if (J.version !== V.__version || !0 === G) {
        e.activeTexture(i.TEXTURE0 + U);
        let yt = Vt.getPrimaries(Vt.workingColorSpace), nt = '' === g.colorSpace ? null : Vt.getPrimaries(g.colorSpace), _t = '' === g.colorSpace || yt === nt ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
        i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, g.flipY), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, g.premultiplyAlpha), 
        i.pixelStorei(i.UNPACK_ALIGNMENT, g.unpackAlignment), i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, _t);
        let xt = g.isCompressedTexture || g.image[0].isCompressedTexture, j = g.image[0] && g.image[0].isDataTexture, lt = [];
        for (let Y = 0; Y < 6; Y++) {
          lt[Y] = xt || j ? j ? g.image[Y].image : g.image[Y] : v(g.image[Y], !0, s.maxCubemapSize), 
          lt[Y] = ue(g, lt[Y]);
        }
        let At = lt[0], vt = r.convert(g.format, g.colorSpace), at = r.convert(g.type), Dt = T(g.internalFormat, vt, at, g.colorSpace), C = !0 !== g.isVideoTexture, tt = void 0 === V.__version || !0 === G, it = J.dataReady, ut = R(g, At);
        Ft(i.TEXTURE_CUBE_MAP, g);
        let K;
        if (xt) {
          C && tt && e.texStorage2D(i.TEXTURE_CUBE_MAP, ut, Dt, At.width, At.height);
          for (let Y = 0; Y < 6; Y++) {
            K = lt[Y].mipmaps;
            for (let pt = 0; pt < K.length; pt++) {
              let It = K[pt];
              g.format !== Oe ? null !== vt ? C ? it && e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt, 0, 0, It.width, It.height, vt, It.data) : e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt, Dt, It.width, It.height, 0, It.data) : console.warn('THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()') : C ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt, 0, 0, It.width, It.height, vt, at, It.data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt, Dt, It.width, It.height, 0, vt, at, It.data);
            }
          }
        } else {
          if (K = g.mipmaps, C && tt) {
            K.length > 0 && ut++;
            let Y = ae(lt[0]);
            e.texStorage2D(i.TEXTURE_CUBE_MAP, ut, Dt, Y.width, Y.height);
          }
          for (let Y = 0; Y < 6; Y++) {
            if (j) {
              C ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, 0, 0, 0, lt[Y].width, lt[Y].height, vt, at, lt[Y].data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, 0, Dt, lt[Y].width, lt[Y].height, 0, vt, at, lt[Y].data);
              for (let pt = 0; pt < K.length; pt++) {
                let $t = K[pt].image[Y].image;
                C ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt + 1, 0, 0, $t.width, $t.height, vt, at, $t.data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt + 1, Dt, $t.width, $t.height, 0, vt, at, $t.data);
              }
            } else {
              C ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, 0, 0, 0, vt, at, lt[Y]) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, 0, Dt, vt, at, lt[Y]);
              for (let pt = 0; pt < K.length; pt++) {
                let It = K[pt];
                C ? it && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt + 1, 0, 0, vt, at, It.image[Y]) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + Y, pt + 1, Dt, vt, at, It.image[Y]);
              }
            }
          }
        }
        m(g) && u(i.TEXTURE_CUBE_MAP), V.__version = J.version, g.onUpdate && g.onUpdate(g);
      }
      S.__version = g.version;
    }
    function dt(S, g, U, G, J, V) {
      let yt = r.convert(U.format, U.colorSpace), nt = r.convert(U.type), _t = T(U.internalFormat, yt, nt, U.colorSpace), xt = n.get(g), j = n.get(U);
      if (j.__renderTarget = g, !xt.__hasExternalTextures) {
        let lt = Math.max(1, g.width >> V), At = Math.max(1, g.height >> V);
        J === i.TEXTURE_3D || J === i.TEXTURE_2D_ARRAY ? e.texImage3D(J, V, _t, lt, At, g.depth, 0, yt, nt, null) : e.texImage2D(J, V, _t, lt, At, 0, yt, nt, null);
      }
      e.bindFramebuffer(i.FRAMEBUFFER, S), gt(g) ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, G, J, j.__webglTexture, 0, ee(g)) : (J === i.TEXTURE_2D || J >= i.TEXTURE_CUBE_MAP_POSITIVE_X && J <= i.TEXTURE_CUBE_MAP_NEGATIVE_Z) && i.framebufferTexture2D(i.FRAMEBUFFER, G, J, j.__webglTexture, V), 
      e.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    function Rt(S, g, U) {
      if (i.bindRenderbuffer(i.RENDERBUFFER, S), g.depthBuffer) {
        let G = g.depthTexture, J = G && G.isDepthTexture ? G.type : null, V = b(g.stencilBuffer, J), yt = g.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, nt = ee(g);
        gt(g) ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, nt, V, g.width, g.height) : U ? i.renderbufferStorageMultisample(i.RENDERBUFFER, nt, V, g.width, g.height) : i.renderbufferStorage(i.RENDERBUFFER, V, g.width, g.height), 
        i.framebufferRenderbuffer(i.FRAMEBUFFER, yt, i.RENDERBUFFER, S);
      } else {
        let G = g.textures;
        for (let J = 0; J < G.length; J++) {
          let V = G[J], yt = r.convert(V.format, V.colorSpace), nt = r.convert(V.type), _t = T(V.internalFormat, yt, nt, V.colorSpace), xt = ee(g);
          U && !1 === gt(g) ? i.renderbufferStorageMultisample(i.RENDERBUFFER, xt, _t, g.width, g.height) : gt(g) ? o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, xt, _t, g.width, g.height) : i.renderbufferStorage(i.RENDERBUFFER, _t, g.width, g.height);
        }
      }
      i.bindRenderbuffer(i.RENDERBUFFER, null);
    }
    function Mt(S, g) {
      if (g && g.isWebGLCubeRenderTarget) {
        throw new Error('Depth Texture with cube render targets is not supported');
      }
      if (e.bindFramebuffer(i.FRAMEBUFFER, S), !g.depthTexture || !g.depthTexture.isDepthTexture) {
        throw new Error('renderTarget.depthTexture must be an instance of THREE.DepthTexture');
      }
      let G = n.get(g.depthTexture);
      G.__renderTarget = g, (!G.__webglTexture || g.depthTexture.image.width !== g.width || g.depthTexture.image.height !== g.height) && (g.depthTexture.image.width = g.width, 
      g.depthTexture.image.height = g.height, g.depthTexture.needsUpdate = !0), Z(g.depthTexture, 0);
      let J = G.__webglTexture, V = ee(g);
      if (g.depthTexture.format === hi) {
        gt(g) ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, i.DEPTH_ATTACHMENT, i.TEXTURE_2D, J, 0, V) : i.framebufferTexture2D(i.FRAMEBUFFER, i.DEPTH_ATTACHMENT, i.TEXTURE_2D, J, 0);
      } else {
        if (g.depthTexture.format !== Mi) {
          throw new Error('Unknown depthTexture format');
        }
        gt(g) ? o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, i.DEPTH_STENCIL_ATTACHMENT, i.TEXTURE_2D, J, 0, V) : i.framebufferTexture2D(i.FRAMEBUFFER, i.DEPTH_STENCIL_ATTACHMENT, i.TEXTURE_2D, J, 0);
      }
    }
    function zt(S) {
      let g = n.get(S), U = !0 === S.isWebGLCubeRenderTarget;
      if (g.__boundDepthTexture !== S.depthTexture) {
        let G = S.depthTexture;
        if (g.__depthDisposeCallback && g.__depthDisposeCallback(), G) {
          let J = () => {
            delete g.__boundDepthTexture, delete g.__depthDisposeCallback, G.removeEventListener('dispose', J);
          };
          G.addEventListener('dispose', J), g.__depthDisposeCallback = J;
        }
        g.__boundDepthTexture = G;
      }
      if (S.depthTexture && !g.__autoAllocateDepthBuffer) {
        if (U) {
          throw new Error('target.depthTexture not supported in Cube render targets');
        }
        let G = S.texture.mipmaps;
        G && G.length > 0 ? Mt(g.__webglFramebuffer[0], S) : Mt(g.__webglFramebuffer, S);
      } else if (U) {
        g.__webglDepthbuffer = [];
        for (let G = 0; G < 6; G++) {
          if (e.bindFramebuffer(i.FRAMEBUFFER, g.__webglFramebuffer[G]), void 0 === g.__webglDepthbuffer[G]) {
            g.__webglDepthbuffer[G] = i.createRenderbuffer(), Rt(g.__webglDepthbuffer[G], S, !1);
          } else {
            let J = S.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, V = g.__webglDepthbuffer[G];
            i.bindRenderbuffer(i.RENDERBUFFER, V), i.framebufferRenderbuffer(i.FRAMEBUFFER, J, i.RENDERBUFFER, V);
          }
        }
      } else {
        let G = S.texture.mipmaps;
        if (G && G.length > 0 ? e.bindFramebuffer(i.FRAMEBUFFER, g.__webglFramebuffer[0]) : e.bindFramebuffer(i.FRAMEBUFFER, g.__webglFramebuffer), 
        void 0 === g.__webglDepthbuffer) {
          g.__webglDepthbuffer = i.createRenderbuffer(), Rt(g.__webglDepthbuffer, S, !1);
        } else {
          let J = S.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, V = g.__webglDepthbuffer;
          i.bindRenderbuffer(i.RENDERBUFFER, V), i.framebufferRenderbuffer(i.FRAMEBUFFER, J, i.RENDERBUFFER, V);
        }
      }
      e.bindFramebuffer(i.FRAMEBUFFER, null);
    }
    let Pt = [], wt = [];
    function ee(S) {
      return Math.min(s.maxSamples, S.samples);
    }
    function gt(S) {
      let g = n.get(S);
      return S.samples > 0 && !0 === t.has('WEBGL_multisampled_render_to_texture') && !1 !== g.__useRenderToTexture;
    }
    function Ut(S) {
      let g = a.render.frame;
      h.get(S) !== g && (h.set(S, g), S.update());
    }
    function ue(S, g) {
      let U = S.colorSpace, G = S.format, J = S.type;
      return !0 === S.isCompressedTexture || !0 === S.isVideoTexture || U !== Vn && '' !== U && (Vt.getTransfer(U) === qt ? (G !== Oe || J !== Xe) && console.warn('THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.') : console.error('THREE.WebGLTextures: Unsupported texture color space:', U)), 
      g;
    }
    function ae(S) {
      return typeof HTMLImageElement < 'u' && S instanceof HTMLImageElement ? (l.width = S.naturalWidth || S.width, 
      l.height = S.naturalHeight || S.height) : typeof VideoFrame < 'u' && S instanceof VideoFrame ? (l.width = S.displayWidth, 
      l.height = S.displayHeight) : (l.width = S.width, l.height = S.height), l;
    }
    this.allocateTextureUnit = function H() {
      let S = I;
      return S >= s.maxTextures && console.warn('THREE.WebGLTextures: Trying to use ' + S + ' texture units while this GPU supports only ' + s.maxTextures), 
      I += 1, S;
    }, this.resetTextureUnits = function z() {
      I = 0;
    }, this.setTexture2D = Z, this.setTexture2DArray = function W(S, g) {
      let U = n.get(S);
      !1 === S.isRenderTargetTexture && S.version > 0 && U.__version !== S.version ? q(U, S, g) : e.bindTexture(i.TEXTURE_2D_ARRAY, U.__webglTexture, i.TEXTURE0 + g);
    }, this.setTexture3D = function et(S, g) {
      let U = n.get(S);
      !1 === S.isRenderTargetTexture && S.version > 0 && U.__version !== S.version ? q(U, S, g) : e.bindTexture(i.TEXTURE_3D, U.__webglTexture, i.TEXTURE0 + g);
    }, this.setTextureCube = function k(S, g) {
      let U = n.get(S);
      S.version > 0 && U.__version !== S.version ? $(U, S, g) : e.bindTexture(i.TEXTURE_CUBE_MAP, U.__webglTexture, i.TEXTURE0 + g);
    }, this.rebindTextures = function fe(S, g, U) {
      let G = n.get(S);
      void 0 !== g && dt(G.__webglFramebuffer, S, S.texture, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, 0), 
      void 0 !== U && zt(S);
    }, this.setupRenderTarget = function E(S) {
      let g = S.texture, U = n.get(S), G = n.get(g);
      S.addEventListener('dispose', P);
      let J = S.textures, V = !0 === S.isWebGLCubeRenderTarget, yt = J.length > 1;
      if (yt || (void 0 === G.__webglTexture && (G.__webglTexture = i.createTexture()), 
      G.__version = g.version, a.memory.textures++), V) {
        U.__webglFramebuffer = [];
        for (let nt = 0; nt < 6; nt++) {
          if (g.mipmaps && g.mipmaps.length > 0) {
            U.__webglFramebuffer[nt] = [];
            for (let _t = 0; _t < g.mipmaps.length; _t++) {
              U.__webglFramebuffer[nt][_t] = i.createFramebuffer();
            }
          } else {
            U.__webglFramebuffer[nt] = i.createFramebuffer();
          }
        }
      } else {
        if (g.mipmaps && g.mipmaps.length > 0) {
          U.__webglFramebuffer = [];
          for (let nt = 0; nt < g.mipmaps.length; nt++) {
            U.__webglFramebuffer[nt] = i.createFramebuffer();
          }
        } else {
          U.__webglFramebuffer = i.createFramebuffer();
        }
        if (yt) {
          for (let nt = 0, _t = J.length; nt < _t; nt++) {
            let xt = n.get(J[nt]);
            void 0 === xt.__webglTexture && (xt.__webglTexture = i.createTexture(), a.memory.textures++);
          }
        }
        if (S.samples > 0 && !1 === gt(S)) {
          U.__webglMultisampledFramebuffer = i.createFramebuffer(), U.__webglColorRenderbuffer = [], 
          e.bindFramebuffer(i.FRAMEBUFFER, U.__webglMultisampledFramebuffer);
          for (let nt = 0; nt < J.length; nt++) {
            let _t = J[nt];
            U.__webglColorRenderbuffer[nt] = i.createRenderbuffer(), i.bindRenderbuffer(i.RENDERBUFFER, U.__webglColorRenderbuffer[nt]);
            let xt = r.convert(_t.format, _t.colorSpace), j = r.convert(_t.type), lt = T(_t.internalFormat, xt, j, _t.colorSpace, !0 === S.isXRRenderTarget), At = ee(S);
            i.renderbufferStorageMultisample(i.RENDERBUFFER, At, lt, S.width, S.height), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + nt, i.RENDERBUFFER, U.__webglColorRenderbuffer[nt]);
          }
          i.bindRenderbuffer(i.RENDERBUFFER, null), S.depthBuffer && (U.__webglDepthRenderbuffer = i.createRenderbuffer(), 
          Rt(U.__webglDepthRenderbuffer, S, !0)), e.bindFramebuffer(i.FRAMEBUFFER, null);
        }
      }
      if (V) {
        e.bindTexture(i.TEXTURE_CUBE_MAP, G.__webglTexture), Ft(i.TEXTURE_CUBE_MAP, g);
        for (let nt = 0; nt < 6; nt++) {
          if (g.mipmaps && g.mipmaps.length > 0) {
            for (let _t = 0; _t < g.mipmaps.length; _t++) {
              dt(U.__webglFramebuffer[nt][_t], S, g, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + nt, _t);
            }
          } else {
            dt(U.__webglFramebuffer[nt], S, g, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + nt, 0);
          }
        }
        m(g) && u(i.TEXTURE_CUBE_MAP), e.unbindTexture();
      } else if (yt) {
        for (let nt = 0, _t = J.length; nt < _t; nt++) {
          let xt = J[nt], j = n.get(xt), lt = i.TEXTURE_2D;
          (S.isWebGL3DRenderTarget || S.isWebGLArrayRenderTarget) && (lt = S.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY), 
          e.bindTexture(lt, j.__webglTexture), Ft(lt, xt), dt(U.__webglFramebuffer, S, xt, i.COLOR_ATTACHMENT0 + nt, lt, 0), 
          m(xt) && u(lt);
        }
        e.unbindTexture();
      } else {
        let nt = i.TEXTURE_2D;
        if ((S.isWebGL3DRenderTarget || S.isWebGLArrayRenderTarget) && (nt = S.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY), 
        e.bindTexture(nt, G.__webglTexture), Ft(nt, g), g.mipmaps && g.mipmaps.length > 0) {
          for (let _t = 0; _t < g.mipmaps.length; _t++) {
            dt(U.__webglFramebuffer[_t], S, g, i.COLOR_ATTACHMENT0, nt, _t);
          }
        } else {
          dt(U.__webglFramebuffer, S, g, i.COLOR_ATTACHMENT0, nt, 0);
        }
        m(g) && u(nt), e.unbindTexture();
      }
      S.depthBuffer && zt(S);
    }, this.updateRenderTargetMipmap = function te(S) {
      let g = S.textures;
      for (let U = 0, G = g.length; U < G; U++) {
        let J = g[U];
        if (m(J)) {
          let V = A(S), yt = n.get(J).__webglTexture;
          e.bindTexture(V, yt), u(V), e.unbindTexture();
        }
      }
    }, this.updateMultisampleRenderTarget = function mt(S) {
      if (S.samples > 0) {
        if (!1 === gt(S)) {
          let g = S.textures, U = S.width, G = S.height, J = i.COLOR_BUFFER_BIT, V = S.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, yt = n.get(S), nt = g.length > 1;
          if (nt) {
            for (let xt = 0; xt < g.length; xt++) {
              e.bindFramebuffer(i.FRAMEBUFFER, yt.__webglMultisampledFramebuffer), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + xt, i.RENDERBUFFER, null), 
              e.bindFramebuffer(i.FRAMEBUFFER, yt.__webglFramebuffer), i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + xt, i.TEXTURE_2D, null, 0);
            }
          }
          e.bindFramebuffer(i.READ_FRAMEBUFFER, yt.__webglMultisampledFramebuffer);
          let _t = S.texture.mipmaps;
          _t && _t.length > 0 ? e.bindFramebuffer(i.DRAW_FRAMEBUFFER, yt.__webglFramebuffer[0]) : e.bindFramebuffer(i.DRAW_FRAMEBUFFER, yt.__webglFramebuffer);
          for (let xt = 0; xt < g.length; xt++) {
            if (S.resolveDepthBuffer && (S.depthBuffer && (J |= i.DEPTH_BUFFER_BIT), S.stencilBuffer && S.resolveStencilBuffer && (J |= i.STENCIL_BUFFER_BIT)), 
            nt) {
              i.framebufferRenderbuffer(i.READ_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.RENDERBUFFER, yt.__webglColorRenderbuffer[xt]);
              let j = n.get(g[xt]).__webglTexture;
              i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, j, 0);
            }
            i.blitFramebuffer(0, 0, U, G, 0, 0, U, G, J, i.NEAREST), !0 === c && (Pt.length = 0, 
            wt.length = 0, Pt.push(i.COLOR_ATTACHMENT0 + xt), S.depthBuffer && !1 === S.resolveDepthBuffer && (Pt.push(V), 
            wt.push(V), i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, wt)), i.invalidateFramebuffer(i.READ_FRAMEBUFFER, Pt));
          }
          if (e.bindFramebuffer(i.READ_FRAMEBUFFER, null), e.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), 
          nt) {
            for (let xt = 0; xt < g.length; xt++) {
              e.bindFramebuffer(i.FRAMEBUFFER, yt.__webglMultisampledFramebuffer), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + xt, i.RENDERBUFFER, yt.__webglColorRenderbuffer[xt]);
              let j = n.get(g[xt]).__webglTexture;
              e.bindFramebuffer(i.FRAMEBUFFER, yt.__webglFramebuffer), i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + xt, i.TEXTURE_2D, j, 0);
            }
          }
          e.bindFramebuffer(i.DRAW_FRAMEBUFFER, yt.__webglMultisampledFramebuffer);
        } else if (S.depthBuffer && !1 === S.resolveDepthBuffer && c) {
          let g = S.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
          i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, [ g ]);
        }
      }
    }, this.setupDepthRenderbuffer = zt, this.setupFrameBufferTexture = dt, this.useMultisampledRTT = gt;
  }
  function xp(i, t) {
    return {
      convert: function e(n, s = '') {
        let r, a = Vt.getTransfer(s);
        if (n === Xe) {
          return i.UNSIGNED_BYTE;
        }
        if (1017 === n) {
          return i.UNSIGNED_SHORT_4_4_4_4;
        }
        if (1018 === n) {
          return i.UNSIGNED_SHORT_5_5_5_1;
        }
        if (35902 === n) {
          return i.UNSIGNED_INT_5_9_9_9_REV;
        }
        if (35899 === n) {
          return i.UNSIGNED_INT_10F_11F_11F_REV;
        }
        if (1010 === n) {
          return i.BYTE;
        }
        if (1011 === n) {
          return i.SHORT;
        }
        if (n === xi) {
          return i.UNSIGNED_SHORT;
        }
        if (1013 === n) {
          return i.INT;
        }
        if (n === In) {
          return i.UNSIGNED_INT;
        }
        if (n === Ke) {
          return i.FLOAT;
        }
        if (n === vi) {
          return i.HALF_FLOAT;
        }
        if (1021 === n) {
          return i.ALPHA;
        }
        if (1022 === n) {
          return i.RGB;
        }
        if (n === Oe) {
          return i.RGBA;
        }
        if (n === hi) {
          return i.DEPTH_COMPONENT;
        }
        if (n === Mi) {
          return i.DEPTH_STENCIL;
        }
        if (1028 === n) {
          return i.RED;
        }
        if (1029 === n) {
          return i.RED_INTEGER;
        }
        if (1030 === n) {
          return i.RG;
        }
        if (1031 === n) {
          return i.RG_INTEGER;
        }
        if (1033 === n) {
          return i.RGBA_INTEGER;
        }
        if (n === ns || n === is || n === ss || n === rs) {
          if (a === qt) {
            if (r = t.get('WEBGL_compressed_texture_s3tc_srgb'), null === r) {
              return null;
            }
            if (n === ns) {
              return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;
            }
            if (n === is) {
              return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
            }
            if (n === ss) {
              return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
            }
            if (n === rs) {
              return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
            }
          } else {
            if (r = t.get('WEBGL_compressed_texture_s3tc'), null === r) {
              return null;
            }
            if (n === ns) {
              return r.COMPRESSED_RGB_S3TC_DXT1_EXT;
            }
            if (n === is) {
              return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;
            }
            if (n === ss) {
              return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;
            }
            if (n === rs) {
              return r.COMPRESSED_RGBA_S3TC_DXT5_EXT;
            }
          }
        }
        if (35840 === n || 35841 === n || 35842 === n || 35843 === n) {
          if (r = t.get('WEBGL_compressed_texture_pvrtc'), null === r) {
            return null;
          }
          if (35840 === n) {
            return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
          }
          if (35841 === n) {
            return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
          }
          if (35842 === n) {
            return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
          }
          if (35843 === n) {
            return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
          }
        }
        if (36196 === n || 37492 === n || 37496 === n) {
          if (r = t.get('WEBGL_compressed_texture_etc'), null === r) {
            return null;
          }
          if (36196 === n || 37492 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ETC2 : r.COMPRESSED_RGB8_ETC2;
          }
          if (37496 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : r.COMPRESSED_RGBA8_ETC2_EAC;
          }
        }
        if (37808 === n || 37809 === n || 37810 === n || 37811 === n || 37812 === n || 37813 === n || 37814 === n || 37815 === n || 37816 === n || 37817 === n || 37818 === n || 37819 === n || 37820 === n || 37821 === n) {
          if (r = t.get('WEBGL_compressed_texture_astc'), null === r) {
            return null;
          }
          if (37808 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : r.COMPRESSED_RGBA_ASTC_4x4_KHR;
          }
          if (37809 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : r.COMPRESSED_RGBA_ASTC_5x4_KHR;
          }
          if (37810 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : r.COMPRESSED_RGBA_ASTC_5x5_KHR;
          }
          if (37811 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : r.COMPRESSED_RGBA_ASTC_6x5_KHR;
          }
          if (37812 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : r.COMPRESSED_RGBA_ASTC_6x6_KHR;
          }
          if (37813 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : r.COMPRESSED_RGBA_ASTC_8x5_KHR;
          }
          if (37814 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : r.COMPRESSED_RGBA_ASTC_8x6_KHR;
          }
          if (37815 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : r.COMPRESSED_RGBA_ASTC_8x8_KHR;
          }
          if (37816 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : r.COMPRESSED_RGBA_ASTC_10x5_KHR;
          }
          if (37817 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : r.COMPRESSED_RGBA_ASTC_10x6_KHR;
          }
          if (37818 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : r.COMPRESSED_RGBA_ASTC_10x8_KHR;
          }
          if (37819 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : r.COMPRESSED_RGBA_ASTC_10x10_KHR;
          }
          if (37820 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : r.COMPRESSED_RGBA_ASTC_12x10_KHR;
          }
          if (37821 === n) {
            return a === qt ? r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : r.COMPRESSED_RGBA_ASTC_12x12_KHR;
          }
        }
        if (36492 === n || 36494 === n || 36495 === n) {
          if (r = t.get('EXT_texture_compression_bptc'), null === r) {
            return null;
          }
          if (36492 === n) {
            return a === qt ? r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : r.COMPRESSED_RGBA_BPTC_UNORM_EXT;
          }
          if (36494 === n) {
            return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
          }
          if (36495 === n) {
            return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
          }
        }
        if (36283 === n || 36284 === n || 36285 === n || 36286 === n) {
          if (r = t.get('EXT_texture_compression_rgtc'), null === r) {
            return null;
          }
          if (36283 === n) {
            return r.COMPRESSED_RED_RGTC1_EXT;
          }
          if (36284 === n) {
            return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;
          }
          if (36285 === n) {
            return r.COMPRESSED_RED_GREEN_RGTC2_EXT;
          }
          if (36286 === n) {
            return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
          }
        }
        return n === yi ? i.UNSIGNED_INT_24_8 : void 0 !== i[n] ? i[n] : null;
      }
    };
  }
  var po = class {
    constructor() {
      this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
    }
    init(t, e) {
      if (null === this.texture) {
        let n = new Yi(t.texture);
        (t.depthNear !== e.depthNear || t.depthFar !== e.depthFar) && (this.depthNear = t.depthNear, 
        this.depthFar = t.depthFar), this.texture = n;
      }
    }
    getMesh(t) {
      if (null !== this.texture && null === this.mesh) {
        let e = t.cameras[0].viewport, n = new We({
          vertexShader: '\nvoid main() {\n\n\tgl_Position = vec4( position, 1.0 );\n\n}',
          fragmentShader: '\nuniform sampler2DArray depthColor;\nuniform float depthWidth;\nuniform float depthHeight;\n\nvoid main() {\n\n\tvec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );\n\n\tif ( coord.x >= 1.0 ) {\n\n\t\tgl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;\n\n\t} else {\n\n\t\tgl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;\n\n\t}\n\n}',
          uniforms: {
            depthColor: {
              value: this.texture
            },
            depthWidth: {
              value: e.z
            },
            depthHeight: {
              value: e.w
            }
          }
        });
        this.mesh = new Te(new Zi(20, 20), n);
      }
      return this.mesh;
    }
    reset() {
      this.texture = null, this.mesh = null;
    }
    getDepthTexture() {
      return this.texture;
    }
  }, mo = class extends cn {
    constructor(t, e) {
      super();
      let n = this, s = null, r = 1, a = null, o = 'local-floor', c = 1, l = null, h = null, d = null, f = null, p = null, _ = null, v = typeof XRWebGLBinding < 'u', m = new po, u = {}, A = e.getContextAttributes(), T = null, b = null, R = [], w = [], P = new Gt, N = null, M = new _e;
      M.viewport = new se;
      let y = new _e;
      y.viewport = new se;
      let I = [ M, y ], z = new js, H = null, X = null;
      this.cameraAutoUpdate = !0, this.enabled = !1, this.isPresenting = !1, this.getController = function(q) {
        let $ = R[q];
        return void 0 === $ && ($ = new pi, R[q] = $), $.getTargetRaySpace();
      }, this.getControllerGrip = function(q) {
        let $ = R[q];
        return void 0 === $ && ($ = new pi, R[q] = $), $.getGripSpace();
      }, this.getHand = function(q) {
        let $ = R[q];
        return void 0 === $ && ($ = new pi, R[q] = $), $.getHandSpace();
      };
      function Z(q) {
        let $ = w.indexOf(q.inputSource);
        if (-1 === $) {
          return;
        }
        let dt = R[$];
        void 0 !== dt && (dt.update(q.inputSource, q.frame, l || a), dt.dispatchEvent({
          type: q.type,
          data: q.inputSource
        }));
      }
      function W() {
        s.removeEventListener('select', Z), s.removeEventListener('selectstart', Z), s.removeEventListener('selectend', Z), 
        s.removeEventListener('squeeze', Z), s.removeEventListener('squeezestart', Z), s.removeEventListener('squeezeend', Z), 
        s.removeEventListener('end', W), s.removeEventListener('inputsourceschange', et);
        for (let q = 0; q < R.length; q++) {
          let $ = w[q];
          null !== $ && (w[q] = null, R[q].disconnect($));
        }
        H = null, X = null, m.reset();
        for (let q in u) {
          delete u[q];
        }
        t.setRenderTarget(T), p = null, f = null, d = null, s = null, b = null, Wt.stop(), 
        n.isPresenting = !1, t.setPixelRatio(N), t.setSize(P.width, P.height, !1), n.dispatchEvent({
          type: 'sessionend'
        });
      }
      this.setFramebufferScaleFactor = function(q) {
        r = q, !0 === n.isPresenting && console.warn('THREE.WebXRManager: Cannot change framebuffer scale while presenting.');
      }, this.setReferenceSpaceType = function(q) {
        o = q, !0 === n.isPresenting && console.warn('THREE.WebXRManager: Cannot change reference space type while presenting.');
      }, this.getReferenceSpace = function() {
        return l || a;
      }, this.setReferenceSpace = function(q) {
        l = q;
      }, this.getBaseLayer = function() {
        return null !== f ? f : p;
      }, this.getBinding = function() {
        return null === d && v && (d = new XRWebGLBinding(s, e)), d;
      }, this.getFrame = function() {
        return _;
      }, this.getSession = function() {
        return s;
      }, this.setSession = async function(q) {
        if (s = q, null !== s) {
          if (T = t.getRenderTarget(), s.addEventListener('select', Z), s.addEventListener('selectstart', Z), 
          s.addEventListener('selectend', Z), s.addEventListener('squeeze', Z), s.addEventListener('squeezestart', Z), 
          s.addEventListener('squeezeend', Z), s.addEventListener('end', W), s.addEventListener('inputsourceschange', et), 
          !0 !== A.xrCompatible && await e.makeXRCompatible(), N = t.getPixelRatio(), t.getSize(P), 
          v && 'createProjectionLayer' in XRWebGLBinding.prototype) {
            let dt = null, Rt = null, Mt = null;
            A.depth && (Mt = A.stencil ? e.DEPTH24_STENCIL8 : e.DEPTH_COMPONENT24, dt = A.stencil ? Mi : hi, 
            Rt = A.stencil ? yi : In);
            let zt = {
              colorFormat: e.RGBA8,
              depthFormat: Mt,
              scaleFactor: r
            };
            d = this.getBinding(), f = d.createProjectionLayer(zt), s.updateRenderState({
              layers: [ f ]
            }), t.setPixelRatio(1), t.setSize(f.textureWidth, f.textureHeight, !1), b = new Ze(f.textureWidth, f.textureHeight, {
              format: Oe,
              type: Xe,
              depthTexture: new qi(f.textureWidth, f.textureHeight, Rt, void 0, void 0, void 0, void 0, void 0, void 0, dt),
              stencilBuffer: A.stencil,
              colorSpace: t.outputColorSpace,
              samples: A.antialias ? 4 : 0,
              resolveDepthBuffer: !1 === f.ignoreDepthValues,
              resolveStencilBuffer: !1 === f.ignoreDepthValues
            });
          } else {
            let dt = {
              antialias: A.antialias,
              alpha: !0,
              depth: A.depth,
              stencil: A.stencil,
              framebufferScaleFactor: r
            };
            p = new XRWebGLLayer(s, e, dt), s.updateRenderState({
              baseLayer: p
            }), t.setPixelRatio(1), t.setSize(p.framebufferWidth, p.framebufferHeight, !1), 
            b = new Ze(p.framebufferWidth, p.framebufferHeight, {
              format: Oe,
              type: Xe,
              colorSpace: t.outputColorSpace,
              stencilBuffer: A.stencil,
              resolveDepthBuffer: !1 === p.ignoreDepthValues,
              resolveStencilBuffer: !1 === p.ignoreDepthValues
            });
          }
          b.isXRRenderTarget = !0, this.setFoveation(c), l = null, a = await s.requestReferenceSpace(o), 
          Wt.setContext(s), Wt.start(), n.isPresenting = !0, n.dispatchEvent({
            type: 'sessionstart'
          });
        }
      }, this.getEnvironmentBlendMode = function() {
        if (null !== s) {
          return s.environmentBlendMode;
        }
      }, this.getDepthTexture = function() {
        return m.getDepthTexture();
      };
      function et(q) {
        for (let $ = 0; $ < q.removed.length; $++) {
          let dt = q.removed[$], Rt = w.indexOf(dt);
          Rt >= 0 && (w[Rt] = null, R[Rt].disconnect(dt));
        }
        for (let $ = 0; $ < q.added.length; $++) {
          let dt = q.added[$], Rt = w.indexOf(dt);
          if (-1 === Rt) {
            for (let zt = 0; zt < R.length; zt++) {
              if (zt >= w.length) {
                w.push(dt), Rt = zt;
                break;
              }
              if (null === w[zt]) {
                w[zt] = dt, Rt = zt;
                break;
              }
            }
            if (-1 === Rt) {
              break;
            }
          }
          let Mt = R[Rt];
          Mt && Mt.connect(dt);
        }
      }
      let k = new F, rt = new F;
      function ct(q, $, dt) {
        k.setFromMatrixPosition($.matrixWorld), rt.setFromMatrixPosition(dt.matrixWorld);
        let Rt = k.distanceTo(rt), Mt = $.projectionMatrix.elements, zt = dt.projectionMatrix.elements, fe = Mt[14] / (Mt[10] - 1), E = Mt[14] / (Mt[10] + 1), te = (Mt[9] + 1) / Mt[5], Pt = (Mt[9] - 1) / Mt[5], wt = (Mt[8] - 1) / Mt[0], mt = (zt[8] + 1) / zt[0], ee = fe * wt, gt = fe * mt, Ut = Rt / (-wt + mt), ue = Ut * -wt;
        if ($.matrixWorld.decompose(q.position, q.quaternion, q.scale), q.translateX(ue), 
        q.translateZ(Ut), q.matrixWorld.compose(q.position, q.quaternion, q.scale), q.matrixWorldInverse.copy(q.matrixWorld).invert(), 
        -1 === Mt[10]) {
          q.projectionMatrix.copy($.projectionMatrix), q.projectionMatrixInverse.copy($.projectionMatrixInverse);
        } else {
          let ae = fe + Ut, S = E + Ut, g = ee - ue, U = gt + (Rt - ue), G = te * E / S * ae, J = Pt * E / S * ae;
          q.projectionMatrix.makePerspective(g, U, G, J, ae, S), q.projectionMatrixInverse.copy(q.projectionMatrix).invert();
        }
      }
      function St(q, $) {
        null === $ ? q.matrixWorld.copy(q.matrix) : q.matrixWorld.multiplyMatrices($.matrixWorld, q.matrix), 
        q.matrixWorldInverse.copy(q.matrixWorld).invert();
      }
      this.updateCamera = function(q) {
        if (null === s) {
          return;
        }
        let $ = q.near, dt = q.far;
        null !== m.texture && (m.depthNear > 0 && ($ = m.depthNear), m.depthFar > 0 && (dt = m.depthFar)), 
        z.near = y.near = M.near = $, z.far = y.far = M.far = dt, (H !== z.near || X !== z.far) && (s.updateRenderState({
          depthNear: z.near,
          depthFar: z.far
        }), H = z.near, X = z.far), z.layers.mask = 6 | q.layers.mask, M.layers.mask = 3 & z.layers.mask, 
        y.layers.mask = 5 & z.layers.mask;
        let Rt = q.parent, Mt = z.cameras;
        St(z, Rt);
        for (let zt = 0; zt < Mt.length; zt++) {
          St(Mt[zt], Rt);
        }
        2 === Mt.length ? ct(z, M, y) : z.projectionMatrix.copy(M.projectionMatrix), Ft(q, z, Rt);
      };
      function Ft(q, $, dt) {
        null === dt ? q.matrix.copy($.matrixWorld) : (q.matrix.copy(dt.matrixWorld), q.matrix.invert(), 
        q.matrix.multiply($.matrixWorld)), q.matrix.decompose(q.position, q.quaternion, q.scale), 
        q.updateMatrixWorld(!0), q.projectionMatrix.copy($.projectionMatrix), q.projectionMatrixInverse.copy($.projectionMatrixInverse), 
        q.isPerspectiveCamera && (q.fov = 2 * Ns * Math.atan(1 / q.projectionMatrix.elements[5]), 
        q.zoom = 1);
      }
      this.getCamera = function() {
        return z;
      }, this.getFoveation = function() {
        if (null !== f || null !== p) {
          return c;
        }
      }, this.setFoveation = function(q) {
        c = q, null !== f && (f.fixedFoveation = q), null !== p && void 0 !== p.fixedFoveation && (p.fixedFoveation = q);
      }, this.hasDepthSensing = function() {
        return null !== m.texture;
      }, this.getDepthSensingMesh = function() {
        return m.getMesh(z);
      }, this.getCameraTexture = function(q) {
        return u[q];
      };
      let Jt = null;
      let Wt = new sc;
      Wt.setAnimationLoop(function jt(q, $) {
        if (h = $.getViewerPose(l || a), _ = $, null !== h) {
          let dt = h.views;
          null !== p && (t.setRenderTargetFramebuffer(b, p.framebuffer), t.setRenderTarget(b));
          let Rt = !1;
          dt.length !== z.cameras.length && (z.cameras.length = 0, Rt = !0);
          for (let E = 0; E < dt.length; E++) {
            let te = dt[E], Pt = null;
            if (null !== p) {
              Pt = p.getViewport(te);
            } else {
              let mt = d.getViewSubImage(f, te);
              Pt = mt.viewport, 0 === E && (t.setRenderTargetTextures(b, mt.colorTexture, mt.depthStencilTexture), 
              t.setRenderTarget(b));
            }
            let wt = I[E];
            void 0 === wt && (wt = new _e, wt.layers.enable(E), wt.viewport = new se, I[E] = wt), 
            wt.matrix.fromArray(te.transform.matrix), wt.matrix.decompose(wt.position, wt.quaternion, wt.scale), 
            wt.projectionMatrix.fromArray(te.projectionMatrix), wt.projectionMatrixInverse.copy(wt.projectionMatrix).invert(), 
            wt.viewport.set(Pt.x, Pt.y, Pt.width, Pt.height), 0 === E && (z.matrix.copy(wt.matrix), 
            z.matrix.decompose(z.position, z.quaternion, z.scale)), !0 === Rt && z.cameras.push(wt);
          }
          let Mt = s.enabledFeatures;
          if (Mt && Mt.includes('depth-sensing') && 'gpu-optimized' == s.depthUsage && v) {
            d = n.getBinding();
            let E = d.getDepthInformation(dt[0]);
            E && E.isValid && E.texture && m.init(E, s.renderState);
          }
          if (Mt && Mt.includes('camera-access') && v) {
            t.state.unbindTexture(), d = n.getBinding();
            for (let E = 0; E < dt.length; E++) {
              let te = dt[E].camera;
              if (te) {
                let Pt = u[te];
                Pt || (Pt = new Yi, u[te] = Pt);
                let wt = d.getCameraImage(te);
                Pt.sourceTexture = wt;
              }
            }
          }
        }
        for (let dt = 0; dt < R.length; dt++) {
          let Rt = w[dt], Mt = R[dt];
          null !== Rt && void 0 !== Mt && Mt.update(Rt, $, l || a);
        }
        Jt && Jt(q, $), $.detectedPlanes && n.dispatchEvent({
          type: 'planesdetected',
          data: $
        }), _ = null;
      }), this.setAnimationLoop = function(q) {
        Jt = q;
      }, this.dispose = function() {};
    }
  }, Yn = new Ge, Mp = new oe;
  function Sp(i, t) {
    function e(m, u) {
      !0 === m.matrixAutoUpdate && m.updateMatrix(), u.value.copy(m.matrix);
    }
    function r(m, u) {
      m.opacity.value = u.opacity, u.color && m.diffuse.value.copy(u.color), u.emissive && m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity), 
      u.map && (m.map.value = u.map, e(u.map, m.mapTransform)), u.alphaMap && (m.alphaMap.value = u.alphaMap, 
      e(u.alphaMap, m.alphaMapTransform)), u.bumpMap && (m.bumpMap.value = u.bumpMap, 
      e(u.bumpMap, m.bumpMapTransform), m.bumpScale.value = u.bumpScale, 1 === u.side && (m.bumpScale.value *= -1)), 
      u.normalMap && (m.normalMap.value = u.normalMap, e(u.normalMap, m.normalMapTransform), 
      m.normalScale.value.copy(u.normalScale), 1 === u.side && m.normalScale.value.negate()), 
      u.displacementMap && (m.displacementMap.value = u.displacementMap, e(u.displacementMap, m.displacementMapTransform), 
      m.displacementScale.value = u.displacementScale, m.displacementBias.value = u.displacementBias), 
      u.emissiveMap && (m.emissiveMap.value = u.emissiveMap, e(u.emissiveMap, m.emissiveMapTransform)), 
      u.specularMap && (m.specularMap.value = u.specularMap, e(u.specularMap, m.specularMapTransform)), 
      u.alphaTest > 0 && (m.alphaTest.value = u.alphaTest);
      let A = t.get(u), T = A.envMap, b = A.envMapRotation;
      T && (m.envMap.value = T, Yn.copy(b), Yn.x *= -1, Yn.y *= -1, Yn.z *= -1, T.isCubeTexture && !1 === T.isRenderTargetTexture && (Yn.y *= -1, 
      Yn.z *= -1), m.envMapRotation.value.setFromMatrix4(Mp.makeRotationFromEuler(Yn)), 
      m.flipEnvMap.value = T.isCubeTexture && !1 === T.isRenderTargetTexture ? -1 : 1, 
      m.reflectivity.value = u.reflectivity, m.ior.value = u.ior, m.refractionRatio.value = u.refractionRatio), 
      u.lightMap && (m.lightMap.value = u.lightMap, m.lightMapIntensity.value = u.lightMapIntensity, 
      e(u.lightMap, m.lightMapTransform)), u.aoMap && (m.aoMap.value = u.aoMap, m.aoMapIntensity.value = u.aoMapIntensity, 
      e(u.aoMap, m.aoMapTransform));
    }
    function a(m, u) {
      m.diffuse.value.copy(u.color), m.opacity.value = u.opacity, u.map && (m.map.value = u.map, 
      e(u.map, m.mapTransform));
    }
    function o(m, u) {
      m.dashSize.value = u.dashSize, m.totalSize.value = u.dashSize + u.gapSize, m.scale.value = u.scale;
    }
    function c(m, u, A, T) {
      m.diffuse.value.copy(u.color), m.opacity.value = u.opacity, m.size.value = u.size * A, 
      m.scale.value = .5 * T, u.map && (m.map.value = u.map, e(u.map, m.uvTransform)), 
      u.alphaMap && (m.alphaMap.value = u.alphaMap, e(u.alphaMap, m.alphaMapTransform)), 
      u.alphaTest > 0 && (m.alphaTest.value = u.alphaTest);
    }
    function l(m, u) {
      m.diffuse.value.copy(u.color), m.opacity.value = u.opacity, m.rotation.value = u.rotation, 
      u.map && (m.map.value = u.map, e(u.map, m.mapTransform)), u.alphaMap && (m.alphaMap.value = u.alphaMap, 
      e(u.alphaMap, m.alphaMapTransform)), u.alphaTest > 0 && (m.alphaTest.value = u.alphaTest);
    }
    function h(m, u) {
      m.specular.value.copy(u.specular), m.shininess.value = Math.max(u.shininess, 1e-4);
    }
    function d(m, u) {
      u.gradientMap && (m.gradientMap.value = u.gradientMap);
    }
    function f(m, u) {
      m.metalness.value = u.metalness, u.metalnessMap && (m.metalnessMap.value = u.metalnessMap, 
      e(u.metalnessMap, m.metalnessMapTransform)), m.roughness.value = u.roughness, u.roughnessMap && (m.roughnessMap.value = u.roughnessMap, 
      e(u.roughnessMap, m.roughnessMapTransform)), u.envMap && (m.envMapIntensity.value = u.envMapIntensity);
    }
    function p(m, u, A) {
      m.ior.value = u.ior, u.sheen > 0 && (m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen), 
      m.sheenRoughness.value = u.sheenRoughness, u.sheenColorMap && (m.sheenColorMap.value = u.sheenColorMap, 
      e(u.sheenColorMap, m.sheenColorMapTransform)), u.sheenRoughnessMap && (m.sheenRoughnessMap.value = u.sheenRoughnessMap, 
      e(u.sheenRoughnessMap, m.sheenRoughnessMapTransform))), u.clearcoat > 0 && (m.clearcoat.value = u.clearcoat, 
      m.clearcoatRoughness.value = u.clearcoatRoughness, u.clearcoatMap && (m.clearcoatMap.value = u.clearcoatMap, 
      e(u.clearcoatMap, m.clearcoatMapTransform)), u.clearcoatRoughnessMap && (m.clearcoatRoughnessMap.value = u.clearcoatRoughnessMap, 
      e(u.clearcoatRoughnessMap, m.clearcoatRoughnessMapTransform)), u.clearcoatNormalMap && (m.clearcoatNormalMap.value = u.clearcoatNormalMap, 
      e(u.clearcoatNormalMap, m.clearcoatNormalMapTransform), m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale), 
      1 === u.side && m.clearcoatNormalScale.value.negate())), u.dispersion > 0 && (m.dispersion.value = u.dispersion), 
      u.iridescence > 0 && (m.iridescence.value = u.iridescence, m.iridescenceIOR.value = u.iridescenceIOR, 
      m.iridescenceThicknessMinimum.value = u.iridescenceThicknessRange[0], m.iridescenceThicknessMaximum.value = u.iridescenceThicknessRange[1], 
      u.iridescenceMap && (m.iridescenceMap.value = u.iridescenceMap, e(u.iridescenceMap, m.iridescenceMapTransform)), 
      u.iridescenceThicknessMap && (m.iridescenceThicknessMap.value = u.iridescenceThicknessMap, 
      e(u.iridescenceThicknessMap, m.iridescenceThicknessMapTransform))), u.transmission > 0 && (m.transmission.value = u.transmission, 
      m.transmissionSamplerMap.value = A.texture, m.transmissionSamplerSize.value.set(A.width, A.height), 
      u.transmissionMap && (m.transmissionMap.value = u.transmissionMap, e(u.transmissionMap, m.transmissionMapTransform)), 
      m.thickness.value = u.thickness, u.thicknessMap && (m.thicknessMap.value = u.thicknessMap, 
      e(u.thicknessMap, m.thicknessMapTransform)), m.attenuationDistance.value = u.attenuationDistance, 
      m.attenuationColor.value.copy(u.attenuationColor)), u.anisotropy > 0 && (m.anisotropyVector.value.set(u.anisotropy * Math.cos(u.anisotropyRotation), u.anisotropy * Math.sin(u.anisotropyRotation)), 
      u.anisotropyMap && (m.anisotropyMap.value = u.anisotropyMap, e(u.anisotropyMap, m.anisotropyMapTransform))), 
      m.specularIntensity.value = u.specularIntensity, m.specularColor.value.copy(u.specularColor), 
      u.specularColorMap && (m.specularColorMap.value = u.specularColorMap, e(u.specularColorMap, m.specularColorMapTransform)), 
      u.specularIntensityMap && (m.specularIntensityMap.value = u.specularIntensityMap, 
      e(u.specularIntensityMap, m.specularIntensityMapTransform));
    }
    function _(m, u) {
      u.matcap && (m.matcap.value = u.matcap);
    }
    function v(m, u) {
      let A = t.get(u).light;
      m.referencePosition.value.setFromMatrixPosition(A.matrixWorld), m.nearDistance.value = A.shadow.camera.near, 
      m.farDistance.value = A.shadow.camera.far;
    }
    return {
      refreshFogUniforms: function n(m, u) {
        u.color.getRGB(m.fogColor.value, Ka(i)), u.isFog ? (m.fogNear.value = u.near, m.fogFar.value = u.far) : u.isFogExp2 && (m.fogDensity.value = u.density);
      },
      refreshMaterialUniforms: function s(m, u, A, T, b) {
        u.isMeshBasicMaterial || u.isMeshLambertMaterial ? r(m, u) : u.isMeshToonMaterial ? (r(m, u), 
        d(m, u)) : u.isMeshPhongMaterial ? (r(m, u), h(m, u)) : u.isMeshStandardMaterial ? (r(m, u), 
        f(m, u), u.isMeshPhysicalMaterial && p(m, u, b)) : u.isMeshMatcapMaterial ? (r(m, u), 
        _(m, u)) : u.isMeshDepthMaterial ? r(m, u) : u.isMeshDistanceMaterial ? (r(m, u), 
        v(m, u)) : u.isMeshNormalMaterial ? r(m, u) : u.isLineBasicMaterial ? (a(m, u), 
        u.isLineDashedMaterial && o(m, u)) : u.isPointsMaterial ? c(m, u, A, T) : u.isSpriteMaterial ? l(m, u) : u.isShadowMaterial ? (m.color.value.copy(u.color), 
        m.opacity.value = u.opacity) : u.isShaderMaterial && (u.uniformsNeedUpdate = !1);
      }
    };
  }
  function bp(i, t, e, n) {
    let s = {}, r = {}, a = [], o = i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);
    function h(A) {
      let T = d();
      A.__bindingPointIndex = T;
      let b = i.createBuffer(), R = A.__size, w = A.usage;
      return i.bindBuffer(i.UNIFORM_BUFFER, b), i.bufferData(i.UNIFORM_BUFFER, R, w), 
      i.bindBuffer(i.UNIFORM_BUFFER, null), i.bindBufferBase(i.UNIFORM_BUFFER, T, b), 
      b;
    }
    function d() {
      for (let A = 0; A < o; A++) {
        if (-1 === a.indexOf(A)) {
          return a.push(A), A;
        }
      }
      return console.error('THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.'), 
      0;
    }
    function f(A) {
      let T = s[A.id], b = A.uniforms, R = A.__cache;
      i.bindBuffer(i.UNIFORM_BUFFER, T);
      for (let w = 0, P = b.length; w < P; w++) {
        let N = Array.isArray(b[w]) ? b[w] : [ b[w] ];
        for (let M = 0, y = N.length; M < y; M++) {
          let I = N[M];
          if (!0 === p(I, w, M, R)) {
            let z = I.__offset, H = Array.isArray(I.value) ? I.value : [ I.value ], X = 0;
            for (let Z = 0; Z < H.length; Z++) {
              let W = H[Z], et = v(W);
              'number' == typeof W || 'boolean' == typeof W ? (I.__data[0] = W, i.bufferSubData(i.UNIFORM_BUFFER, z + X, I.__data)) : W.isMatrix3 ? (I.__data[0] = W.elements[0], 
              I.__data[1] = W.elements[1], I.__data[2] = W.elements[2], I.__data[3] = 0, I.__data[4] = W.elements[3], 
              I.__data[5] = W.elements[4], I.__data[6] = W.elements[5], I.__data[7] = 0, I.__data[8] = W.elements[6], 
              I.__data[9] = W.elements[7], I.__data[10] = W.elements[8], I.__data[11] = 0) : (W.toArray(I.__data, X), 
              X += et.storage / Float32Array.BYTES_PER_ELEMENT);
            }
            i.bufferSubData(i.UNIFORM_BUFFER, z, I.__data);
          }
        }
      }
      i.bindBuffer(i.UNIFORM_BUFFER, null);
    }
    function p(A, T, b, R) {
      let w = A.value, P = T + '_' + b;
      if (void 0 === R[P]) {
        return R[P] = 'number' == typeof w || 'boolean' == typeof w ? w : w.clone(), !0;
      }
      {
        let N = R[P];
        if ('number' == typeof w || 'boolean' == typeof w) {
          if (N !== w) {
            return R[P] = w, !0;
          }
        } else if (!1 === N.equals(w)) {
          return N.copy(w), !0;
        }
      }
      return !1;
    }
    function _(A) {
      let T = A.uniforms, b = 0;
      for (let P = 0, N = T.length; P < N; P++) {
        let M = Array.isArray(T[P]) ? T[P] : [ T[P] ];
        for (let y = 0, I = M.length; y < I; y++) {
          let z = M[y], H = Array.isArray(z.value) ? z.value : [ z.value ];
          for (let X = 0, Z = H.length; X < Z; X++) {
            let W = H[X], et = v(W), k = b % 16, rt = k % et.boundary, ct = k + rt;
            b += rt, 0 !== ct && 16 - ct < et.storage && (b += 16 - ct), z.__data = new Float32Array(et.storage / Float32Array.BYTES_PER_ELEMENT), 
            z.__offset = b, b += et.storage;
          }
        }
      }
      let w = b % 16;
      return w > 0 && (b += 16 - w), A.__size = b, A.__cache = {}, this;
    }
    function v(A) {
      let T = {
        boundary: 0,
        storage: 0
      };
      return 'number' == typeof A || 'boolean' == typeof A ? (T.boundary = 4, T.storage = 4) : A.isVector2 ? (T.boundary = 8, 
      T.storage = 8) : A.isVector3 || A.isColor ? (T.boundary = 16, T.storage = 12) : A.isVector4 ? (T.boundary = 16, 
      T.storage = 16) : A.isMatrix3 ? (T.boundary = 48, T.storage = 48) : A.isMatrix4 ? (T.boundary = 64, 
      T.storage = 64) : A.isTexture ? console.warn('THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.') : console.warn('THREE.WebGLRenderer: Unsupported uniform value type.', A), 
      T;
    }
    function m(A) {
      let T = A.target;
      T.removeEventListener('dispose', m);
      let b = a.indexOf(T.__bindingPointIndex);
      a.splice(b, 1), i.deleteBuffer(s[T.id]), delete s[T.id], delete r[T.id];
    }
    return {
      bind: function c(A, T) {
        let b = T.program;
        n.uniformBlockBinding(A, b);
      },
      update: function l(A, T) {
        let b = s[A.id];
        void 0 === b && (_(A), b = h(A), s[A.id] = b, A.addEventListener('dispose', m));
        let R = T.program;
        n.updateUBOMapping(A, R);
        let w = t.render.frame;
        r[A.id] !== w && (f(A), r[A.id] = w);
      },
      dispose: function u() {
        for (let A in s) {
          i.deleteBuffer(s[A]);
        }
        a = [], s = {}, r = {};
      }
    };
  }
  var Zr = class {
    constructor(t = {}) {
      let {canvas: e = Il(), context: n = null, depth: s = !0, stencil: r = !1, alpha: a = !1, antialias: o = !1, premultipliedAlpha: c = !0, preserveDrawingBuffer: l = !1, powerPreference: h = 'default', failIfMajorPerformanceCaveat: d = !1, reversedDepthBuffer: f = !1} = t;
      this.isWebGLRenderer = !0;
      let p;
      if (null !== n) {
        if (typeof WebGLRenderingContext < 'u' && n instanceof WebGLRenderingContext) {
          throw new Error('THREE.WebGLRenderer: WebGL 1 is not supported since r163.');
        }
        p = n.getContextAttributes().alpha;
      } else {
        p = a;
      }
      let _ = new Uint32Array(4), v = new Int32Array(4), m = null, u = null, A = [], T = [];
      this.domElement = e, this.debug = {
        checkShaderErrors: !0,
        onShaderError: null
      }, this.autoClear = !0, this.autoClearColor = !0, this.autoClearDepth = !0, this.autoClearStencil = !0, 
      this.sortObjects = !0, this.clippingPlanes = [], this.localClippingEnabled = !1, 
      this.toneMapping = 0, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
      let b = this, R = !1;
      this._outputColorSpace = ge;
      let w = 0, P = 0, N = null, M = -1, y = null, I = new se, z = new se, H = null, X = new kt(0), Z = 0, W = e.width, et = e.height, k = 1, rt = null, ct = null, St = new se(0, 0, W, et), Ft = new se(0, 0, W, et), Jt = !1, jt = new mi, Wt = !1, q = !1, $ = new oe, dt = new F, Rt = new se, Mt = {
        background: null,
        fog: null,
        environment: null,
        overrideMaterial: null,
        isScene: !0
      }, zt = !1;
      function fe() {
        return null === N ? k : 1;
      }
      let E = n;
      function te(x, L) {
        return e.getContext(x, L);
      }
      try {
        let x = {
          alpha: !0,
          depth: s,
          stencil: r,
          antialias: o,
          premultipliedAlpha: c,
          preserveDrawingBuffer: l,
          powerPreference: h,
          failIfMajorPerformanceCaveat: d
        };
        if ('setAttribute' in e && e.setAttribute('data-engine', 'three.js r180'), e.addEventListener('webglcontextlost', it, !1), 
        e.addEventListener('webglcontextrestored', ut, !1), e.addEventListener('webglcontextcreationerror', K, !1), 
        null === E) {
          let L = 'webgl2';
          if (E = te(L, x), null === E) {
            throw te(L) ? new Error('Error creating WebGL context with your selected attributes.') : new Error('Error creating WebGL context.');
          }
        }
      } catch (x) {
        throw console.error('THREE.WebGLRenderer: ' + x.message), x;
      }
      let Pt, wt, mt, ee, gt, Ut, ue, ae, S, g, U, G, J, V, yt, nt, _t, xt, j, lt, At, vt, at, Dt;
      function C() {
        Pt = new kd(E), Pt.init(), vt = new xp(E, Pt), wt = new Dd(E, Pt, t, vt), mt = new gp(E, Pt), 
        wt.reversedDepthBuffer && f && mt.buffers.depth.setReversed(!0), ee = new Gd(E), 
        gt = new ip, Ut = new _p(E, Pt, mt, gt, wt, vt, ee), ue = new Nd(b), ae = new zd(b), 
        S = new Jc(E), at = new Pd(E, S), g = new Vd(E, S, ee, at), U = new Xd(E, g, S, ee), 
        j = new Wd(E, wt, Ut), nt = new Ud(gt), G = new np(b, ue, ae, Pt, wt, at, nt), J = new Sp(b, gt), 
        V = new rp, yt = new up(Pt), xt = new Id(b, ue, ae, mt, U, p, c), _t = new pp(b, U, wt), 
        Dt = new bp(E, ee, wt, mt), lt = new Ld(E, Pt, ee), At = new Hd(E, Pt, ee), ee.programs = G.programs, 
        b.capabilities = wt, b.extensions = Pt, b.properties = gt, b.renderLists = V, b.shadowMap = _t, 
        b.state = mt, b.info = ee;
      }
      C();
      let tt = new mo(b, E);
      this.xr = tt, this.getContext = function() {
        return E;
      }, this.getContextAttributes = function() {
        return E.getContextAttributes();
      }, this.forceContextLoss = function() {
        let x = Pt.get('WEBGL_lose_context');
        x && x.loseContext();
      }, this.forceContextRestore = function() {
        let x = Pt.get('WEBGL_lose_context');
        x && x.restoreContext();
      }, this.getPixelRatio = function() {
        return k;
      }, this.setPixelRatio = function(x) {
        void 0 !== x && (k = x, this.setSize(W, et, !1));
      }, this.getSize = function(x) {
        return x.set(W, et);
      }, this.setSize = function(x, L, O = !0) {
        tt.isPresenting ? console.warn('THREE.WebGLRenderer: Can\'t change size while VR device is presenting.') : (W = x, 
        et = L, e.width = Math.floor(x * k), e.height = Math.floor(L * k), !0 === O && (e.style.width = x + 'px', 
        e.style.height = L + 'px'), this.setViewport(0, 0, x, L));
      }, this.getDrawingBufferSize = function(x) {
        return x.set(W * k, et * k).floor();
      }, this.setDrawingBufferSize = function(x, L, O) {
        W = x, et = L, k = O, e.width = Math.floor(x * O), e.height = Math.floor(L * O), 
        this.setViewport(0, 0, x, L);
      }, this.getCurrentViewport = function(x) {
        return x.copy(I);
      }, this.getViewport = function(x) {
        return x.copy(St);
      }, this.setViewport = function(x, L, O, B) {
        x.isVector4 ? St.set(x.x, x.y, x.z, x.w) : St.set(x, L, O, B), mt.viewport(I.copy(St).multiplyScalar(k).round());
      }, this.getScissor = function(x) {
        return x.copy(Ft);
      }, this.setScissor = function(x, L, O, B) {
        x.isVector4 ? Ft.set(x.x, x.y, x.z, x.w) : Ft.set(x, L, O, B), mt.scissor(z.copy(Ft).multiplyScalar(k).round());
      }, this.getScissorTest = function() {
        return Jt;
      }, this.setScissorTest = function(x) {
        mt.setScissorTest(Jt = x);
      }, this.setOpaqueSort = function(x) {
        rt = x;
      }, this.setTransparentSort = function(x) {
        ct = x;
      }, this.getClearColor = function(x) {
        return x.copy(xt.getClearColor());
      }, this.setClearColor = function() {
        xt.setClearColor(...arguments);
      }, this.getClearAlpha = function() {
        return xt.getClearAlpha();
      }, this.setClearAlpha = function() {
        xt.setClearAlpha(...arguments);
      }, this.clear = function(x = !0, L = !0, O = !0) {
        let B = 0;
        if (x) {
          let D = !1;
          if (null !== N) {
            let Q = N.texture.format;
            D = 1033 === Q || 1031 === Q || 1029 === Q;
          }
          if (D) {
            let Q = N.texture.type, ot = Q === Xe || Q === In || Q === xi || Q === yi || 1017 === Q || 1018 === Q, ft = xt.getClearColor(), ht = xt.getClearAlpha(), Tt = ft.r, Ct = ft.g, bt = ft.b;
            ot ? (_[0] = Tt, _[1] = Ct, _[2] = bt, _[3] = ht, E.clearBufferuiv(E.COLOR, 0, _)) : (v[0] = Tt, 
            v[1] = Ct, v[2] = bt, v[3] = ht, E.clearBufferiv(E.COLOR, 0, v));
          } else {
            B |= E.COLOR_BUFFER_BIT;
          }
        }
        L && (B |= E.DEPTH_BUFFER_BIT), O && (B |= E.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), 
        E.clear(B);
      }, this.clearColor = function() {
        this.clear(!0, !1, !1);
      }, this.clearDepth = function() {
        this.clear(!1, !0, !1);
      }, this.clearStencil = function() {
        this.clear(!1, !1, !0);
      }, this.dispose = function() {
        e.removeEventListener('webglcontextlost', it, !1), e.removeEventListener('webglcontextrestored', ut, !1), 
        e.removeEventListener('webglcontextcreationerror', K, !1), xt.dispose(), V.dispose(), 
        yt.dispose(), gt.dispose(), ue.dispose(), ae.dispose(), U.dispose(), at.dispose(), 
        Dt.dispose(), G.dispose(), tt.dispose(), tt.removeEventListener('sessionstart', qe), 
        tt.removeEventListener('sessionend', xo), Ln.stop();
      };
      function it(x) {
        x.preventDefault(), console.log('THREE.WebGLRenderer: Context Lost.'), R = !0;
      }
      function ut() {
        console.log('THREE.WebGLRenderer: Context Restored.'), R = !1;
        let x = ee.autoReset, L = _t.enabled, O = _t.autoUpdate, B = _t.needsUpdate, D = _t.type;
        C(), ee.autoReset = x, _t.enabled = L, _t.autoUpdate = O, _t.needsUpdate = B, _t.type = D;
      }
      function K(x) {
        console.error('THREE.WebGLRenderer: A WebGL context could not be created. Reason: ', x.statusMessage);
      }
      function Y(x) {
        let L = x.target;
        L.removeEventListener('dispose', Y), pt(L);
      }
      function pt(x) {
        It(x), gt.remove(x);
      }
      function It(x) {
        let L = gt.get(x).programs;
        void 0 !== L && (L.forEach(function(O) {
          G.releaseProgram(O);
        }), x.isShaderMaterial && G.releaseShaderCache(x));
      }
      this.renderBufferDirect = function(x, L, O, B, D, Q) {
        null === L && (L = Mt);
        let ot = D.isMesh && D.matrixWorld.determinant() < 0, ft = hc(x, L, O, B, D);
        mt.setMaterial(B, ot);
        let ht = O.index, Tt = 1;
        if (!0 === B.wireframe) {
          if (ht = g.getWireframeAttribute(O), void 0 === ht) {
            return;
          }
          Tt = 2;
        }
        let Ct = O.drawRange, bt = O.attributes.position, Ot = Ct.start * Tt, Yt = (Ct.start + Ct.count) * Tt;
        null !== Q && (Ot = Math.max(Ot, Q.start * Tt), Yt = Math.min(Yt, (Q.start + Q.count) * Tt)), 
        null !== ht ? (Ot = Math.max(Ot, 0), Yt = Math.min(Yt, ht.count)) : null != bt && (Ot = Math.max(Ot, 0), 
        Yt = Math.min(Yt, bt.count));
        let re = Yt - Ot;
        if (re < 0 || re === 1 / 0) {
          return;
        }
        at.setup(D, B, ft, O, ht);
        let Kt, Zt = lt;
        if (null !== ht && (Kt = S.get(ht), Zt = At, Zt.setIndex(Kt)), D.isMesh) {
          !0 === B.wireframe ? (mt.setLineWidth(B.wireframeLinewidth * fe()), Zt.setMode(E.LINES)) : Zt.setMode(E.TRIANGLES);
        } else if (D.isLine) {
          let Et = B.linewidth;
          void 0 === Et && (Et = 1), mt.setLineWidth(Et * fe()), D.isLineSegments ? Zt.setMode(E.LINES) : D.isLineLoop ? Zt.setMode(E.LINE_LOOP) : Zt.setMode(E.LINE_STRIP);
        } else {
          D.isPoints ? Zt.setMode(E.POINTS) : D.isSprite && Zt.setMode(E.TRIANGLES);
        }
        if (D.isBatchedMesh) {
          if (null !== D._multiDrawInstances) {
            ui('THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.'), 
            Zt.renderMultiDrawInstances(D._multiDrawStarts, D._multiDrawCounts, D._multiDrawCount, D._multiDrawInstances);
          } else if (Pt.get('WEBGL_multi_draw')) {
            Zt.renderMultiDraw(D._multiDrawStarts, D._multiDrawCounts, D._multiDrawCount);
          } else {
            let Et = D._multiDrawStarts, ne = D._multiDrawCounts, Ht = D._multiDrawCount, Ae = ht ? S.get(ht).bytesPerElement : 1, $n = gt.get(B).currentProgram.getUniforms();
            for (let we = 0; we < Ht; we++) {
              $n.setValue(E, '_gl_DrawID', we), Zt.render(Et[we] / Ae, ne[we]);
            }
          }
        } else if (D.isInstancedMesh) {
          Zt.renderInstances(Ot, re, D.count);
        } else if (O.isInstancedBufferGeometry) {
          let Et = void 0 !== O._maxInstanceCount ? O._maxInstanceCount : 1 / 0, ne = Math.min(O.instanceCount, Et);
          Zt.renderInstances(Ot, re, ne);
        } else {
          Zt.render(Ot, re);
        }
      };
      function $t(x, L, O) {
        !0 === x.transparent && 2 === x.side && !1 === x.forceSinglePass ? (x.side = 1, 
        x.needsUpdate = !0, hs(x, L, O), x.side = 0, x.needsUpdate = !0, hs(x, L, O), x.side = 2) : hs(x, L, O);
      }
      this.compile = function(x, L, O = null) {
        null === O && (O = x), u = yt.get(O), u.init(L), T.push(u), O.traverseVisible(function(D) {
          D.isLight && D.layers.test(L.layers) && (u.pushLight(D), D.castShadow && u.pushShadow(D));
        }), x !== O && x.traverseVisible(function(D) {
          D.isLight && D.layers.test(L.layers) && (u.pushLight(D), D.castShadow && u.pushShadow(D));
        }), u.setupLights();
        let B = new Set;
        return x.traverse(function(D) {
          if (!(D.isMesh || D.isPoints || D.isLine || D.isSprite)) {
            return;
          }
          let Q = D.material;
          if (Q) {
            if (Array.isArray(Q)) {
              for (let ot = 0; ot < Q.length; ot++) {
                let ft = Q[ot];
                $t(ft, O, D), B.add(ft);
              }
            } else {
              $t(Q, O, D), B.add(Q);
            }
          }
        }), u = T.pop(), B;
      }, this.compileAsync = function(x, L, O = null) {
        let B = this.compile(x, L, O);
        return new Promise(D => {
          function Q() {
            B.forEach(function(ot) {
              gt.get(ot).currentProgram.isReady() && B.delete(ot);
            }), 0 !== B.size ? setTimeout(Q, 10) : D(x);
          }
          null !== Pt.get('KHR_parallel_shader_compile') ? Q() : setTimeout(Q, 10);
        });
      };
      let Xt = null;
      function qe() {
        Ln.stop();
      }
      function xo() {
        Ln.start();
      }
      let Ln = new sc;
      Ln.setAnimationLoop(function je(x) {
        Xt && Xt(x);
      }), typeof self < 'u' && Ln.setContext(self), this.setAnimationLoop = function(x) {
        Xt = x, tt.setAnimationLoop(x), null === x ? Ln.stop() : Ln.start();
      }, tt.addEventListener('sessionstart', qe), tt.addEventListener('sessionend', xo), 
      this.render = function(x, L) {
        if (void 0 !== L && !0 !== L.isCamera) {
          console.error('THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.');
          return;
        }
        if (!0 === R) {
          return;
        }
        if (!0 === x.matrixWorldAutoUpdate && x.updateMatrixWorld(), null === L.parent && !0 === L.matrixWorldAutoUpdate && L.updateMatrixWorld(), 
        !0 === tt.enabled && !0 === tt.isPresenting && (!0 === tt.cameraAutoUpdate && tt.updateCamera(L), 
        L = tt.getCamera()), !0 === x.isScene && x.onBeforeRender(b, x, L, N), u = yt.get(x, T.length), 
        u.init(L), T.push(u), $.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse), 
        jt.setFromProjectionMatrix($, Ve, L.reversedDepth), q = this.localClippingEnabled, 
        Wt = nt.init(this.clippingPlanes, q), m = V.get(x, A.length), m.init(), A.push(m), 
        !0 === tt.enabled && !0 === tt.isPresenting) {
          let Q = b.xr.getDepthSensingMesh();
          null !== Q && Qr(Q, L, -1 / 0, b.sortObjects);
        }
        Qr(x, L, 0, b.sortObjects), m.finish(), !0 === b.sortObjects && m.sort(rt, ct), 
        zt = !1 === tt.enabled || !1 === tt.isPresenting || !1 === tt.hasDepthSensing(), 
        zt && xt.addToRenderList(m, x), this.info.render.frame++, !0 === Wt && nt.beginShadows();
        let O = u.state.shadowsArray;
        _t.render(O, x, L), !0 === Wt && nt.endShadows(), !0 === this.info.autoReset && this.info.reset();
        let B = m.opaque, D = m.transmissive;
        if (u.setupLights(), L.isArrayCamera) {
          let Q = L.cameras;
          if (D.length > 0) {
            for (let ot = 0, ft = Q.length; ot < ft; ot++) {
              let ht = Q[ot];
              yo(B, D, x, ht);
            }
          }
          zt && xt.render(x);
          for (let ot = 0, ft = Q.length; ot < ft; ot++) {
            let ht = Q[ot];
            vo(m, x, ht, ht.viewport);
          }
        } else {
          D.length > 0 && yo(B, D, x, L), zt && xt.render(x), vo(m, x, L);
        }
        null !== N && 0 === P && (Ut.updateMultisampleRenderTarget(N), Ut.updateRenderTargetMipmap(N)), 
        !0 === x.isScene && x.onAfterRender(b, x, L), at.resetDefaultState(), M = -1, y = null, 
        T.pop(), T.length > 0 ? (u = T[T.length - 1], !0 === Wt && nt.setGlobalState(b.clippingPlanes, u.state.camera)) : u = null, 
        A.pop(), m = A.length > 0 ? A[A.length - 1] : null;
      };
      function Qr(x, L, O, B) {
        if (!1 === x.visible) {
          return;
        }
        if (x.layers.test(L.layers)) {
          if (x.isGroup) {
            O = x.renderOrder;
          } else if (x.isLOD) {
            !0 === x.autoUpdate && x.update(L);
          } else if (x.isLight) {
            u.pushLight(x), x.castShadow && u.pushShadow(x);
          } else if (x.isSprite) {
            if (!x.frustumCulled || jt.intersectsSprite(x)) {
              B && Rt.setFromMatrixPosition(x.matrixWorld).applyMatrix4($);
              let ot = U.update(x), ft = x.material;
              ft.visible && m.push(x, ot, ft, O, Rt.z, null);
            }
          } else if ((x.isMesh || x.isLine || x.isPoints) && (!x.frustumCulled || jt.intersectsObject(x))) {
            let ot = U.update(x), ft = x.material;
            if (B && (void 0 !== x.boundingSphere ? (null === x.boundingSphere && x.computeBoundingSphere(), 
            Rt.copy(x.boundingSphere.center)) : (null === ot.boundingSphere && ot.computeBoundingSphere(), 
            Rt.copy(ot.boundingSphere.center)), Rt.applyMatrix4(x.matrixWorld).applyMatrix4($)), 
            Array.isArray(ft)) {
              let ht = ot.groups;
              for (let Tt = 0, Ct = ht.length; Tt < Ct; Tt++) {
                let bt = ht[Tt], Ot = ft[bt.materialIndex];
                Ot && Ot.visible && m.push(x, ot, Ot, O, Rt.z, bt);
              }
            } else {
              ft.visible && m.push(x, ot, ft, O, Rt.z, null);
            }
          }
        }
        let Q = x.children;
        for (let ot = 0, ft = Q.length; ot < ft; ot++) {
          Qr(Q[ot], L, O, B);
        }
      }
      function vo(x, L, O, B) {
        let D = x.opaque, Q = x.transmissive, ot = x.transparent;
        u.setupLightsView(O), !0 === Wt && nt.setGlobalState(b.clippingPlanes, O), B && mt.viewport(I.copy(B)), 
        D.length > 0 && cs(D, L, O), Q.length > 0 && cs(Q, L, O), ot.length > 0 && cs(ot, L, O), 
        mt.buffers.depth.setTest(!0), mt.buffers.depth.setMask(!0), mt.buffers.color.setMask(!0), 
        mt.setPolygonOffset(!1);
      }
      function yo(x, L, O, B) {
        if (null !== (!0 === O.isScene ? O.overrideMaterial : null)) {
          return;
        }
        void 0 === u.state.transmissionRenderTarget[B.id] && (u.state.transmissionRenderTarget[B.id] = new Ze(1, 1, {
          generateMipmaps: !0,
          type: Pt.has('EXT_color_buffer_half_float') || Pt.has('EXT_color_buffer_float') ? vi : Xe,
          minFilter: Rn,
          samples: 4,
          stencilBuffer: r,
          resolveDepthBuffer: !1,
          resolveStencilBuffer: !1,
          colorSpace: Vt.workingColorSpace
        }));
        let Q = u.state.transmissionRenderTarget[B.id], ot = B.viewport || I;
        Q.setSize(ot.z * b.transmissionResolutionScale, ot.w * b.transmissionResolutionScale);
        let ft = b.getRenderTarget(), ht = b.getActiveCubeFace(), Tt = b.getActiveMipmapLevel();
        b.setRenderTarget(Q), b.getClearColor(X), Z = b.getClearAlpha(), Z < 1 && b.setClearColor(16777215, .5), 
        b.clear(), zt && xt.render(O);
        let Ct = b.toneMapping;
        b.toneMapping = 0;
        let bt = B.viewport;
        if (void 0 !== B.viewport && (B.viewport = void 0), u.setupLightsView(B), !0 === Wt && nt.setGlobalState(b.clippingPlanes, B), 
        cs(x, O, B), Ut.updateMultisampleRenderTarget(Q), Ut.updateRenderTargetMipmap(Q), 
        !1 === Pt.has('WEBGL_multisampled_render_to_texture')) {
          let Ot = !1;
          for (let Yt = 0, re = L.length; Yt < re; Yt++) {
            let Kt = L[Yt], Zt = Kt.object, Et = Kt.geometry, ne = Kt.material, Ht = Kt.group;
            if (2 === ne.side && Zt.layers.test(B.layers)) {
              let Ae = ne.side;
              ne.side = 1, ne.needsUpdate = !0, Mo(Zt, O, B, Et, ne, Ht), ne.side = Ae, ne.needsUpdate = !0, 
              Ot = !0;
            }
          }
          !0 === Ot && (Ut.updateMultisampleRenderTarget(Q), Ut.updateRenderTargetMipmap(Q));
        }
        b.setRenderTarget(ft, ht, Tt), b.setClearColor(X, Z), void 0 !== bt && (B.viewport = bt), 
        b.toneMapping = Ct;
      }
      function cs(x, L, O) {
        let B = !0 === L.isScene ? L.overrideMaterial : null;
        for (let D = 0, Q = x.length; D < Q; D++) {
          let ot = x[D], ft = ot.object, ht = ot.geometry, Tt = ot.group, Ct = ot.material;
          !0 === Ct.allowOverride && null !== B && (Ct = B), ft.layers.test(O.layers) && Mo(ft, L, O, ht, Ct, Tt);
        }
      }
      function Mo(x, L, O, B, D, Q) {
        x.onBeforeRender(b, L, O, B, D, Q), x.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse, x.matrixWorld), 
        x.normalMatrix.getNormalMatrix(x.modelViewMatrix), D.onBeforeRender(b, L, O, B, x, Q), 
        !0 === D.transparent && 2 === D.side && !1 === D.forceSinglePass ? (D.side = 1, 
        D.needsUpdate = !0, b.renderBufferDirect(O, L, B, D, x, Q), D.side = 0, D.needsUpdate = !0, 
        b.renderBufferDirect(O, L, B, D, x, Q), D.side = 2) : b.renderBufferDirect(O, L, B, D, x, Q), 
        x.onAfterRender(b, L, O, B, D, Q);
      }
      function hs(x, L, O) {
        !0 !== L.isScene && (L = Mt);
        let B = gt.get(x), D = u.state.lights, Q = u.state.shadowsArray, ot = D.state.version, ft = G.getParameters(x, D.state, Q, L, O), ht = G.getProgramCacheKey(ft), Tt = B.programs;
        B.environment = x.isMeshStandardMaterial ? L.environment : null, B.fog = L.fog, 
        B.envMap = (x.isMeshStandardMaterial ? ae : ue).get(x.envMap || B.environment), 
        B.envMapRotation = null !== B.environment && null === x.envMap ? L.environmentRotation : x.envMapRotation, 
        void 0 === Tt && (x.addEventListener('dispose', Y), Tt = new Map, B.programs = Tt);
        let Ct = Tt.get(ht);
        if (void 0 !== Ct) {
          if (B.currentProgram === Ct && B.lightsStateVersion === ot) {
            return bo(x, ft), Ct;
          }
        } else {
          ft.uniforms = G.getUniforms(x), x.onBeforeCompile(ft, b), Ct = G.acquireProgram(ft, ht), 
          Tt.set(ht, Ct), B.uniforms = ft.uniforms;
        }
        let bt = B.uniforms;
        return (!x.isShaderMaterial && !x.isRawShaderMaterial || !0 === x.clipping) && (bt.clippingPlanes = nt.uniform), 
        bo(x, ft), B.needsLights = dc(x), B.lightsStateVersion = ot, B.needsLights && (bt.ambientLightColor.value = D.state.ambient, 
        bt.lightProbe.value = D.state.probe, bt.directionalLights.value = D.state.directional, 
        bt.directionalLightShadows.value = D.state.directionalShadow, bt.spotLights.value = D.state.spot, 
        bt.spotLightShadows.value = D.state.spotShadow, bt.rectAreaLights.value = D.state.rectArea, 
        bt.ltc_1.value = D.state.rectAreaLTC1, bt.ltc_2.value = D.state.rectAreaLTC2, bt.pointLights.value = D.state.point, 
        bt.pointLightShadows.value = D.state.pointShadow, bt.hemisphereLights.value = D.state.hemi, 
        bt.directionalShadowMap.value = D.state.directionalShadowMap, bt.directionalShadowMatrix.value = D.state.directionalShadowMatrix, 
        bt.spotShadowMap.value = D.state.spotShadowMap, bt.spotLightMatrix.value = D.state.spotLightMatrix, 
        bt.spotLightMap.value = D.state.spotLightMap, bt.pointShadowMap.value = D.state.pointShadowMap, 
        bt.pointShadowMatrix.value = D.state.pointShadowMatrix), B.currentProgram = Ct, 
        B.uniformsList = null, Ct;
      }
      function So(x) {
        if (null === x.uniformsList) {
          let L = x.currentProgram.getUniforms();
          x.uniformsList = Ei.seqWithValue(L.seq, x.uniforms);
        }
        return x.uniformsList;
      }
      function bo(x, L) {
        let O = gt.get(x);
        O.outputColorSpace = L.outputColorSpace, O.batching = L.batching, O.batchingColor = L.batchingColor, 
        O.instancing = L.instancing, O.instancingColor = L.instancingColor, O.instancingMorph = L.instancingMorph, 
        O.skinning = L.skinning, O.morphTargets = L.morphTargets, O.morphNormals = L.morphNormals, 
        O.morphColors = L.morphColors, O.morphTargetsCount = L.morphTargetsCount, O.numClippingPlanes = L.numClippingPlanes, 
        O.numIntersection = L.numClipIntersection, O.vertexAlphas = L.vertexAlphas, O.vertexTangents = L.vertexTangents, 
        O.toneMapping = L.toneMapping;
      }
      function hc(x, L, O, B, D) {
        !0 !== L.isScene && (L = Mt), Ut.resetTextureUnits();
        let Q = L.fog, ot = B.isMeshStandardMaterial ? L.environment : null, ft = null === N ? b.outputColorSpace : !0 === N.isXRRenderTarget ? N.texture.colorSpace : Vn, ht = (B.isMeshStandardMaterial ? ae : ue).get(B.envMap || ot), Tt = !0 === B.vertexColors && !!O.attributes.color && 4 === O.attributes.color.itemSize, Ct = !!O.attributes.tangent && (!!B.normalMap || B.anisotropy > 0), bt = !!O.morphAttributes.position, Ot = !!O.morphAttributes.normal, Yt = !!O.morphAttributes.color, re = 0;
        B.toneMapped && (null === N || !0 === N.isXRRenderTarget) && (re = b.toneMapping);
        let Kt = O.morphAttributes.position || O.morphAttributes.normal || O.morphAttributes.color, Zt = void 0 !== Kt ? Kt.length : 0, Et = gt.get(B), ne = u.state.lights;
        if (!0 === Wt && (!0 === q || x !== y)) {
          let ve = x === y && B.id === M;
          nt.setState(B, x, ve);
        }
        let Ht = !1;
        B.version === Et.__version ? (Et.needsLights && Et.lightsStateVersion !== ne.state.version || Et.outputColorSpace !== ft || D.isBatchedMesh && !1 === Et.batching || !D.isBatchedMesh && !0 === Et.batching || D.isBatchedMesh && !0 === Et.batchingColor && null === D.colorTexture || D.isBatchedMesh && !1 === Et.batchingColor && null !== D.colorTexture || D.isInstancedMesh && !1 === Et.instancing || !D.isInstancedMesh && !0 === Et.instancing || D.isSkinnedMesh && !1 === Et.skinning || !D.isSkinnedMesh && !0 === Et.skinning || D.isInstancedMesh && !0 === Et.instancingColor && null === D.instanceColor || D.isInstancedMesh && !1 === Et.instancingColor && null !== D.instanceColor || D.isInstancedMesh && !0 === Et.instancingMorph && null === D.morphTexture || D.isInstancedMesh && !1 === Et.instancingMorph && null !== D.morphTexture || Et.envMap !== ht || !0 === B.fog && Et.fog !== Q || void 0 !== Et.numClippingPlanes && (Et.numClippingPlanes !== nt.numPlanes || Et.numIntersection !== nt.numIntersection) || Et.vertexAlphas !== Tt || Et.vertexTangents !== Ct || Et.morphTargets !== bt || Et.morphNormals !== Ot || Et.morphColors !== Yt || Et.toneMapping !== re || Et.morphTargetsCount !== Zt) && (Ht = !0) : (Ht = !0, 
        Et.__version = B.version);
        let Ae = Et.currentProgram;
        !0 === Ht && (Ae = hs(B, L, D));
        let $n = !1, we = !1, wi = !1, ie = Ae.getUniforms(), De = Et.uniforms;
        if (mt.useProgram(Ae.program) && ($n = !0, we = !0, wi = !0), B.id !== M && (M = B.id, 
        we = !0), $n || y !== x) {
          mt.buffers.depth.getReversed() && !0 !== x.reversedDepth && (x._reversedDepth = !0, 
          x.updateProjectionMatrix()), ie.setValue(E, 'projectionMatrix', x.projectionMatrix), 
          ie.setValue(E, 'viewMatrix', x.matrixWorldInverse);
          let Se = ie.map.cameraPosition;
          void 0 !== Se && Se.setValue(E, dt.setFromMatrixPosition(x.matrixWorld)), wt.logarithmicDepthBuffer && ie.setValue(E, 'logDepthBufFC', 2 / (Math.log(x.far + 1) / Math.LN2)), 
          (B.isMeshPhongMaterial || B.isMeshToonMaterial || B.isMeshLambertMaterial || B.isMeshBasicMaterial || B.isMeshStandardMaterial || B.isShaderMaterial) && ie.setValue(E, 'isOrthographic', !0 === x.isOrthographicCamera), 
          y !== x && (y = x, we = !0, wi = !0);
        }
        if (D.isSkinnedMesh) {
          ie.setOptional(E, D, 'bindMatrix'), ie.setOptional(E, D, 'bindMatrixInverse');
          let ve = D.skeleton;
          ve && (null === ve.boneTexture && ve.computeBoneTexture(), ie.setValue(E, 'boneTexture', ve.boneTexture, Ut));
        }
        D.isBatchedMesh && (ie.setOptional(E, D, 'batchingTexture'), ie.setValue(E, 'batchingTexture', D._matricesTexture, Ut), 
        ie.setOptional(E, D, 'batchingIdTexture'), ie.setValue(E, 'batchingIdTexture', D._indirectTexture, Ut), 
        ie.setOptional(E, D, 'batchingColorTexture'), null !== D._colorsTexture && ie.setValue(E, 'batchingColorTexture', D._colorsTexture, Ut));
        let Ue = O.morphAttributes;
        if ((void 0 !== Ue.position || void 0 !== Ue.normal || void 0 !== Ue.color) && j.update(D, O, Ae), 
        (we || Et.receiveShadow !== D.receiveShadow) && (Et.receiveShadow = D.receiveShadow, 
        ie.setValue(E, 'receiveShadow', D.receiveShadow)), B.isMeshGouraudMaterial && null !== B.envMap && (De.envMap.value = ht, 
        De.flipEnvMap.value = ht.isCubeTexture && !1 === ht.isRenderTargetTexture ? -1 : 1), 
        B.isMeshStandardMaterial && null === B.envMap && null !== L.environment && (De.envMapIntensity.value = L.environmentIntensity), 
        we && (ie.setValue(E, 'toneMappingExposure', b.toneMappingExposure), Et.needsLights && uc(De, wi), 
        Q && !0 === B.fog && J.refreshFogUniforms(De, Q), J.refreshMaterialUniforms(De, B, k, et, u.state.transmissionRenderTarget[x.id]), 
        Ei.upload(E, So(Et), De, Ut)), B.isShaderMaterial && !0 === B.uniformsNeedUpdate && (Ei.upload(E, So(Et), De, Ut), 
        B.uniformsNeedUpdate = !1), B.isSpriteMaterial && ie.setValue(E, 'center', D.center), 
        ie.setValue(E, 'modelViewMatrix', D.modelViewMatrix), ie.setValue(E, 'normalMatrix', D.normalMatrix), 
        ie.setValue(E, 'modelMatrix', D.matrixWorld), B.isShaderMaterial || B.isRawShaderMaterial) {
          let ve = B.uniformsGroups;
          for (let Se = 0, jr = ve.length; Se < jr; Se++) {
            let Dn = ve[Se];
            Dt.update(Dn, Ae), Dt.bind(Dn, Ae);
          }
        }
        return Ae;
      }
      function uc(x, L) {
        x.ambientLightColor.needsUpdate = L, x.lightProbe.needsUpdate = L, x.directionalLights.needsUpdate = L, 
        x.directionalLightShadows.needsUpdate = L, x.pointLights.needsUpdate = L, x.pointLightShadows.needsUpdate = L, 
        x.spotLights.needsUpdate = L, x.spotLightShadows.needsUpdate = L, x.rectAreaLights.needsUpdate = L, 
        x.hemisphereLights.needsUpdate = L;
      }
      function dc(x) {
        return x.isMeshLambertMaterial || x.isMeshToonMaterial || x.isMeshPhongMaterial || x.isMeshStandardMaterial || x.isShadowMaterial || x.isShaderMaterial && !0 === x.lights;
      }
      this.getActiveCubeFace = function() {
        return w;
      }, this.getActiveMipmapLevel = function() {
        return P;
      }, this.getRenderTarget = function() {
        return N;
      }, this.setRenderTargetTextures = function(x, L, O) {
        let B = gt.get(x);
        B.__autoAllocateDepthBuffer = !1 === x.resolveDepthBuffer, !1 === B.__autoAllocateDepthBuffer && (B.__useRenderToTexture = !1), 
        gt.get(x.texture).__webglTexture = L, gt.get(x.depthTexture).__webglTexture = B.__autoAllocateDepthBuffer ? void 0 : O, 
        B.__hasExternalTextures = !0;
      }, this.setRenderTargetFramebuffer = function(x, L) {
        let O = gt.get(x);
        O.__webglFramebuffer = L, O.__useDefaultFramebuffer = void 0 === L;
      };
      let fc = E.createFramebuffer();
      this.setRenderTarget = function(x, L = 0, O = 0) {
        N = x, w = L, P = O;
        let B = !0, D = null, Q = !1, ot = !1;
        if (x) {
          let ht = gt.get(x);
          if (void 0 !== ht.__useDefaultFramebuffer) {
            mt.bindFramebuffer(E.FRAMEBUFFER, null), B = !1;
          } else if (void 0 === ht.__webglFramebuffer) {
            Ut.setupRenderTarget(x);
          } else if (ht.__hasExternalTextures) {
            Ut.rebindTextures(x, gt.get(x.texture).__webglTexture, gt.get(x.depthTexture).__webglTexture);
          } else if (x.depthBuffer) {
            let bt = x.depthTexture;
            if (ht.__boundDepthTexture !== bt) {
              if (null !== bt && gt.has(bt) && (x.width !== bt.image.width || x.height !== bt.image.height)) {
                throw new Error('WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.');
              }
              Ut.setupDepthRenderbuffer(x);
            }
          }
          let Tt = x.texture;
          (Tt.isData3DTexture || Tt.isDataArrayTexture || Tt.isCompressedArrayTexture) && (ot = !0);
          let Ct = gt.get(x).__webglFramebuffer;
          x.isWebGLCubeRenderTarget ? (D = Array.isArray(Ct[L]) ? Ct[L][O] : Ct[L], Q = !0) : D = x.samples > 0 && !1 === Ut.useMultisampledRTT(x) ? gt.get(x).__webglMultisampledFramebuffer : Array.isArray(Ct) ? Ct[O] : Ct, 
          I.copy(x.viewport), z.copy(x.scissor), H = x.scissorTest;
        } else {
          I.copy(St).multiplyScalar(k).floor(), z.copy(Ft).multiplyScalar(k).floor(), H = Jt;
        }
        if (0 !== O && (D = fc), mt.bindFramebuffer(E.FRAMEBUFFER, D) && B && mt.drawBuffers(x, D), 
        mt.viewport(I), mt.scissor(z), mt.setScissorTest(H), Q) {
          let ht = gt.get(x.texture);
          E.framebufferTexture2D(E.FRAMEBUFFER, E.COLOR_ATTACHMENT0, E.TEXTURE_CUBE_MAP_POSITIVE_X + L, ht.__webglTexture, O);
        } else if (ot) {
          let ht = L;
          for (let Tt = 0; Tt < x.textures.length; Tt++) {
            let Ct = gt.get(x.textures[Tt]);
            E.framebufferTextureLayer(E.FRAMEBUFFER, E.COLOR_ATTACHMENT0 + Tt, Ct.__webglTexture, O, ht);
          }
        } else if (null !== x && 0 !== O) {
          let ht = gt.get(x.texture);
          E.framebufferTexture2D(E.FRAMEBUFFER, E.COLOR_ATTACHMENT0, E.TEXTURE_2D, ht.__webglTexture, O);
        }
        M = -1;
      }, this.readRenderTargetPixels = function(x, L, O, B, D, Q, ot, ft = 0) {
        if (!x || !x.isWebGLRenderTarget) {
          console.error('THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.');
          return;
        }
        let ht = gt.get(x).__webglFramebuffer;
        if (x.isWebGLCubeRenderTarget && void 0 !== ot && (ht = ht[ot]), ht) {
          mt.bindFramebuffer(E.FRAMEBUFFER, ht);
          try {
            let Tt = x.textures[ft], Ct = Tt.format, bt = Tt.type;
            if (!wt.textureFormatReadable(Ct)) {
              console.error('THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.');
              return;
            }
            if (!wt.textureTypeReadable(bt)) {
              console.error('THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.');
              return;
            }
            L >= 0 && L <= x.width - B && O >= 0 && O <= x.height - D && (x.textures.length > 1 && E.readBuffer(E.COLOR_ATTACHMENT0 + ft), 
            E.readPixels(L, O, B, D, vt.convert(Ct), vt.convert(bt), Q));
          } finally {
            let Tt = null !== N ? gt.get(N).__webglFramebuffer : null;
            mt.bindFramebuffer(E.FRAMEBUFFER, Tt);
          }
        }
      }, this.readRenderTargetPixelsAsync = async function(x, L, O, B, D, Q, ot, ft = 0) {
        if (!x || !x.isWebGLRenderTarget) {
          throw new Error('THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.');
        }
        let ht = gt.get(x).__webglFramebuffer;
        if (x.isWebGLCubeRenderTarget && void 0 !== ot && (ht = ht[ot]), ht) {
          if (L >= 0 && L <= x.width - B && O >= 0 && O <= x.height - D) {
            mt.bindFramebuffer(E.FRAMEBUFFER, ht);
            let Tt = x.textures[ft], Ct = Tt.format, bt = Tt.type;
            if (!wt.textureFormatReadable(Ct)) {
              throw new Error('THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.');
            }
            if (!wt.textureTypeReadable(bt)) {
              throw new Error('THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.');
            }
            let Ot = E.createBuffer();
            E.bindBuffer(E.PIXEL_PACK_BUFFER, Ot), E.bufferData(E.PIXEL_PACK_BUFFER, Q.byteLength, E.STREAM_READ), 
            x.textures.length > 1 && E.readBuffer(E.COLOR_ATTACHMENT0 + ft), E.readPixels(L, O, B, D, vt.convert(Ct), vt.convert(bt), 0);
            let Yt = null !== N ? gt.get(N).__webglFramebuffer : null;
            mt.bindFramebuffer(E.FRAMEBUFFER, Yt);
            let re = E.fenceSync(E.SYNC_GPU_COMMANDS_COMPLETE, 0);
            return E.flush(), await Pl(E, re, 4), E.bindBuffer(E.PIXEL_PACK_BUFFER, Ot), E.getBufferSubData(E.PIXEL_PACK_BUFFER, 0, Q), 
            E.deleteBuffer(Ot), E.deleteSync(re), Q;
          }
          throw new Error('THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.');
        }
      }, this.copyFramebufferToTexture = function(x, L = null, O = 0) {
        let B = Math.pow(2, -O), D = Math.floor(x.image.width * B), Q = Math.floor(x.image.height * B), ot = null !== L ? L.x : 0, ft = null !== L ? L.y : 0;
        Ut.setTexture2D(x, 0), E.copyTexSubImage2D(E.TEXTURE_2D, O, 0, 0, ot, ft, D, Q), 
        mt.unbindTexture();
      };
      let pc = E.createFramebuffer(), mc = E.createFramebuffer();
      this.copyTextureToTexture = function(x, L, O = null, B = null, D = 0, Q = null) {
        null === Q && (0 !== D ? (ui('WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.'), 
        Q = D, D = 0) : Q = 0);
        let ot, ft, ht, Tt, Ct, bt, Ot, Yt, re, Kt = x.isCompressedTexture ? x.mipmaps[Q] : x.image;
        if (null !== O) {
          ot = O.max.x - O.min.x, ft = O.max.y - O.min.y, ht = O.isBox3 ? O.max.z - O.min.z : 1, 
          Tt = O.min.x, Ct = O.min.y, bt = O.isBox3 ? O.min.z : 0;
        } else {
          let Ue = Math.pow(2, -D);
          ot = Math.floor(Kt.width * Ue), ft = Math.floor(Kt.height * Ue), ht = x.isDataArrayTexture ? Kt.depth : x.isData3DTexture ? Math.floor(Kt.depth * Ue) : 1, 
          Tt = 0, Ct = 0, bt = 0;
        }
        null !== B ? (Ot = B.x, Yt = B.y, re = B.z) : (Ot = 0, Yt = 0, re = 0);
        let ne, Zt = vt.convert(L.format), Et = vt.convert(L.type);
        L.isData3DTexture ? (Ut.setTexture3D(L, 0), ne = E.TEXTURE_3D) : L.isDataArrayTexture || L.isCompressedArrayTexture ? (Ut.setTexture2DArray(L, 0), 
        ne = E.TEXTURE_2D_ARRAY) : (Ut.setTexture2D(L, 0), ne = E.TEXTURE_2D), E.pixelStorei(E.UNPACK_FLIP_Y_WEBGL, L.flipY), 
        E.pixelStorei(E.UNPACK_PREMULTIPLY_ALPHA_WEBGL, L.premultiplyAlpha), E.pixelStorei(E.UNPACK_ALIGNMENT, L.unpackAlignment);
        let Ht = E.getParameter(E.UNPACK_ROW_LENGTH), Ae = E.getParameter(E.UNPACK_IMAGE_HEIGHT), $n = E.getParameter(E.UNPACK_SKIP_PIXELS), we = E.getParameter(E.UNPACK_SKIP_ROWS), wi = E.getParameter(E.UNPACK_SKIP_IMAGES);
        E.pixelStorei(E.UNPACK_ROW_LENGTH, Kt.width), E.pixelStorei(E.UNPACK_IMAGE_HEIGHT, Kt.height), 
        E.pixelStorei(E.UNPACK_SKIP_PIXELS, Tt), E.pixelStorei(E.UNPACK_SKIP_ROWS, Ct), 
        E.pixelStorei(E.UNPACK_SKIP_IMAGES, bt);
        let ie = x.isDataArrayTexture || x.isData3DTexture, De = L.isDataArrayTexture || L.isData3DTexture;
        if (x.isDepthTexture) {
          let Ue = gt.get(x), ve = gt.get(L), Se = gt.get(Ue.__renderTarget), jr = gt.get(ve.__renderTarget);
          mt.bindFramebuffer(E.READ_FRAMEBUFFER, Se.__webglFramebuffer), mt.bindFramebuffer(E.DRAW_FRAMEBUFFER, jr.__webglFramebuffer);
          for (let Dn = 0; Dn < ht; Dn++) {
            ie && (E.framebufferTextureLayer(E.READ_FRAMEBUFFER, E.COLOR_ATTACHMENT0, gt.get(x).__webglTexture, D, bt + Dn), 
            E.framebufferTextureLayer(E.DRAW_FRAMEBUFFER, E.COLOR_ATTACHMENT0, gt.get(L).__webglTexture, Q, re + Dn)), 
            E.blitFramebuffer(Tt, Ct, ot, ft, Ot, Yt, ot, ft, E.DEPTH_BUFFER_BIT, E.NEAREST);
          }
          mt.bindFramebuffer(E.READ_FRAMEBUFFER, null), mt.bindFramebuffer(E.DRAW_FRAMEBUFFER, null);
        } else if (0 !== D || x.isRenderTargetTexture || gt.has(x)) {
          let Ue = gt.get(x), ve = gt.get(L);
          mt.bindFramebuffer(E.READ_FRAMEBUFFER, pc), mt.bindFramebuffer(E.DRAW_FRAMEBUFFER, mc);
          for (let Se = 0; Se < ht; Se++) {
            ie ? E.framebufferTextureLayer(E.READ_FRAMEBUFFER, E.COLOR_ATTACHMENT0, Ue.__webglTexture, D, bt + Se) : E.framebufferTexture2D(E.READ_FRAMEBUFFER, E.COLOR_ATTACHMENT0, E.TEXTURE_2D, Ue.__webglTexture, D), 
            De ? E.framebufferTextureLayer(E.DRAW_FRAMEBUFFER, E.COLOR_ATTACHMENT0, ve.__webglTexture, Q, re + Se) : E.framebufferTexture2D(E.DRAW_FRAMEBUFFER, E.COLOR_ATTACHMENT0, E.TEXTURE_2D, ve.__webglTexture, Q), 
            0 !== D ? E.blitFramebuffer(Tt, Ct, ot, ft, Ot, Yt, ot, ft, E.COLOR_BUFFER_BIT, E.NEAREST) : De ? E.copyTexSubImage3D(ne, Q, Ot, Yt, re + Se, Tt, Ct, ot, ft) : E.copyTexSubImage2D(ne, Q, Ot, Yt, Tt, Ct, ot, ft);
          }
          mt.bindFramebuffer(E.READ_FRAMEBUFFER, null), mt.bindFramebuffer(E.DRAW_FRAMEBUFFER, null);
        } else {
          De ? x.isDataTexture || x.isData3DTexture ? E.texSubImage3D(ne, Q, Ot, Yt, re, ot, ft, ht, Zt, Et, Kt.data) : L.isCompressedArrayTexture ? E.compressedTexSubImage3D(ne, Q, Ot, Yt, re, ot, ft, ht, Zt, Kt.data) : E.texSubImage3D(ne, Q, Ot, Yt, re, ot, ft, ht, Zt, Et, Kt) : x.isDataTexture ? E.texSubImage2D(E.TEXTURE_2D, Q, Ot, Yt, ot, ft, Zt, Et, Kt.data) : x.isCompressedTexture ? E.compressedTexSubImage2D(E.TEXTURE_2D, Q, Ot, Yt, Kt.width, Kt.height, Zt, Kt.data) : E.texSubImage2D(E.TEXTURE_2D, Q, Ot, Yt, ot, ft, Zt, Et, Kt);
        }
        E.pixelStorei(E.UNPACK_ROW_LENGTH, Ht), E.pixelStorei(E.UNPACK_IMAGE_HEIGHT, Ae), 
        E.pixelStorei(E.UNPACK_SKIP_PIXELS, $n), E.pixelStorei(E.UNPACK_SKIP_ROWS, we), 
        E.pixelStorei(E.UNPACK_SKIP_IMAGES, wi), 0 === Q && L.generateMipmaps && E.generateMipmap(ne), 
        mt.unbindTexture();
      }, this.initRenderTarget = function(x) {
        void 0 === gt.get(x).__webglFramebuffer && Ut.setupRenderTarget(x);
      }, this.initTexture = function(x) {
        x.isCubeTexture ? Ut.setTextureCube(x, 0) : x.isData3DTexture ? Ut.setTexture3D(x, 0) : x.isDataArrayTexture || x.isCompressedArrayTexture ? Ut.setTexture2DArray(x, 0) : Ut.setTexture2D(x, 0), 
        mt.unbindTexture();
      }, this.resetState = function() {
        w = 0, P = 0, N = null, mt.reset(), at.reset();
      }, typeof __THREE_DEVTOOLS__ < 'u' && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('observe', {
        detail: this
      }));
    }
    get coordinateSystem() {
      return Ve;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(t) {
      this._outputColorSpace = t;
      let e = this.getContext();
      e.drawingBufferColorSpace = Vt._getDrawingBufferColorSpace(t), e.unpackColorSpace = Vt._getUnpackColorSpace();
    }
  };
  var Pn, $r, Kr, Ai, _o, ls, cc;
  function Ep() {
    let i = document.createElement('canvas'), t = i.getContext('webgl2', {
      alpha: !0,
      antialias: !0
    });
    if (!t) {
      throw Error('No WebGL2');
    }
    Pn = new Zr({
      canvas: i,
      context: t,
      alpha: !0,
      antialias: !0
    }), Pn.setSize(390, 340, !1), Pn.outputColorSpace = ge, $r = new Wi, Kr = new _e(34, 390 / 340, .1, 30), 
    Kr.position.set(0, 2.05, 5.7), Kr.lookAt(0, .15, 0), Ai = new an, $r.add(Ai);
    let e = new _i(16775656, 2.25);
    e.position.set(2, 5, 5);
    let n = new _i(16768420, 2);
    n.position.set(-4, 3, -1), $r.add(e, n, new ji(16777215, 1.65));
    let s = h => new gi({
      color: h,
      roughness: .52,
      metalness: .12
    }), r = s(15711332), a = s(9842205), o = s(1597781);
    function c(h, d, f) {
      let p = new Te(h, d);
      return p.position.y = f, Ai.add(p), p;
    }
    function l(h, d, f, p) {
      return c(new An(h, d, h), f, p);
    }
    _o = Array.from({
      length: 4
    }, () => {
      let h = document.createElement('canvas');
      h.width = h.height = 256;
      let d = new Xi(h);
      return d.colorSpace = ge, d;
    }), ls = _o.map(h => new gi({
      map: h,
      roughness: .67
    })), l(1.68, 1.68, [ ls[1], ls[3], o, a, ls[0], ls[2] ], -.19), l(1.75, .08, r, -1.05), 
    l(1.76, .12, a, -1.15), l(1.74, .07, r, .67), l(1.6, .08, o, .745), l(.74, .12, r, .845), 
    c(new Ji(.3, .11, 10, 32), o, 1.16);
  }
  window.drawSeal = (i, t, e, n) => {
    if (Pn || Ep(), Pn.getContext().isContextLost()) {
      throw Error('WebGL lost');
    }
    i.firstChild !== Pn.domElement && i.replaceChildren(Pn.domElement), cc !== t && (cc = t, 
    _o.forEach((s, r) => {
      let a = s.image.getContext('2d');
      a.fillStyle = '#136054', a.fillRect(0, 0, 256, 256), a.strokeStyle = '#ffdc8f', 
      a.lineWidth = 5, a.strokeRect(12, 12, 232, 232), a.lineWidth = 2, a.strokeRect(21, 21, 214, 214), 
      a.fillStyle = '#fff4cf', a.textAlign = 'center', a.textBaseline = 'middle', a.font = '600 175px Song,Reading,serif', 
      a.fillText(t[r], 128, 139), s.needsUpdate = !0;
    })), Ai.rotation.y = -e * Math.PI / 2 + .15, Ai.position.y = .38 * -n, Ai.scale.setScalar(1 - .15 * n), 
    Pn.render($r, Kr);
  };
})();
