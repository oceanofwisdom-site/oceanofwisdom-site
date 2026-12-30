/* oceanofwisdom.site Music Lab MP4 writer: puts H.264 video and AAC sound, already encoded by the browser (WebCodecs), into one
   standard .mp4 file that YouTube, Instagram, Facebook and WhatsApp accept. Written for this site; no outside code. */
(function (G) {
  "use strict";
  function u32(v) { return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; }
  function u16(v) { return [(v >> 8) & 255, v & 255]; }
  function str(s) { return s.split("").map(function (c) { return c.charCodeAt(0); }); }
  function cat(parts) { var out = []; parts.forEach(function (p) { for (var i = 0; i < p.length; i++) out.push(p[i]); }); return out; }
  function box(type, parts) { var body = cat(parts); return u32(body.length + 8).concat(str(type), body); }
  function full(type, ver, flags, parts) { return box(type, [[ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255]].concat(parts)); }
  function desc(tag, body) { return [tag, 0x80, 0x80, 0x80, body.length].concat(body); }
  var MATRIX = cat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);
  function stts(durs) {                               // run-length list of sample durations
    var runs = [], i = 0;
    while (i < durs.length) { var j = i; while (j < durs.length && durs[j] === durs[i]) j++; runs.push([j - i, durs[i]]); i = j; }
    return full("stts", 0, 0, [u32(runs.length)].concat(runs.map(function (r) { return cat([u32(r[0]), u32(r[1])]); })));
  }
  function stsz(sizes) { return full("stsz", 0, 0, [u32(0), u32(sizes.length)].concat(sizes.map(u32))); }
  /* video: {width, height, avcC (Uint8Array), samples: [{data: Uint8Array, ts: microseconds, key: bool}]}
     audio: {sampleRate, channels, asc (Uint8Array), frames: [Uint8Array]} (each AAC frame is 1024 samples) */
  function mux(video, audio) {
    var VTS = 90000, vs = video.samples, vdurs = [], vsizes = [], keys = [], vbytes = 0;
    for (var i = 0; i < vs.length; i++) {
      var next = i + 1 < vs.length ? vs[i + 1].ts : vs[i].ts + 33333;
      vdurs.push(Math.max(1, Math.round((next - vs[i].ts) * VTS / 1e6))); vsizes.push(vs[i].data.length); vbytes += vs[i].data.length;
      if (vs[i].key) keys.push(i + 1);
    }
    var vdur = vdurs.reduce(function (a, b) { return a + b; }, 0);
    var af = audio ? audio.frames : [], abytes = 0; af.forEach(function (f) { abytes += f.length; });
    var adur = af.length * 1024, sr = audio ? audio.sampleRate : 44100;
    var movieMs = Math.max(Math.round(vdur / VTS * 1000), audio ? Math.round(adur / sr * 1000) : 0);
    function videoTrak(off) {
      var name = new Array(32).fill(0); var nm = str("oceanofwisdom.site Music Lab"); name[0] = nm.length; nm.forEach(function (c, k) { name[k + 1] = c; });
      var avc1 = box("avc1", [[0, 0, 0, 0, 0, 0], u16(1), u16(0), u16(0), u32(0), u32(0), u32(0), u16(video.width), u16(video.height),
        u32(0x00480000), u32(0x00480000), u32(0), u16(1), name, u16(0x18), u16(0xffff), box("avcC", [Array.prototype.slice.call(video.avcC)])]);
      var stbl = box("stbl", [full("stsd", 0, 0, [u32(1), avc1]), stts(vdurs), full("stss", 0, 0, [u32(keys.length)].concat(keys.map(u32))),
        full("stsc", 0, 0, [u32(1), u32(1), u32(vs.length), u32(1)]), stsz(vsizes), full("stco", 0, 0, [u32(1), u32(off)])]);
      var minf = box("minf", [full("vmhd", 0, 1, [u16(0), u16(0), u16(0), u16(0)]), box("dinf", [full("dref", 0, 0, [u32(1), full("url ", 0, 1, [])])]), stbl]);
      var mdia = box("mdia", [full("mdhd", 0, 0, [u32(0), u32(0), u32(VTS), u32(vdur), u16(0x55c4), u16(0)]),
        full("hdlr", 0, 0, [u32(0), str("vide"), u32(0), u32(0), u32(0), str("VideoHandler"), [0]]), minf]);
      return box("trak", [full("tkhd", 0, 3, [u32(0), u32(0), u32(1), u32(0), u32(Math.round(vdur / VTS * 1000)), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), MATRIX,
        u32(video.width * 65536), u32(video.height * 65536)]), mdia]);
    }
    function audioTrak(off) {
      var esds = full("esds", 0, 0, [desc(3, cat([u16(2), [0], desc(4, cat([[0x40, 0x15, 0, 0, 0], u32(128000), u32(128000), desc(5, Array.prototype.slice.call(audio.asc))])), desc(6, [2])]))]);
      var mp4a = box("mp4a", [[0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(audio.channels), u16(16), u16(0), u16(0), u32(sr * 65536 >>> 0), esds]);
      var stbl = box("stbl", [full("stsd", 0, 0, [u32(1), mp4a]), full("stts", 0, 0, [u32(1), u32(af.length), u32(1024)]),
        full("stsc", 0, 0, [u32(1), u32(1), u32(af.length), u32(1)]), stsz(af.map(function (f) { return f.length; })), full("stco", 0, 0, [u32(1), u32(off)])]);
      var minf = box("minf", [full("smhd", 0, 0, [u16(0), u16(0)]), box("dinf", [full("dref", 0, 0, [u32(1), full("url ", 0, 1, [])])]), stbl]);
      var mdia = box("mdia", [full("mdhd", 0, 0, [u32(0), u32(0), u32(sr), u32(adur), u16(0x55c4), u16(0)]),
        full("hdlr", 0, 0, [u32(0), str("soun"), u32(0), u32(0), u32(0), str("SoundHandler"), [0]]), minf]);
      return box("trak", [full("tkhd", 0, 3, [u32(0), u32(0), u32(2), u32(0), u32(Math.round(adur / sr * 1000)), u32(0), u32(0), u16(0), u16(0), u16(0x100), u16(0), MATRIX, u32(0), u32(0)]), mdia]);
    }
    function moov(voff, aoff) {
      var parts = [full("mvhd", 0, 0, [u32(0), u32(0), u32(1000), u32(movieMs), u32(0x10000), u16(0x100), u16(0), u32(0), u32(0), MATRIX, u32(0), u32(0), u32(0), u32(0), u32(0), u32(0), u32(audio ? 3 : 2)]), videoTrak(voff)];
      if (audio) parts.push(audioTrak(aoff));
      return box("moov", parts);
    }
    var ftyp = box("ftyp", [str("isom"), u32(512), str("isom"), str("iso2"), str("avc1"), str("mp41")]);
    var size0 = moov(0, 0).length, head = ftyp.length + size0 + 8, mv = moov(head, head + vbytes);
    var out = new Uint8Array(head + vbytes + abytes), p = 0;
    out.set(ftyp, p); p += ftyp.length; out.set(mv, p); p += mv.length;
    out.set(u32(vbytes + abytes + 8), p); p += 4; out.set(str("mdat"), p); p += 4;
    vs.forEach(function (s) { out.set(s.data, p); p += s.data.length; });
    af.forEach(function (f) { out.set(f, p); p += f.length; });
    return out;
  }
  G.OceanMP4 = { mux: mux };
})(typeof window !== "undefined" ? window : this);
