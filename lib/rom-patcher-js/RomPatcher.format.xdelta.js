/*
 * RomPatcher.format.xdelta.js — VCDIFF (RFC 3284) / xdelta3 patch decoder
 * for the Unbound JA web patcher.
 *
 * Supports patches produced by xdelta3 3.x with the default code table,
 * including LZMA secondary compression (secondary compressor id 2) as
 * written by `xdelta3 -e -9` (the default when liblzma is available).
 *
 * xdelta3 secondary-compression framing (verified against xdelta3 3.1.0
 * output): the three VCDIFF sections (data / instructions / addresses)
 * each own one continuous XZ stream that persists across all windows.
 * Every section chunk inside a window is stored as
 *     varint(uncompressed length) || next slice of that section's XZ stream
 * and the decoder feeds the slice to the running XZ decoder and reads
 * exactly <uncompressed length> bytes back out. The XZ streams are not
 * terminated with a stream footer (the framing carries the lengths),
 * so decoders are driven purely by the requested byte counts.
 *
 * Implementation note: the xz-decompress WASM build (xz-embedded) only
 * tolerates ONE live decoder stream at a time, so this decoder works in
 * three passes: (1) parse all window headers and slice out the raw
 * sections, (2) decompress the sections one section-type at a time,
 * creating and disposing one XZ decoder per type, (3) execute the
 * VCDIFF instructions window by window, verifying Adler-32 checksums.
 *
 * XZ decompression itself is delegated to the xz-decompress package
 * (xz-embedded compiled to WebAssembly; MIT / public domain).
 *
 * License note: this file is original code written for this project.
 * The RFC 3284 default code table below is a factual format constant
 * (identical values appear in RFC 3284 and in xdelta3, Apache-2.0).
 */
(function (root) {
  'use strict';

  /* [type1, size1, type2, size2]; type: 0=NOOP, 1=ADD, 2=RUN, 3..11=COPY (mode = type-3) */
  var CODE_TABLE = [
    [2,0,0,0],[1,0,0,0],[1,1,0,0],[1,2,0,0],[1,3,0,0],[1,4,0,0],[1,5,0,0],[1,6,0,0],
    [1,7,0,0],[1,8,0,0],[1,9,0,0],[1,10,0,0],[1,11,0,0],[1,12,0,0],[1,13,0,0],[1,14,0,0],
    [1,15,0,0],[1,16,0,0],[1,17,0,0],[3,0,0,0],[3,4,0,0],[3,5,0,0],[3,6,0,0],[3,7,0,0],
    [3,8,0,0],[3,9,0,0],[3,10,0,0],[3,11,0,0],[3,12,0,0],[3,13,0,0],[3,14,0,0],[3,15,0,0],
    [3,16,0,0],[3,17,0,0],[3,18,0,0],[4,0,0,0],[4,4,0,0],[4,5,0,0],[4,6,0,0],[4,7,0,0],
    [4,8,0,0],[4,9,0,0],[4,10,0,0],[4,11,0,0],[4,12,0,0],[4,13,0,0],[4,14,0,0],[4,15,0,0],
    [4,16,0,0],[4,17,0,0],[4,18,0,0],[5,0,0,0],[5,4,0,0],[5,5,0,0],[5,6,0,0],[5,7,0,0],
    [5,8,0,0],[5,9,0,0],[5,10,0,0],[5,11,0,0],[5,12,0,0],[5,13,0,0],[5,14,0,0],[5,15,0,0],
    [5,16,0,0],[5,17,0,0],[5,18,0,0],[6,0,0,0],[6,4,0,0],[6,5,0,0],[6,6,0,0],[6,7,0,0],
    [6,8,0,0],[6,9,0,0],[6,10,0,0],[6,11,0,0],[6,12,0,0],[6,13,0,0],[6,14,0,0],[6,15,0,0],
    [6,16,0,0],[6,17,0,0],[6,18,0,0],[7,0,0,0],[7,4,0,0],[7,5,0,0],[7,6,0,0],[7,7,0,0],
    [7,8,0,0],[7,9,0,0],[7,10,0,0],[7,11,0,0],[7,12,0,0],[7,13,0,0],[7,14,0,0],[7,15,0,0],
    [7,16,0,0],[7,17,0,0],[7,18,0,0],[8,0,0,0],[8,4,0,0],[8,5,0,0],[8,6,0,0],[8,7,0,0],
    [8,8,0,0],[8,9,0,0],[8,10,0,0],[8,11,0,0],[8,12,0,0],[8,13,0,0],[8,14,0,0],[8,15,0,0],
    [8,16,0,0],[8,17,0,0],[8,18,0,0],[9,0,0,0],[9,4,0,0],[9,5,0,0],[9,6,0,0],[9,7,0,0],
    [9,8,0,0],[9,9,0,0],[9,10,0,0],[9,11,0,0],[9,12,0,0],[9,13,0,0],[9,14,0,0],[9,15,0,0],
    [9,16,0,0],[9,17,0,0],[9,18,0,0],[10,0,0,0],[10,4,0,0],[10,5,0,0],[10,6,0,0],[10,7,0,0],
    [10,8,0,0],[10,9,0,0],[10,10,0,0],[10,11,0,0],[10,12,0,0],[10,13,0,0],[10,14,0,0],[10,15,0,0],
    [10,16,0,0],[10,17,0,0],[10,18,0,0],[11,0,0,0],[11,4,0,0],[11,5,0,0],[11,6,0,0],[11,7,0,0],
    [11,8,0,0],[11,9,0,0],[11,10,0,0],[11,11,0,0],[11,12,0,0],[11,13,0,0],[11,14,0,0],[11,15,0,0],
    [11,16,0,0],[11,17,0,0],[11,18,0,0],[1,1,3,4],[1,1,3,5],[1,1,3,6],[1,2,3,4],[1,2,3,5],
    [1,2,3,6],[1,3,3,4],[1,3,3,5],[1,3,3,6],[1,4,3,4],[1,4,3,5],[1,4,3,6],[1,1,4,4],
    [1,1,4,5],[1,1,4,6],[1,2,4,4],[1,2,4,5],[1,2,4,6],[1,3,4,4],[1,3,4,5],[1,3,4,6],
    [1,4,4,4],[1,4,4,5],[1,4,4,6],[1,1,5,4],[1,1,5,5],[1,1,5,6],[1,2,5,4],[1,2,5,5],
    [1,2,5,6],[1,3,5,4],[1,3,5,5],[1,3,5,6],[1,4,5,4],[1,4,5,5],[1,4,5,6],[1,1,6,4],
    [1,1,6,5],[1,1,6,6],[1,2,6,4],[1,2,6,5],[1,2,6,6],[1,3,6,4],[1,3,6,5],[1,3,6,6],
    [1,4,6,4],[1,4,6,5],[1,4,6,6],[1,1,7,4],[1,1,7,5],[1,1,7,6],[1,2,7,4],[1,2,7,5],
    [1,2,7,6],[1,3,7,4],[1,3,7,5],[1,3,7,6],[1,4,7,4],[1,4,7,5],[1,4,7,6],[1,1,8,4],
    [1,1,8,5],[1,1,8,6],[1,2,8,4],[1,2,8,5],[1,2,8,6],[1,3,8,4],[1,3,8,5],[1,3,8,6],
    [1,4,8,4],[1,4,8,5],[1,4,8,6],[1,1,9,4],[1,2,9,4],[1,3,9,4],[1,4,9,4],[1,1,10,4],
    [1,2,10,4],[1,3,10,4],[1,4,10,4],[1,1,11,4],[1,2,11,4],[1,3,11,4],[1,4,11,4],[3,4,1,1],
    [4,4,1,1],[5,4,1,1],[6,4,1,1],[7,4,1,1],[8,4,1,1],[9,4,1,1],[10,4,1,1],[11,4,1,1]
  ];

  function Reader(buf) {
    this.buf = buf;
    this.pos = 0;
  }
  Reader.prototype.byte = function () {
    if (this.pos >= this.buf.length) throw new Error('xdelta: unexpected end of patch data');
    return this.buf[this.pos++];
  };
  Reader.prototype.varint = function () {
    var v = 0;
    for (;;) {
      var b = this.byte();
      v = v * 128 + (b & 0x7f);
      if (!(b & 0x80)) return v;
    }
  };
  Reader.prototype.bytes = function (n) {
    if (this.pos + n > this.buf.length) throw new Error('xdelta: section overruns patch data');
    var out = this.buf.subarray(this.pos, this.pos + n);
    this.pos += n;
    return out;
  };

  function adler32(data) {
    var a = 1, b = 0, i, chunk;
    for (var off = 0; off < data.length; off += 5552) {
      chunk = Math.min(5552, data.length - off);
      for (i = 0; i < chunk; i++) {
        a += data[off + i];
        b += a;
      }
      a %= 65521;
      b %= 65521;
    }
    return ((b << 16) | a) >>> 0;
  }

  /*
   * One section-type XZ decoder backed by xz-decompress.
   * Only one instance may be alive at a time (see header note):
   * always await dispose() before creating the next one.
   */
  function createXzSectionDecoder(XzReadableStreamClass) {
    var controller = null;
    var input = new ReadableStream({
      start: function (c) { controller = c; }
    });
    var decompressed = new XzReadableStreamClass(input);
    var reader = decompressed.getReader();
    var buffered = new Uint8Array(0);
    return {
      push: function (chunk) {
        controller.enqueue(chunk);
        return Promise.resolve();
      },
      read: function (n) {
        function step() {
          if (buffered.length >= n) {
            var out = buffered.subarray(0, n);
            buffered = buffered.slice(n);
            return Promise.resolve(out);
          }
          return reader.read().then(function (res) {
            if (res.done) throw new Error('xdelta: XZ stream ended before a section was complete');
            var merged = new Uint8Array(buffered.length + res.value.length);
            merged.set(buffered);
            merged.set(res.value, buffered.length);
            buffered = merged;
            return step();
          });
        }
        return step();
      },
      dispose: function () {
        var p = Promise.resolve();
        try { p = reader.cancel() || Promise.resolve(); } catch (e) { /* ignore */ }
        return p.then(function () {
          try { controller.close(); } catch (e) { /* ignore */ }
        });
      }
    };
  }

  function decompressSection(decoder, rawSection) {
    var r = new Reader(rawSection);
    var uncompressedLen = r.varint();
    var slice = rawSection.subarray(r.pos);
    return decoder.push(slice).then(function () {
      return decoder.read(uncompressedLen);
    });
  }

  /*
   * applyPatch(sourceBytes, patchBytes, options) -> Promise<Uint8Array>
   * options.xzReadableStream: XzReadableStream class from xz-decompress
   *   (required only when the patch uses secondary compression).
   * options.onProgress: optional callback(fraction 0..1) by target bytes.
   */
  function applyPatch(sourceBytes, patchBytes, options) {
    options = options || {};
    return run(sourceBytes, patchBytes, options);
  }

  async function run(sourceBytes, patchBytes, options) {
    /* ---- pass 1: parse header + all windows, slice raw sections ---- */
    var r = new Reader(patchBytes);
    if (r.byte() !== 0xd6 || r.byte() !== 0xc3 || r.byte() !== 0xc4 || r.byte() !== 0x00) {
      throw new Error('xdelta: not a VCDIFF patch (bad magic)');
    }
    var hdrInd = r.byte();
    var secondaryId = 0;
    if (hdrInd & 0x01) secondaryId = r.byte();
    if (hdrInd & 0x02) throw new Error('xdelta: custom code table patches are not supported');
    if (hdrInd & 0x04) {
      var appLen = r.varint();
      r.bytes(appLen);
    }
    if (secondaryId !== 0 && secondaryId !== 2) {
      throw new Error('xdelta: unsupported secondary compression (id ' + secondaryId + ')');
    }
    var useSecondary = secondaryId === 2;

    var windows = [];
    var totalTarget = 0;
    while (r.pos < patchBytes.length) {
      var winInd = r.byte();
      var srcLen = 0, srcOff = 0;
      if (winInd & 0x03) {
        srcLen = r.varint();
        srcOff = r.varint();
      }
      var deltaLen = r.varint();
      var winEnd = r.pos + deltaLen;
      var tgtLen = r.varint();
      var deltaInd = r.byte();
      var dataLen = r.varint();
      var instLen = r.varint();
      var addrLen = r.varint();
      var expectedAdler = null;
      if (winInd & 0x04) {
        expectedAdler = ((r.byte() << 24) | (r.byte() << 16) | (r.byte() << 8) | r.byte()) >>> 0;
      }
      var raw = {
        data: r.bytes(dataLen),
        inst: r.bytes(instLen),
        addr: r.bytes(addrLen)
      };
      if (r.pos !== winEnd) throw new Error('xdelta: window length mismatch');
      windows.push({
        winInd: winInd, srcLen: srcLen, srcOff: srcOff, tgtLen: tgtLen,
        deltaInd: deltaInd, adler: expectedAdler,
        data: raw.data, inst: raw.inst, addr: raw.addr
      });
      totalTarget += tgtLen;
    }

    /* ---- pass 2: secondary-decompress sections, one type at a time ---- */
    if (useSecondary) {
      var XzClass = options.xzReadableStream || root.XzReadableStream;
      if (!XzClass) throw new Error('xdelta: XZ decoder (xz-decompress) is not loaded');
      var typeNames = ['data', 'inst', 'addr'];
      var typeBits = { data: 0x01, inst: 0x02, addr: 0x04 };
      for (var t = 0; t < typeNames.length; t++) {
        var typeName = typeNames[t];
        var bit = typeBits[typeName];
        var needs = windows.some(function (w) { return (w.deltaInd & bit) !== 0; });
        if (!needs) continue;
        var dec = createXzSectionDecoder(XzClass);
        try {
          for (var wi = 0; wi < windows.length; wi++) {
            var w = windows[wi];
            if (w.deltaInd & bit) {
              w[typeName] = await decompressSection(dec, w[typeName]);
            }
          }
        } finally {
          await dec.dispose();
        }
      }
    }

    /* ---- pass 3: execute instructions ---- */
    var outChunks = [];
    var outTotal = 0;
    var targetHistory = new Uint8Array(0);

    for (var widx = 0; widx < windows.length; widx++) {
      var win = windows[widx];
      var srcWindow;
      if (win.winInd & 0x01) {
        srcWindow = sourceBytes.subarray(win.srcOff, win.srcOff + win.srcLen);
        if (srcWindow.length !== win.srcLen) throw new Error('xdelta: source window out of range (wrong source file?)');
      } else if (win.winInd & 0x02) {
        srcWindow = targetHistory.subarray(win.srcOff, win.srcOff + win.srcLen);
        if (srcWindow.length !== win.srcLen) throw new Error('xdelta: target window out of range');
      } else {
        srcWindow = new Uint8Array(0);
      }

      var out = new Uint8Array(win.tgtLen);
      var outPos = 0;
      var dataR = new Reader(win.data);
      var instR = new Reader(win.inst);
      var addrR = new Reader(win.addr);
      var instSec = win.inst;
      var near = [0, 0, 0, 0];
      /* xdelta3 organises the SAME cache as 3 banks of 256 entries:
         an address is stored at same[addr % 768], while a SAME-mode
         lookup reads bank (mode - 6), slot = the address byte. */
      var same = new Uint32Array(3 * 256);
      var nextSlot = 0;

      function copyByteAt(addr) {
        if (addr < srcWindow.length) return srcWindow[addr];
        var rel = addr - srcWindow.length;
        if (rel < 0 || rel >= outPos) throw new Error('xdelta: COPY address out of range');
        return out[rel];
      }

      while (instR.pos < instSec.length) {
        var opcode = instSec[instR.pos++];
        var entry = CODE_TABLE[opcode];
        for (var half = 0; half < 2; half++) {
          var type = half === 0 ? entry[0] : entry[2];
          var size = half === 0 ? entry[1] : entry[3];
          if (type === 0) continue;
          if (type === 1) { /* ADD */
            if (size === 0) size = instR.varint();
            out.set(dataR.bytes(size), outPos);
            outPos += size;
          } else if (type === 2) { /* RUN */
            if (size === 0) size = instR.varint();
            var runByte = dataR.byte();
            out.fill(runByte, outPos, outPos + size);
            outPos += size;
          } else { /* COPY */
            var mode = type - 3;
            if (size === 0) size = instR.varint();
            var addr, v;
            if (mode === 0) {
              addr = addrR.varint();
            } else if (mode === 1) {
              v = addrR.varint();
              addr = (srcWindow.length + outPos) - v;
            } else if (mode >= 2 && mode <= 5) {
              v = addrR.varint();
              addr = near[mode - 2] + v;
            } else { /* SAME modes 6..8 */
              addr = same[(mode - 6) * 256 + addrR.byte()];
            }
            near[nextSlot % 4] = addr;
            same[addr % (3 * 256)] = addr;
            nextSlot++;
            for (var i = 0; i < size; i++) {
              out[outPos++] = copyByteAt(addr + i);
            }
          }
          if (outPos > win.tgtLen) throw new Error('xdelta: window overflow');
        }
      }
      if (outPos !== win.tgtLen) throw new Error('xdelta: window size mismatch (' + outPos + ' != ' + win.tgtLen + ')');
      if (win.adler !== null && adler32(out) !== win.adler) {
        throw new Error('xdelta: window checksum mismatch (wrong source file?)');
      }

      outChunks.push(out);
      outTotal += out.length;
      var newHistory = new Uint8Array(targetHistory.length + out.length);
      newHistory.set(targetHistory);
      newHistory.set(out, targetHistory.length);
      targetHistory = newHistory;
      if (options.onProgress && totalTarget > 0) options.onProgress(outTotal / totalTarget);
    }

    var result = new Uint8Array(outTotal);
    var pos = 0;
    for (var k = 0; k < outChunks.length; k++) {
      result.set(outChunks[k], pos);
      pos += outChunks[k].length;
    }
    return result;
  }

  var api = {
    applyPatch: applyPatch,
    createXzSectionDecoder: createXzSectionDecoder,
    _adler32: adler32,
    _CODE_TABLE: CODE_TABLE
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.XDelta = api;
})(typeof window !== 'undefined' ? window : globalThis);
