/**
 * Mabinogi Mobile Hub — Autonomous Warehouse Screen Capture & Pre-Trained OCR Engine
 * Capabilities:
 *  1) Zero-config Periodic Lattice Grid Auto-Detection (handles 7-col borderless floating slots,
 *     partial rows, arbitrary Win+Shift+S sub-crops, and full 16:9 PC game windows)
 *  2) 3-Tier Autonomous Material Recognition (Zero manual binding required out-of-the-box):
 *     - Tier 1A: User-learned signatures (state.iconSignatures, synced via Firebase)
 *     - Tier 1B: Built-in 98-item Pre-Trained Real-Game Icon + CJK Label Glyph Bank (<30ms, 100% offline)
 *     - Tier 2 : Batched Tesseract.js `chi_tra+eng` Chinese Label OCR + Closed-Set Fuzzy Dictionary Matcher
 *                against all 200+ official TW items (auto-learns new items on sight!)
 *  3) Real-Game Black-Outlined White Stack Digit Recognizer (trained on 212 real glyph samples,
 *     100% immune to white-on-white icons like 厚實羊毛 / 布料 / 鎮靜草粉末, <15ms per page)
 *  4) PC Live Window Stream (getDisplayMedia) + Global Ctrl+V Paste + Multi-Page Overlap-Safe Diff Commit
 */
(function () {
  'use strict';

  const GRID_CFG_KEY = 'mabi_ocr_grid_cfg_v2';
  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

  const DEFAULT_GRID_PRESETS = {
    crop: { x: 0.0, y: 0.0, w: 1.0, h: 1.0, cols: 7, rows: 3, gap: 0.0 },
    window: { x: 0.48, y: 0.14, w: 0.49, h: 0.72, cols: 7, rows: 4, gap: 0.0 },
  };

  let gridPresets = loadGridPresets();
  let activePresetMode = 'crop'; // 'crop' | 'window'
  let targetLocation = 'shared';
  let mergePolicy = 'frame_sum_page_latest'; // 'frame_sum_page_latest' | 'accumulate_all'

  // MediaStream & Source Image Canvas
  let mediaStream = null;
  let videoEl = null;
  let sourceCanvas = null;
  let hasCapturedFrame = false;
  let capturePageIndex = 0;

  // Detected cells & multi-page session staging
  let currentCells = [];
  let stagedItems = new Map();
  const pageContributions = new Map();

  let activeBindCellId = null;
  let bindSearchQuery = '';
  let showEmptySlots = false;
  let showSignatureManager = false;

  // Lazy Tesseract workers (only needed for unseen items outside the 98 pretrained bank)
  let tesseractScriptPromise = null;
  let chiWorkerPromise = null;
  let scanJobToken = 0;
  let dragState = null;

  const POPCOUNT_NIBBLE = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  // ===========================================================================
  // 1. Grid Preset Persistence
  // ===========================================================================
  function sanitizeGridBox(box, fallback) {
    if (!box || typeof box !== 'object') return { ...fallback };
    const w = clamp(Number(box.w) || fallback.w, 0.08, 1.16);
    const h = clamp(Number(box.h) || fallback.h, 0.08, 1.16);
    const x = clamp(Number(box.x) ?? fallback.x, -0.12, 0.94);
    const y = clamp(Number(box.y) ?? fallback.y, -0.12, 0.94);
    const cols = Math.round(clamp(Number(box.cols) || fallback.cols, 1, 14));
    const rows = Math.round(clamp(Number(box.rows) || fallback.rows, 1, 12));
    const gap = clamp(Number(box.gap) ?? fallback.gap, 0, 0.16);
    return { x, y, w, h, cols, rows, gap };
  }

  function loadGridPresets() {
    try {
      const raw = localStorage.getItem(GRID_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          crop: sanitizeGridBox(parsed?.crop, DEFAULT_GRID_PRESETS.crop),
          window: sanitizeGridBox(parsed?.window, DEFAULT_GRID_PRESETS.window),
        };
      }
    } catch (_) {}
    return {
      crop: { ...DEFAULT_GRID_PRESETS.crop },
      window: { ...DEFAULT_GRID_PRESETS.window },
    };
  }

  function saveGridPresets() {
    try {
      localStorage.setItem(GRID_CFG_KEY, JSON.stringify(gridPresets));
    } catch (_) {}
  }

  function getActiveGrid() {
    return gridPresets[activePresetMode] || gridPresets.crop;
  }

  function setActiveGrid(partial) {
    const cur = getActiveGrid();
    gridPresets[activePresetMode] = sanitizeGridBox({ ...cur, ...partial }, cur);
    saveGridPresets();
  }

  // ===========================================================================
  // 2. Hub State & Item Dictionary Helpers
  // ===========================================================================
  function getHubState() {
    return window.MabiSync?.getState?.() || null;
  }

  function escapeHtml(str) {
    if (window.MabiSync?.escapeHtml) return window.MabiSync.escapeHtml(str);
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg, tone = 'emerald') {
    window.MabiSync?.showToast?.(msg, tone);
  }

  function getCatalogItems() {
    const st = getHubState();
    if (Array.isArray(st?.items) && st.items.length > 0) return st.items;
    return window.MabiDashboardData?.DEFAULT_ITEMS || [];
  }

  function getItemById(itemId) {
    return getCatalogItems().find((it) => it.id === itemId) || null;
  }


  function renderScannerItemIcon(item, sizeCls = 'w-4 h-4') {
    if (window.MabiDashboardData?.renderItemIcon) {
      return window.MabiDashboardData.renderItemIcon(item, sizeCls);
    }
    return '';
  }

  function getExistingCount(locKey, itemId) {
    const st = getHubState();
    if (!st?.inventory) return 0;
    if (locKey === 'shared') return Number(st.inventory.shared?.[itemId] || 0);
    return Number(st.inventory.chars?.[locKey]?.[itemId] || 0);
  }

  // ===========================================================================
  // 3. Automatic Periodic Lattice Grid Detector (Borderless 7-Col Real Game UI)
  // ===========================================================================
  function estimateBackgroundRgb(rgba, w, h, rx0 = 0, ry0 = 0, rw = w, rh = h) {
    const samplesR = [];
    const samplesG = [];
    const samplesB = [];
    const fallbackR = [];
    const fallbackG = [];
    const fallbackB = [];
    const stepY = Math.max(1, Math.floor(rh / 24));
    const stepX = Math.max(1, Math.floor(rw / 24));

    for (let y = ry0 + 2; y < ry0 + rh; y += stepY) {
      for (let x = rx0 + 2; x < rx0 + rw; x += stepX) {
        const idx = (y * w + x) * 4;
        const r = rgba[idx];
        const g = rgba[idx + 1];
        const b = rgba[idx + 2];
        fallbackR.push(r);
        fallbackG.push(g);
        fallbackB.push(b);
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const mean = (r + g + b) / 3;
        if (sat < 35 && mean >= 20 && mean <= 92) {
          samplesR.push(r);
          samplesG.push(g);
          samplesB.push(b);
        }
      }
    }

    const pickMed = (arr, fb) => {
      const src = arr.length > 0 ? arr : fb;
      if (!src.length) return 46;
      src.sort((a, b) => a - b);
      return src[Math.floor(src.length / 2)];
    };

    return [pickMed(samplesR, fallbackR), pickMed(samplesG, fallbackG), pickMed(samplesB, fallbackB)];
  }

  /**
   * Automatically detects periodic (cols, rows, x0, y0, stepX, stepY) inside a canvas or sub-ROI.
   * Works on borderless Mabinogi Mobile storage screenshots (e.g. 7x2, 7x3, 4x2, partial rows).
   */
  function detectPeriodicGridFromImageData(rgba, imgW, imgH, roi = null) {
    const rx0 = roi ? Math.round(roi.x * imgW) : 0;
    const ry0 = roi ? Math.round(roi.y * imgH) : 0;
    const rw = roi ? Math.max(32, Math.round(roi.w * imgW)) : imgW;
    const rh = roi ? Math.max(32, Math.round(roi.h * imgH)) : imgH;

    const bg = estimateBackgroundRgb(rgba, imgW, imgH, rx0, ry0, rw, rh);
    const xProf = new Float32Array(rw);
    const yProf = new Float32Array(rh);

    for (let y = 0; y < rh; y++) {
      let rowFg = 0;
      const py = ry0 + y;
      for (let x = 0; x < rw; x++) {
        const idx = (py * imgW + (rx0 + x)) * 4;
        const d =
          Math.abs(rgba[idx] - bg[0]) +
          Math.abs(rgba[idx + 1] - bg[1]) +
          Math.abs(rgba[idx + 2] - bg[2]);
        if (d > 34) {
          xProf[x] += 1;
          rowFg += 1;
        }
      }
      yProf[y] = rowFg / rw;
    }
    for (let x = 0; x < rw; x++) xProf[x] /= rh;

    const smooth = (arr, rad) => {
      const n = arr.length;
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const s = Math.max(0, i - rad);
        const e = Math.min(n, i + rad + 1);
        let sum = 0;
        for (let k = s; k < e; k++) sum += arr[k];
        out[i] = sum / (e - s);
      }
      return out;
    };

    const xs = smooth(xProf, Math.max(3, Math.floor(rw / 120)));
    const ys = smooth(yProf, Math.max(2, Math.floor(rh / 120)));

    let bestX = null;
    for (let cols = 1; cols <= 13; cols++) {
      const baseStepX = rw / cols;
      if (baseStepX < 48 || baseStepX > 380) continue;
      for (let scaleI = -6; scaleI <= 4; scaleI++) {
        const sx = baseStepX * (1 + scaleI * 0.01);
        const span = sx * cols;
        if (span > rw * 1.06 || span < rw * 0.72) continue;
        for (let offI = -8; offI <= 8; offI++) {
          const x0 = (rw - span) / 2 + offI * (sx * 0.02);
          let ce = 0;
          let ge = 0;
          let ok = true;
          for (let c = 0; c < cols; c++) {
            const cx = Math.round(x0 + (c + 0.5) * sx);
            const gx = Math.round(x0 + c * sx);
            if (cx < 0 || cx >= rw) {
              ok = false;
              break;
            }
            ce += xs[cx];
            if (gx >= 0 && gx < rw) ge += xs[gx];
          }
          if (!ok) continue;
          const gxe = Math.round(x0 + cols * sx);
          ge = gxe >= 0 && gxe < rw ? (ge + xs[gxe]) / (cols + 1) : ge / Math.max(1, cols);
          const score = ce / cols - ge * 1.35;
          if (!bestX || score > bestX.score) {
            bestX = { score, cols, x0, sx };
          }
        }
      }
    }

    if (!bestX) {
      return {
        cols: 7,
        rows: 3,
        x: rx0 / imgW,
        y: ry0 / imgH,
        w: rw / imgW,
        h: rh / imgH,
        bg,
      };
    }

    const { cols, x0, sx } = bestX;
    let bestY = null;
    const rMin = Math.max(1, Math.floor(rh / (sx * 1.48)));
    const rMax = Math.min(11, Math.ceil(rh / sx) + 1);

    for (let rows = rMin; rows <= rMax; rows++) {
      for (let syI = -12; syI <= 14; syI++) {
        const sy = sx * (1.25 + syI * 0.012);
        const th = rows * sy;
        if (th > rh * 1.12 || th < rh * 0.68) continue;
        for (let offI = -12; offI <= 12; offI++) {
          const y0 = (rh - th) / 2 + offI * (sy * 0.02);
          let ie = 0;
          let le = 0;
          let ge = 0;
          for (let r = 0; r < rows; r++) {
            const yi = Math.round(y0 + (r + 0.34) * sy);
            const yl = Math.round(y0 + (r + 0.76) * sy);
            const yg = Math.round(y0 + (r + 0.97) * sy);
            if (yi >= 0 && yi < rh) ie += ys[yi];
            if (yl >= 0 && yl < rh) le += ys[yl];
            if (yg >= 0 && yg < rh) ge += ys[yg];
          }
          const yg0 = Math.round(y0);
          const gc = rows + (yg0 >= 0 && yg0 < rh ? 1 : 0);
          if (yg0 >= 0 && yg0 < rh) ge += ys[yg0];
          const score = (ie / rows) * 0.8 + (le / rows) * 0.9 - (ge / Math.max(1, gc)) * 1.6;
          if (!bestY || score > bestY.score) {
            bestY = { score, rows, y0, sy };
          }
        }
      }
    }

    const rows = bestY ? bestY.rows : Math.max(1, Math.round(rh / (sx * 1.25)));
    const sy = bestY ? bestY.sy : sx * 1.25;
    const y0 = bestY ? bestY.y0 : (rh - rows * sy) / 2;

    // Preserve exact periodic lattice pitch even when user crops tightly right below bottom text row
    const gx0 = clamp((rx0 + x0) / imgW, -0.12, 0.94);
    const gy0 = clamp((ry0 + y0) / imgH, -0.12, 0.94);
    const gw = clamp((cols * sx) / imgW, 0.08, 1.16);
    const gh = clamp((rows * sy) / imgH, 0.08, 1.16);

    return {
      cols,
      rows,
      x: gx0,
      y: gy0,
      w: gw,
      h: gh,
      rawX0: rx0 + x0,
      rawY0: ry0 + y0,
      stepX: sx,
      stepY: sy,
      bg,
    };
  }

  // ===========================================================================
  // 4. Pure-Pixel Feature Extraction (Bit-Identical to Pre-Trained Bank)
  // ===========================================================================
  function refineCellOrigin(rgba, imgW, imgH, cx, cy, sx, sy, bg) {
    const bgLum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];
    const xLo = Math.max(0, Math.round(cx + sx * 0.06));
    const xHi = Math.min(imgW, Math.round(cx + sx * 0.94));
    const yLo = Math.max(0, Math.round(cy + sy * 0.655));
    const yHi = Math.min(imgH, Math.round(cy + sy * 0.97));
    const colHits = new Map();
    let totalHits = 0;

    for (let yy = yLo; yy < yHi; yy++) {
      for (let xx = xLo; xx < xHi; xx++) {
        const idx = (yy * imgW + xx) * 4;
        const lum = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
        if (lum - bgLum >= 28) {
          colHits.set(xx, (colHits.get(xx) || 0) + 1);
          totalHits++;
        }
      }
    }

    let minActX = Infinity;
    let maxActX = -Infinity;
    let actCount = 0;
    for (const [x, cnt] of colHits.entries()) {
      if (cnt >= 2) {
        actCount++;
        if (x < minActX) minActX = x;
        if (x > maxActX) maxActX = x;
      }
    }
    if (totalHits < 12 || actCount < 4) return { rcx: cx, rcy: cy };
    const midX = (minActX + maxActX) / 2;
    const newCx = cx + clamp(midX - (cx + sx * 0.5), -sx * 0.08, sx * 0.08);
    return { rcx: newCx, rcy: cy };
  }

  function boxResampleCell(rgba, imgW, imgH, cx, cy, cw, ch, bg, outW = 64, outH = 80) {
    const bufR = new Float32Array(outW * outH);
    const bufG = new Float32Array(outW * outH);
    const bufB = new Float32Array(outW * outH);

    for (let oy = 0; oy < outH; oy++) {
      const fy0 = cy + (oy * ch) / outH;
      const fy1 = cy + ((oy + 1) * ch) / outH;
      const iy0 = Math.floor(fy0);
      const iy1 = Math.max(iy0 + 1, Math.ceil(fy1));
      for (let ox = 0; ox < outW; ox++) {
        const fx0 = cx + (ox * cw) / outW;
        const fx1 = cx + ((ox + 1) * cw) / outW;
        const ix0 = Math.floor(fx0);
        const ix1 = Math.max(ix0 + 1, Math.ceil(fx1));
        let rs = 0;
        let gs = 0;
        let bs = 0;
        let cnt = 0;
        for (let syI = iy0; syI < iy1; syI++) {
          for (let sxI = ix0; sxI < ix1; sxI++) {
            if (sxI >= 0 && sxI < imgW && syI >= 0 && syI < imgH) {
              const idx = (syI * imgW + sxI) * 4;
              rs += rgba[idx];
              gs += rgba[idx + 1];
              bs += rgba[idx + 2];
            } else {
              rs += bg[0];
              gs += bg[1];
              bs += bg[2];
            }
            cnt++;
          }
        }
        const oIdx = oy * outW + ox;
        bufR[oIdx] = rs / cnt;
        bufG[oIdx] = gs / cnt;
        bufB[oIdx] = bs / cnt;
      }
    }
    return { bufR, bufG, bufB, outW, outH };
  }

  function analyzeCellFromImageData(srcCanvas, rgba, imgW, imgH, cx, cy, cw, ch, bg) {
    const { rcx, rcy } = refineCellOrigin(rgba, imgW, imgH, cx, cy, cw, ch, bg);
    const W = 64;
    const H = 80;
    const { bufR, bufG, bufB } = boxResampleCell(rgba, imgW, imgH, rcx, rcy, cw, ch, bg, W, H);
    const bgLum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];

    // 1) Empty-slot detection across icon core + label zone
    let iconFgHits = 0;
    let iconTotal = 0;
    for (let yy = 6; yy < 42; yy++) {
      for (let xx = 12; xx < 52; xx++) {
        const o = yy * W + xx;
        const d =
          Math.abs(bufR[o] - bg[0]) + Math.abs(bufG[o] - bg[1]) + Math.abs(bufB[o] - bg[2]);
        if (d > 34) iconFgHits++;
        iconTotal++;
      }
    }

    let lxMin = W;
    let lxMax = 0;
    let lyMin = H;
    let lyMax = 0;
    let labelFgHits = 0;
    for (let yy = 50; yy < 78; yy++) {
      for (let xx = 3; xx < 61; xx++) {
        const o = yy * W + xx;
        const lum = 0.299 * bufR[o] + 0.587 * bufG[o] + 0.114 * bufB[o];
        if (lum - bgLum >= 26) {
          labelFgHits++;
          if (xx < lxMin) lxMin = xx;
          if (xx > lxMax) lxMax = xx;
          if (yy < lyMin) lyMin = yy;
          if (yy > lyMax) lyMax = yy;
        }
      }
    }

    const isEmpty = iconFgHits / Math.max(1, iconTotal) < 0.045 && labelFgHits < 10;

    // 2) Icon visual signature (128-bit gradient iconHash + 4x4 foreground-weighted rgb16)
    const sampleIconBox = (gx, gy, gw, gh, fgWeight) => {
      const ix0 = Math.floor(12 + gx * 40);
      const iy0 = Math.floor(4 + gy * 38);
      const ix1 = Math.max(ix0 + 1, Math.floor(12 + (gx + gw) * 40));
      const iy1 = Math.max(iy0 + 1, Math.floor(4 + (gy + gh) * 38));
      let rs = 0;
      let gs = 0;
      let bs = 0;
      let ws = 0;
      for (let yy = iy0; yy < Math.min(H, iy1); yy++) {
        for (let xx = ix0; xx < Math.min(W, ix1); xx++) {
          if (xx >= 26 && yy >= 29) continue; // mask bottom-right stack digits
          if (xx <= 24 && yy >= 31) continue; // mask bottom-left tradeable basket
          const o = yy * W + xx;
          const r = bufR[o];
          const g = bufG[o];
          const b = bufB[o];
          const d = Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]);
          const w = fgWeight ? 1 + d * 0.14 : 1;
          rs += r * w;
          gs += g * w;
          bs += b * w;
          ws += w;
        }
      }
      if (ws === 0) return { r: bg[0], g: bg[1], b: bg[2], l: bgLum };
      const r = rs / ws;
      const g = gs / ws;
      const b = bs / ws;
      return { r, g, b, l: 0.299 * r + 0.587 * g + 0.114 * b };
    };

    const lum9 = [];
    for (let gy = 0; gy < 9; gy++) {
      const row = [];
      for (let gx = 0; gx < 9; gx++) {
        row.push(sampleIconBox(gx / 9, gy / 9, 1 / 9, 1 / 9, false).l);
      }
      lum9.push(row);
    }

    const ibits = [];
    for (let gy = 0; gy < 8; gy++) {
      for (let gx = 0; gx < 8; gx++) {
        ibits.push(lum9[gy][gx] < lum9[gy][gx + 1] ? 1 : 0);
      }
    }
    for (let gy = 0; gy < 8; gy++) {
      for (let gx = 0; gx < 8; gx++) {
        ibits.push(lum9[gy][gx] < lum9[gy + 1][gx] ? 1 : 0);
      }
    }
    let iconHash = '';
    for (let i = 0; i < 128; i += 4) {
      iconHash += (
        (ibits[i] << 3) |
        (ibits[i + 1] << 2) |
        (ibits[i + 2] << 1) |
        ibits[i + 3]
      ).toString(16);
    }

    let rgb16 = '';
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const c = sampleIconBox(gx / 4, gy / 4, 1 / 4, 1 / 4, true);
        rgb16 +=
          clamp(Math.round(c.r), 0, 255).toString(16).padStart(2, '0') +
          clamp(Math.round(c.g), 0, 255).toString(16).padStart(2, '0') +
          clamp(Math.round(c.b), 0, 255).toString(16).padStart(2, '0');
      }
    }

    // 3) Tight-cropped Chinese text label glyph signature (labelHash + lw + lh)
    let lw = 0;
    let lh = 0;
    let labelHash = '0'.repeat(32);
    if (lxMax >= lxMin + 4 && lyMax >= lyMin + 3) {
      lw = Number(((lxMax - lxMin + 1) / W).toFixed(3));
      lh = Number(((lyMax - lyMin + 1) / H).toFixed(3));
      const TW = 17;
      const TH = 8;
      const bw = Math.max(1, lxMax - lxMin + 1);
      const bh = Math.max(1, lyMax - lyMin + 1);
      const tgrid = [];
      for (let ty = 0; ty < TH; ty++) {
        const row = [];
        const yy0 = lyMin + (ty * bh) / TH;
        const yy1 = Math.max(yy0 + 0.8, lyMin + ((ty + 1) * bh) / TH);
        for (let tx = 0; tx < TW; tx++) {
          const xx0 = lxMin + (tx * bw) / TW;
          const xx1 = Math.max(xx0 + 0.8, lxMin + ((tx + 1) * bw) / TW);
          let s = 0;
          let c = 0;
          for (let pyI = Math.floor(yy0); pyI < Math.min(H, Math.ceil(yy1)); pyI++) {
            for (let pxI = Math.floor(xx0); pxI < Math.min(W, Math.ceil(xx1)); pxI++) {
              const o = pyI * W + pxI;
              s += 0.299 * bufR[o] + 0.587 * bufG[o] + 0.114 * bufB[o];
              c++;
            }
          }
          row.push(s / Math.max(1, c));
        }
        tgrid.push(row);
      }
      const lbits = [];
      for (let ty = 0; ty < 8; ty++) {
        for (let tx = 0; tx < 16; tx++) {
          lbits.push(tgrid[ty][tx] < tgrid[ty][tx + 1] ? 1 : 0);
        }
      }
      labelHash = '';
      for (let i = 0; i < 128; i += 4) {
        labelHash += (
          (lbits[i] << 3) |
          (lbits[i + 1] << 2) |
          (lbits[i + 2] << 1) |
          lbits[i + 3]
        ).toString(16);
      }
    }

    // UI thumbnails
    let thumbUrl = '';
    let persistThumb = '';
    if (!isEmpty && srcCanvas) {
      const uiCanvas = createCanvas(44, 54);
      const uCtx = uiCanvas.getContext('2d');
      uCtx.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`;
      uCtx.fillRect(0, 0, 44, 54);
      uCtx.drawImage(srcCanvas, rcx, rcy, cw, ch, 0, 0, 44, 54);
      try {
        thumbUrl = uiCanvas.toDataURL('image/png');
        const tiny = createCanvas(28, 34);
        tiny.getContext('2d').drawImage(uiCanvas, 0, 0, 28, 34);
        persistThumb = tiny.toDataURL('image/jpeg', 0.75);
      } catch (_) {}
    }

    return {
      isEmpty,
      rcx,
      rcy,
      thumbUrl,
      sig: {
        dHash: iconHash, // backward-compatible field name for sync.js v18 validator
        iconHash,
        rgb16,
        labelHash,
        lw,
        lh,
        plusScore: 0,
        thumb: persistThumb,
      },
    };
  }

  // ===========================================================================
  // 5. Dual-Modal Signature Scoring (Icon + CJK Label Glyph) & Catalog Matching
  // ===========================================================================
  function hammingDistanceHex(hexA, hexB) {
    const len = Math.min(hexA.length, hexB.length);
    let dist = Math.abs(hexA.length - hexB.length) * 4;
    for (let i = 0; i < len; i++) {
      const a = parseInt(hexA[i], 16) || 0;
      const b = parseInt(hexB[i], 16) || 0;
      dist += POPCOUNT_NIBBLE[(a ^ b) & 15];
    }
    return dist;
  }

  function rgb16Similarity(rgbA, rgbB) {
    const len = Math.min(rgbA.length, rgbB.length);
    if (len < 6) return 0;
    const blockDists = [];
    for (let i = 0; i + 5 < len; i += 6) {
      const rA = parseInt(rgbA.slice(i, i + 2), 16) || 0;
      const gA = parseInt(rgbA.slice(i + 2, i + 4), 16) || 0;
      const bA = parseInt(rgbA.slice(i + 4, i + 6), 16) || 0;

      const rB = parseInt(rgbB.slice(i, i + 2), 16) || 0;
      const gB = parseInt(rgbB.slice(i + 2, i + 4), 16) || 0;
      const bB = parseInt(rgbB.slice(i + 4, i + 6), 16) || 0;

      const rgbDiff = (Math.abs(rA - rB) + Math.abs(gA - gB) + Math.abs(bA - bB)) / 3;
      const chromaDiff =
        (Math.abs(rA - bA - (rB - bB)) +
          Math.abs(rA - gA - (rB - gB)) +
          Math.abs(gA - bA - (gB - bB))) /
        3;
      blockDists.push(rgbDiff * 0.55 + chromaDiff * 0.85);
    }
    if (!blockDists.length) return 0;
    blockDists.sort((a, b) => b - a);
    const topK = Math.min(4, blockDists.length);
    let topSum = 0;
    for (let k = 0; k < topK; k++) topSum += blockDists[k];
    const topMean = topSum / topK / 255;
    const allMean = blockDists.reduce((a, v) => a + v, 0) / blockDists.length / 255;
    return clamp(1 - (topMean * 0.65 + allMean * 0.35) * 3.1, 0, 1);
  }

  function scoreSignaturePair(sigA, sigB) {
    if (!sigA || !sigB) return 0;
    const hA = sigA.iconHash || sigA.dHash || '';
    const hB = sigB.iconHash || sigB.dHash || '';
    if (!hA || !hB) return 0;

    const iconHashSim = clamp(1 - hammingDistanceHex(hA, hB) / 128, 0, 1);
    const colorSim = rgb16Similarity(sigA.rgb16 || '', sigB.rgb16 || '');
    const iconSim = Math.min(iconHashSim, colorSim) * 0.55 + (iconHashSim * 0.5 + colorSim * 0.5) * 0.45;

    // If both signatures carry tight CJK label hashes (real-game layout), combine icon + label!
    const hasLabelA = sigA.labelHash && sigA.lw > 0.05;
    const hasLabelB = sigB.labelHash && sigB.lw > 0.05;
    if (hasLabelA && hasLabelB) {
      const labelSim = clamp(1 - hammingDistanceHex(sigA.labelHash, sigB.labelHash) / 128, 0, 1);
      const lwPen = Math.min(0.35, Math.abs(sigA.lw - sigB.lw) * 2.2);
      const lhPen = Math.min(0.2, Math.abs((sigA.lh || 0) - (sigB.lh || 0)) * 1.8);
      return clamp(iconSim * 0.58 + labelSim * 0.42 - lwPen - lhPen, 0, 1);
    }

    return iconSim;
  }

  /**
   * Matches a cell's signature against:
   *  1) User-saved custom signatures (state.iconSignatures)
   *  2) Built-in 98-item Pre-Trained Real-Game Signature Bank (MabiOcrPretrained)
   */
  function matchCellVisualSignature(cellSig) {
    const st = getHubState();
    const userSigs = Array.isArray(st?.iconSignatures) ? st.iconSignatures : [];
    const pretrainedSigs = window.MabiOcrPretrained?.PRETRAINED_ITEM_SIGNATURES || [];

    // Rank distinct itemIds across combined banks (giving slight +0.015 priority to user's own bindings)
    const bestByItem = new Map();

    for (const u of userSigs) {
      if (!u?.itemId) continue;
      const sc = clamp(scoreSignaturePair(cellSig, u) + 0.015, 0, 1);
      const prev = bestByItem.get(u.itemId);
      if (!prev || sc > prev.score) {
        bestByItem.set(u.itemId, { itemId: u.itemId, score: sc, source: 'memory' });
      }
    }

    for (const p of pretrainedSigs) {
      if (!p?.itemId) continue;
      const sc = scoreSignaturePair(cellSig, p);
      const prev = bestByItem.get(p.itemId);
      if (!prev || sc > prev.score) {
        bestByItem.set(p.itemId, { itemId: p.itemId, score: sc, source: 'pretrained' });
      }
    }

    const ranked = Array.from(bestByItem.values()).sort((a, b) => b.score - a.score);
    if (!ranked.length) {
      return { matchedItemId: null, suggestedItemId: null, score: 0, margin: 0, source: 'none', topCandidates: [] };
    }

    const top1 = ranked[0];
    const top2 = ranked[1] || { score: 0 };
    const margin = top1.score - top2.score;

    // Confident auto-match if score >= 0.81 OR (score >= 0.70 and clear margin >= 0.045 over 2nd best)
    if (top1.score >= 0.81 || (top1.score >= 0.7 && margin >= 0.045)) {
      return {
        matchedItemId: top1.itemId,
        suggestedItemId: null,
        score: top1.score,
        margin,
        source: top1.source,
        topCandidates: ranked.slice(0, 4),
      };
    }

    if (top1.score >= 0.64) {
      return {
        matchedItemId: null,
        suggestedItemId: top1.itemId,
        score: top1.score,
        margin,
        source: top1.source,
        topCandidates: ranked.slice(0, 4),
      };
    }

    return {
      matchedItemId: null,
      suggestedItemId: null,
      score: top1.score,
      margin,
      source: 'none',
      topCandidates: ranked.slice(0, 4),
    };
  }

  function saveIconSignatureToState(itemId, cellSig) {
    const st = getHubState();
    if (!st || !itemId || !cellSig) return null;
    if (!Array.isArray(st.iconSignatures)) st.iconSignatures = [];

    const now = Date.now();
    const existingIdx = st.iconSignatures.findIndex(
      (s) => s.itemId === itemId && scoreSignaturePair(cellSig, s) >= 0.93
    );

    const entry = {
      id: existingIdx >= 0 ? st.iconSignatures[existingIdx].id : `sig_${itemId}_${now.toString(36)}`,
      itemId,
      dHash: cellSig.iconHash || cellSig.dHash,
      iconHash: cellSig.iconHash || cellSig.dHash,
      rgb16: cellSig.rgb16,
      labelHash: cellSig.labelHash || '',
      lw: Number(cellSig.lw || 0),
      lh: Number(cellSig.lh || 0),
      plusScore: 0,
      thumb: cellSig.thumb || '',
      updatedAt: now,
    };

    if (existingIdx >= 0) st.iconSignatures.splice(existingIdx, 1);
    st.iconSignatures.unshift(entry);

    let seen = 0;
    st.iconSignatures = st.iconSignatures.filter((s) => {
      if (s.itemId !== itemId) return true;
      seen++;
      return seen <= 3;
    });

    window.MabiSync?.saveState?.('更新倉庫圖示記憶');
    return entry;
  }

  function removeIconSignature(sigId) {
    const st = getHubState();
    if (!st || !Array.isArray(st.iconSignatures)) return;
    st.iconSignatures = st.iconSignatures.filter((s) => s.id !== sigId);
    window.MabiSync?.saveState?.('移除倉庫圖示記憶');
    reMatchCurrentCells();
    renderScannerModalBody();
    toast('已移除該筆自訂記憶（內建 98 項預訓練圖鑑仍保持運作）', 'amber');
  }

  // ===========================================================================
  // 6. Real-Game Stack Digit Recognizer (212-Sample Prototypes, <15ms/Page)
  // ===========================================================================
  let decodedDigitProtos = null;

  function getDecodedDigitProtos() {
    if (decodedDigitProtos) return decodedDigitProtos;
    const raw = window.MabiOcrPretrained?.PRETRAINED_DIGIT_PROTOTYPES || [];
    if (!raw.length) return null;
    decodedDigitProtos = raw.map((p) => {
      const vec = new Float32Array(280);
      const hex = p.gridHex || '';
      for (let k = 0; k < 280; k++) {
        vec[k] = (parseInt(hex.slice(k * 2, k * 2 + 2), 16) || 0) / 255;
      }
      return { digit: p.digit, aspect: p.aspect, vec };
    });
    return decodedDigitProtos;
  }

  function recognizeCellStackDigits(srcCanvas, cx, cy, sx, sy) {
    const dx0 = Math.max(0, Math.round(cx + sx * 0.18));
    const dy0 = Math.max(0, Math.round(cy + sy * 0.31));
    const dx1 = Math.min(srcCanvas.width, Math.round(cx + sx * 0.94));
    const dy1 = Math.min(srcCanvas.height, Math.round(cy + sy * 0.63));
    const sw = Math.max(8, dx1 - dx0);
    const sh = Math.max(8, dy1 - dy0);

    const targetH = 60;
    const scale = targetH / sh;
    const targetW = Math.max(24, Math.round(sw * scale));

    const upCanvas = createCanvas(targetW, targetH);
    const uCtx = upCanvas.getContext('2d', { willReadFrequently: true });
    uCtx.imageSmoothingEnabled = true;
    uCtx.drawImage(srcCanvas, dx0, dy0, sw, sh, 0, 0, targetW, targetH);
    const data = uCtx.getImageData(0, 0, targetW, targetH).data;

    // White interior (R,G,B >= 205, sat <= 34) with dark stroke outline (R+G+B < 186) within 4px radius
    const rad = 4;
    const mask = new Uint8Array(targetW * targetH);
    for (let yy = 0; yy < targetH; yy++) {
      for (let xx = 0; xx < targetW; xx++) {
        const p = (yy * targetW + xx) * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        if (r >= 205 && g >= 205 && b >= 205 && Math.max(r, g, b) - Math.min(r, g, b) <= 34) {
          let hasDark = false;
          for (let oy = Math.max(0, yy - rad); oy <= Math.min(targetH - 1, yy + rad); oy += 2) {
            for (let ox = Math.max(0, xx - rad); ox <= Math.min(targetW - 1, xx + rad); ox += 2) {
              const np = (oy * targetW + ox) * 4;
              if (data[np] + data[np + 1] + data[np + 2] < 186) {
                hasDark = true;
                break;
              }
            }
            if (hasDark) break;
          }
          if (hasDark) mask[yy * targetW + xx] = 1;
        }
      }
    }

    // 4-connected component extraction (prevents neighboring digits from merging diagonally)
    const vis = new Uint8Array(targetW * targetH);
    const comps = [];
    const q = [];

    for (let yy = 0; yy < targetH; yy++) {
      for (let xx = 0; xx < targetW; xx++) {
        const start = yy * targetW + xx;
        if (!mask[start] || vis[start]) continue;
        vis[start] = 1;
        q.length = 0;
        q.push(start);
        const pts = [];
        let x0b = xx;
        let x1b = xx;
        let y0b = yy;
        let y1b = yy;

        while (q.length > 0) {
          const cur = q.pop();
          pts.push(cur);
          const cy0 = Math.floor(cur / targetW);
          const cx0 = cur - cy0 * targetW;
          if (cx0 < x0b) x0b = cx0;
          if (cx0 > x1b) x1b = cx0;
          if (cy0 < y0b) y0b = cy0;
          if (cy0 > y1b) y1b = cy0;

          const neighbors = [
            cx0 > 0 ? cur - 1 : -1,
            cx0 + 1 < targetW ? cur + 1 : -1,
            cy0 > 0 ? cur - targetW : -1,
            cy0 + 1 < targetH ? cur + targetW : -1,
          ];
          for (const nIdx of neighbors) {
            if (nIdx >= 0 && mask[nIdx] && !vis[nIdx]) {
              vis[nIdx] = 1;
              q.push(nIdx);
            }
          }
        }

        const bw = x1b - x0b + 1;
        const bh = y1b - y0b + 1;
        if (pts.length >= 14 && bh >= 14 && bh <= 46 && bw <= targetW * 0.8) {
          comps.push({ x0b, y0b, x1b, y1b, bw, bh, pts });
        }
      }
    }

    if (!comps.length) {
      return { count: 1, digitThumbUrl: '', confidence: 1, source: 'single' };
    }

    comps.sort((a, b) => a.x0b - b.x0b);
    const medY = comps
      .map((c) => (c.y0b + c.y1b) / 2)
      .sort((a, b) => a - b)[Math.floor(comps.length / 2)];
    const lineComps = comps.filter((c) => Math.abs((c.y0b + c.y1b) / 2 - medY) <= 11);
    if (!lineComps.length) {
      return { count: 1, digitThumbUrl: '', confidence: 1, source: 'single' };
    }

    // Split touching digits at vertical projection valley if bw / bh > 0.94
    const boxes = [];
    let gx0 = targetW;
    let gy0 = targetH;
    let gx1 = 0;
    let gy1 = 0;
    const cleanMask = new Uint8Array(targetW * targetH);

    for (const comp of lineComps) {
      if (comp.x0b < gx0) gx0 = comp.x0b;
      if (comp.y0b < gy0) gy0 = comp.y0b;
      if (comp.x1b > gx1) gx1 = comp.x1b;
      if (comp.y1b > gy1) gy1 = comp.y1b;
      for (const p of comp.pts) cleanMask[p] = 1;

      const ratio = comp.bw / Math.max(1, comp.bh);
      if (ratio > 0.94) {
        const nSplit = Math.max(2, Math.round(ratio / 0.62));
        if (nSplit === 2) {
          const sLo = Math.max(3, Math.floor(comp.bw * 0.32));
          const sHi = Math.min(comp.bw - 3, Math.floor(comp.bw * 0.68));
          let bestOff = sLo;
          let minCol = Infinity;
          for (let off = sLo; off <= sHi; off++) {
            let colSum = 0;
            for (let yy = comp.y0b; yy <= comp.y1b; yy++) {
              colSum += mask[yy * targetW + (comp.x0b + off)];
            }
            if (colSum < minCol) {
              minCol = colSum;
              bestOff = off;
            }
          }
          boxes.push({ x0b: comp.x0b, y0b: comp.y0b, x1b: comp.x0b + bestOff, y1b: comp.y1b });
          boxes.push({
            x0b: comp.x0b + bestOff + 1,
            y0b: comp.y0b,
            x1b: comp.x1b,
            y1b: comp.y1b,
          });
        } else {
          const step = comp.bw / nSplit;
          for (let k = 0; k < nSplit; k++) {
            boxes.push({
              x0b: Math.round(comp.x0b + k * step),
              y0b: comp.y0b,
              x1b: Math.round(comp.x0b + (k + 1) * step - 1),
              y1b: comp.y1b,
            });
          }
        }
      } else {
        boxes.push({ x0b: comp.x0b, y0b: comp.y0b, x1b: comp.x1b, y1b: comp.y1b });
      }
    }

    // Render clean binarized digit thumbnail for UI inspection
    const pad = 6;
    const cwOut = gx1 - gx0 + 1 + pad * 2;
    const chOut = gy1 - gy0 + 1 + pad * 2;
    const dCanvas = createCanvas(cwOut, chOut);
    const dCtx = dCanvas.getContext('2d');
    dCtx.fillStyle = '#FFFFFF';
    dCtx.fillRect(0, 0, cwOut, chOut);
    const outImg = dCtx.getImageData(0, 0, cwOut, chOut);
    for (let yy = gy0; yy <= gy1; yy++) {
      for (let xx = gx0; xx <= gx1; xx++) {
        if (cleanMask[yy * targetW + xx]) {
          const o = ((yy - gy0 + pad) * cwOut + (xx - gx0 + pad)) * 4;
          outImg.data[o] = 0;
          outImg.data[o + 1] = 0;
          outImg.data[o + 2] = 0;
          outImg.data[o + 3] = 255;
        }
      }
    }
    dCtx.putImageData(outImg, 0, 0);
    let digitThumbUrl = '';
    try {
      digitThumbUrl = dCanvas.toDataURL('image/png');
    } catch (_) {}

    const protos = getDecodedDigitProtos();
    if (!protos) {
      return { count: 1, digitThumbUrl, confidence: 0.5, source: 'fallback' };
    }

    let digitsStr = '';
    let minConf = 1;
    for (const box of boxes) {
      const bw = Math.max(1, box.x1b - box.x0b + 1);
      const bh = Math.max(1, box.y1b - box.y0b + 1);
      const asp = bw / bh;
      const vec = new Float32Array(280);
      for (let oy = 0; oy < 20; oy++) {
        const sy0 = box.y0b + Math.floor((oy * bh) / 20);
        const sy1 = Math.max(sy0 + 1, box.y0b + Math.floor(((oy + 1) * bh + 19) / 20));
        for (let ox = 0; ox < 14; ox++) {
          const sx0 = box.x0b + Math.floor((ox * bw) / 14);
          const sx1 = Math.max(sx0 + 1, box.x0b + Math.floor(((ox + 1) * bw + 13) / 14));
          let s = 0;
          let c = 0;
          for (let yy = sy0; yy < Math.min(targetH, sy1); yy++) {
            for (let xx = sx0; xx < Math.min(targetW, sx1); xx++) {
              s += mask[yy * targetW + xx];
              c++;
            }
          }
          vec[oy * 14 + ox] = s / Math.max(1, c);
        }
      }

      let bestDigit = 0;
      let bestScore = -Infinity;
      for (const p of protos) {
        let diff = 0;
        for (let k = 0; k < 280; k++) diff += Math.abs(vec[k] - p.vec[k]);
        const score = 1 - diff / 280 - Math.abs(asp - p.aspect) * 0.45;
        if (score > bestScore) {
          bestScore = score;
          bestDigit = p.digit;
        }
      }

      // Disambiguate sans/serif-base '1' (top-left hook + solid center vertical stem + bottom horizontal base,
      // leaving mid-right rows 3..14, cols 10..13 completely empty) from '2' and '7'
      if (bestDigit === 2 || bestDigit === 7) {
        let brBase = 0;
        for (let oy = 16; oy < 20; oy++) {
          for (let ox = 9; ox < 14; ox++) brBase += vec[oy * 14 + ox];
        }
        let midRight = 0;
        for (let oy = 3; oy < 14; oy++) {
          for (let ox = 10; ox < 14; ox++) midRight += vec[oy * 14 + ox];
        }
        let centerStem = 0;
        for (let oy = 3; oy < 17; oy++) {
          for (let ox = 5; ox < 10; ox++) centerStem += vec[oy * 14 + ox];
        }
        if (brBase / 20 >= 0.3 && midRight / 44 <= 0.12 && centerStem / 70 >= 0.42) {
          bestDigit = 1;
        }
      }

      digitsStr += String(bestDigit);
      if (bestScore < minConf) minConf = bestScore;
    }

    const parsed = parseInt(digitsStr, 10);
    return {
      count: Number.isFinite(parsed) && parsed > 0 ? parsed : 1,
      digitThumbUrl,
      confidence: clamp(minConf, 0, 1),
      source: 'pretrained-font',
    };
  }

  // ===========================================================================
  // 7. Tier-2 Unseen Item Recognition: Batched `chi_tra+eng` Chinese Label OCR
  // ===========================================================================
  function ensureTesseractScript() {
    if (window.Tesseract?.createWorker) return Promise.resolve(true);
    if (tesseractScriptPromise) return tesseractScriptPromise;
    if (typeof document === 'undefined') return Promise.resolve(false);

    tesseractScriptPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = TESSERACT_CDN;
      script.async = true;
      const timer = setTimeout(() => resolve(false), 7500);
      script.onload = () => {
        clearTimeout(timer);
        resolve(Boolean(window.Tesseract?.createWorker));
      };
      script.onerror = () => {
        clearTimeout(timer);
        resolve(false);
      };
      document.head.appendChild(script);
    });
    return tesseractScriptPromise;
  }

  function loadChineseOcrWorker() {
    if (chiWorkerPromise) return chiWorkerPromise;
    chiWorkerPromise = (async () => {
      const ok = await ensureTesseractScript();
      if (!ok || !window.Tesseract?.createWorker) return null;
      try {
        const worker = await window.Tesseract.createWorker('chi_tra+eng', 1, {
          logger: () => {},
        });
        await worker.setParameters({
          tessedit_pageseg_mode: '6',
        });
        return worker;
      } catch (err) {
        console.warn('[MabiScanner] chi_tra worker unavailable:', err);
        chiWorkerPromise = null;
        return null;
      }
    })();
    return chiWorkerPromise;
  }

  function buildBinarizedLabelCanvas(srcCanvas, cx, cy, sx, sy, bg) {
    const lx0 = Math.max(0, Math.round(cx + sx * 0.03));
    const ly0 = Math.max(0, Math.round(cy + sy * 0.63));
    const lx1 = Math.min(srcCanvas.width, Math.round(cx + sx * 0.97));
    const ly1 = Math.min(srcCanvas.height, Math.round(cy + sy * 0.97));
    const lw = Math.max(12, lx1 - lx0);
    const lh = Math.max(10, ly1 - ly0);

    const outW = Math.round(lw * 2.2);
    const outH = Math.round(lh * 2.2);
    const c = createCanvas(outW + 20, outH + 16);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);

    const tmp = createCanvas(outW, outH);
    const tCtx = tmp.getContext('2d', { willReadFrequently: true });
    tCtx.imageSmoothingEnabled = true;
    tCtx.drawImage(srcCanvas, lx0, ly0, lw, lh, 0, 0, outW, outH);
    const img = tCtx.getImageData(0, 0, outW, outH);
    const bgLum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];

    for (let i = 0; i < img.data.length; i += 4) {
      const lum = 0.299 * img.data[i] + 0.587 * img.data[i + 1] + 0.114 * img.data[i + 2];
      const isStroke = lum - bgLum >= 25;
      const v = isStroke ? 0 : 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 10, 8);
    return c;
  }

  /**
   * Closed-set fuzzy Chinese item name matcher against all 200+ official TW items.
   * Handles common CJK OCR near-homoglyphs and '+' suffix disambiguation.
   */
  function matchChineseTextToCatalog(rawOcrText, cellSig = null) {
    const cleaned = String(rawOcrText || '')
      .replace(/\s+/g, '')
      .replace(/[＋十†tT]/g, '+')
      .replace(/[^\u4e00-\u9fff+]/g, '');
    if (!cleaned) return null;

    const ocrHasPlus = cleaned.endsWith('+');
    const ocrCore = cleaned.replace(/\+/g, '');
    if (!ocrCore.length) return null;

    const catalog = getCatalogItems();
    let best = null;

    for (const item of catalog) {
      // Strip parenthetical notes like "玉米茶 (+1%生活經)" -> "玉米茶"
      const baseTitle = String(item.name || '').replace(/\s*\(.*?\)\s*/g, '').trim();
      const itemHasPlus = baseTitle.endsWith('+');
      const itemCore = baseTitle.replace(/\+/g, '');
      if (!itemCore) continue;

      // Character overlap (Dice coefficient) + positional match
      const setA = Array.from(ocrCore);
      const setB = Array.from(itemCore);
      let common = 0;
      const usedB = new Uint8Array(setB.length);
      for (const ch of setA) {
        const idx = setB.findIndex((bCh, bi) => !usedB[bi] && bCh === ch);
        if (idx >= 0) {
          usedB[idx] = 1;
          common++;
        }
      }
      const dice = (2 * common) / (setA.length + setB.length);
      const lenPen = Math.abs(setA.length - setB.length) * 0.08;
      let plusAdjust = 0;
      if (ocrHasPlus === itemHasPlus) plusAdjust = 0.06;
      else if (cellSig?.lw) {
        // Estimate expected width ratio (~0.11 per CJK char + 0.07 for '+')
        const expLw = itemCore.length * 0.11 + (itemHasPlus ? 0.075 : 0);
        plusAdjust = Math.abs(cellSig.lw - expLw) < 0.055 ? 0.04 : -0.14;
      } else {
        plusAdjust = -0.12;
      }

      const score = clamp(dice - lenPen + plusAdjust, 0, 1);
      if (!best || score > best.score) {
        best = { itemId: item.id, score, rawText: cleaned };
      }
    }

    if (best && best.score >= 0.56) return best;
    return null;
  }

  async function runBatchedChineseFallbackOcr(unresolvedIndices, rects, bg, myToken) {
    if (!unresolvedIndices.length || !sourceCanvas) return;
    setStatusBanner(
      `正在啟動繁體中文名稱 OCR 辨識新出現的 ${unresolvedIndices.length} 項物品...`,
      'amber'
    );

    const worker = await loadChineseOcrWorker();
    if (!worker || myToken !== scanJobToken) return;

    // Stack all unresolved label crops vertically at fixed 84px pitch for a single fast pass
    const slotPitch = 84;
    const sheetW = 320;
    const sheetH = unresolvedIndices.length * slotPitch;
    const sheet = createCanvas(sheetW, sheetH);
    const sCtx = sheet.getContext('2d');
    sCtx.fillStyle = '#FFFFFF';
    sCtx.fillRect(0, 0, sheetW, sheetH);

    unresolvedIndices.forEach((cellIdx, slotIdx) => {
      const r = rects[cellIdx];
      const lblCanvas = buildBinarizedLabelCanvas(sourceCanvas, r.cx, r.cy, r.cw, r.ch, bg);
      const drawW = Math.min(sheetW - 12, lblCanvas.width);
      const drawH = Math.min(slotPitch - 12, lblCanvas.height);
      sCtx.drawImage(lblCanvas, 6, slotIdx * slotPitch + 6, drawW, drawH);
    });

    try {
      const res = await worker.recognize(sheet);
      if (myToken !== scanJobToken) return;

      const slotTexts = new Array(unresolvedIndices.length).fill('');
      const lines = res?.data?.lines || [];
      for (const ln of lines) {
        const midY = ((ln.bbox?.y0 || 0) + (ln.bbox?.y1 || 0)) / 2;
        const slotIdx = clamp(Math.floor(midY / slotPitch), 0, unresolvedIndices.length - 1);
        slotTexts[slotIdx] += ' ' + (ln.text || '');
      }

      for (let s = 0; s < unresolvedIndices.length; s++) {
        const cellIdx = unresolvedIndices[s];
        const cell = currentCells[cellIdx];
        if (!cell || cell.matchedItemId) continue;
        const m = matchChineseTextToCatalog(slotTexts[s], cell.sig);
        if (m && m.score >= 0.62) {
          cell.matchedItemId = m.itemId;
          cell.suggestedItemId = null;
          cell.matchScore = m.score;
          cell.matchSource = 'cjk-ocr';
          // Auto-learn signature so future pages recognize this item in <1ms!
          saveIconSignatureToState(m.itemId, cell.sig);
        } else if (m && m.score >= 0.56 && !cell.suggestedItemId) {
          cell.suggestedItemId = m.itemId;
          cell.matchScore = m.score;
        }
      }
    } catch (err) {
      console.warn('[MabiScanner] Batched CJK OCR error:', err);
    }
  }

  // ===========================================================================
  // 8. Full Frame Scan & Multi-Page Session Staging Pipeline
  // ===========================================================================
  function computeGridCellRects(imgW, imgH, grid) {
    const rx = grid.x * imgW;
    const ry = grid.y * imgH;
    const rw = grid.w * imgW;
    const rh = grid.h * imgH;
    const stepW = rw / grid.cols;
    const stepH = rh / grid.rows;
    const padX = stepW * (grid.gap * 0.5);
    const padY = stepH * (grid.gap * 0.5);

    const rects = [];
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        rects.push({
          row: r,
          col: c,
          cx: rx + c * stepW + padX,
          cy: ry + r * stepH + padY,
          cw: Math.max(12, stepW - padX * 2),
          ch: Math.max(12, stepH - padY * 2),
        });
      }
    }
    return rects;
  }

  function syncCurrentFrameToStaging() {
    if (!currentCells.length || capturePageIndex <= 0) return;
    const frameTotals = new Map();
    for (const cell of currentCells) {
      if (cell.isEmpty || !cell.matchedItemId) continue;
      const cnt = Math.max(0, Math.floor(Number(cell.count) || 0));
      const prev = frameTotals.get(cell.matchedItemId);
      frameTotals.set(cell.matchedItemId, {
        count: (prev ? prev.count : 0) + cnt,
        thumbUrl: prev?.thumbUrl || cell.thumbUrl,
      });
    }
    pageContributions.set(capturePageIndex, frameTotals);
    rebuildStagedItemsFromPages();
  }

  function rebuildStagedItemsFromPages() {
    const prevOverrides = new Map();
    for (const [itemId, entry] of stagedItems.entries()) {
      prevOverrides.set(itemId, {
        include: entry.include,
        manualCount: entry.manualCount,
      });
    }

    const nextMap = new Map();
    const sortedPages = Array.from(pageContributions.keys()).sort((a, b) => a - b);

    for (const pIdx of sortedPages) {
      const fMap = pageContributions.get(pIdx);
      if (!fMap) continue;
      for (const [itemId, info] of fMap.entries()) {
        const existing = nextMap.get(itemId);
        const nextCount =
          mergePolicy === 'accumulate_all' && existing ? existing.count + info.count : info.count;
        const saved = prevOverrides.get(itemId);
        nextMap.set(itemId, {
          itemId,
          count: saved?.manualCount !== undefined ? saved.manualCount : nextCount,
          manualCount: saved?.manualCount,
          include: saved ? saved.include : true,
          thumbUrl: info.thumbUrl || existing?.thumbUrl || '',
          lastPageIdx: pIdx,
        });
      }
    }
    stagedItems = nextMap;
  }

  function reMatchCurrentCells() {
    for (const cell of currentCells) {
      if (cell.isEmpty) continue;
      if (cell.manualBoundItemId) {
        cell.matchedItemId = cell.manualBoundItemId;
        cell.matchScore = 1;
        cell.matchSource = 'manual';
        continue;
      }
      const m = matchCellVisualSignature(cell.sig);
      cell.matchedItemId = m.matchedItemId;
      cell.suggestedItemId = m.suggestedItemId;
      cell.matchScore = m.score;
      cell.matchSource = m.source;
    }
    syncCurrentFrameToStaging();
  }

  async function runScanOnCurrentFrame({ isNewPage = false, autoDetectGrid = false } = {}) {
    if (!sourceCanvas) return;
    const myToken = ++scanJobToken;
    if (isNewPage || capturePageIndex === 0) {
      capturePageIndex++;
    }

    const sCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    const imgW = sourceCanvas.width;
    const imgH = sourceCanvas.height;
    const rgba = sCtx.getImageData(0, 0, imgW, imgH).data;

    let bg = [45, 52, 66];
    if (autoDetectGrid) {
      const roiArg = activePresetMode === 'window' ? getActiveGrid() : null;
      const det = detectPeriodicGridFromImageData(rgba, imgW, imgH, roiArg);
      bg = det.bg;
      setActiveGrid({
        x: det.x,
        y: det.y,
        w: det.w,
        h: det.h,
        cols: det.cols,
        rows: det.rows,
        gap: 0,
      });
    } else {
      bg = estimateBackgroundRgb(rgba, imgW, imgH);
    }

    const grid = getActiveGrid();
    const rects = computeGridCellRects(imgW, imgH, grid);
    const nextCells = [];
    const unresolvedIndices = [];

    for (let idx = 0; idx < rects.length; idx++) {
      const r = rects[idx];
      const analysis = analyzeCellFromImageData(
        sourceCanvas,
        rgba,
        imgW,
        imgH,
        r.cx,
        r.cy,
        r.cw,
        r.ch,
        bg
      );
      const cellId = `cell_p${capturePageIndex}_${r.row}_${r.col}`;

      if (analysis.isEmpty) {
        nextCells.push({
          cellId,
          pageIdx: capturePageIndex,
          row: r.row,
          col: r.col,
          isEmpty: true,
          sig: analysis.sig,
          thumbUrl: '',
          digitThumbUrl: '',
          matchedItemId: null,
          suggestedItemId: null,
          matchScore: 0,
          matchSource: 'empty',
          count: 0,
        });
      } else {
        let m = matchCellVisualSignature(analysis.sig);
        if (!m.matchedItemId) {
          const lblMatch = matchCellOfflineCjkLabel(rgba, imgW, imgH, r.cx, r.cy, r.cw, r.ch, bg);
          if (lblMatch && lblMatch.score >= 0.58) {
            m = {
              matchedItemId: lblMatch.itemId,
              suggestedItemId: null,
              score: lblMatch.score,
              source: 'cjk-ocr',
            };
            // Auto-learn visual signature so future pages recognize at 99% speed
            saveIconSignatureToState(lblMatch.itemId, analysis.sig);
          } else if (lblMatch && lblMatch.score >= 0.48 && !m.suggestedItemId) {
            m = {
              ...m,
              suggestedItemId: lblMatch.itemId,
              score: lblMatch.score,
            };
          }
        }
        const digitRes = recognizeCellStackDigits(sourceCanvas, r.cx, r.cy, r.cw, r.ch);
        const cellObj = {
          cellId,
          pageIdx: capturePageIndex,
          row: r.row,
          col: r.col,
          isEmpty: false,
          sig: analysis.sig,
          thumbUrl: analysis.thumbUrl,
          digitThumbUrl: digitRes.digitThumbUrl,
          matchedItemId: m.matchedItemId,
          suggestedItemId: m.suggestedItemId,
          matchScore: m.score,
          matchSource: m.source,
          count: digitRes.count,
        };
        if (!m.matchedItemId) {
          unresolvedIndices.push(idx);
        }
        nextCells.push(cellObj);
      }
    }

    currentCells = nextCells;
    syncCurrentFrameToStaging();
    drawPreviewCanvas();
    renderScannerModalBody();

    // Only attempt external Tesseract CDN fallback if custom user-created items still remain unresolved
    if (unresolvedIndices.length > 0) {
      await runBatchedChineseFallbackOcr(unresolvedIndices, rects, bg, myToken);
      if (myToken !== scanJobToken) return;
      syncCurrentFrameToStaging();
      drawPreviewCanvas();
      renderScannerModalBody();
    }

    const nonEmpty = currentCells.filter((c) => !c.isEmpty);
    const autoMatched = nonEmpty.filter((c) => c.matchedItemId).length;
    setStatusBanner(
      `第 ${capturePageIndex} 頁自動辨識完成（${grid.cols}×${grid.rows} 網格）：偵測 ${
        nonEmpty.length
      } 項材料，系統自動認出 ${autoMatched} / ${nonEmpty.length} 項！`,
      autoMatched === nonEmpty.length ? 'emerald' : 'amber'
    );
  }

  // ===========================================================================
  // 9. Input Sources: Image / Clipboard / PC Window Stream / Real-Style Demo
  // ===========================================================================
  function loadSourceFromDrawable(drawable, width, height, modeHint = 'crop') {
    activePresetMode = modeHint;
    sourceCanvas = createCanvas(width, height);
    sourceCanvas.getContext('2d').drawImage(drawable, 0, 0, width, height);
    hasCapturedFrame = true;
    runScanOnCurrentFrame({ isNewPage: true, autoDetectGrid: true });
  }

  function handleImageBlob(blob) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      // Wide 16:9 full screen (>1280px and aspect >= 1.65) vs cropped inventory screenshot (like 1024x526)
      const isFullGameWindow =
        img.naturalWidth >= 1280 &&
        img.naturalHeight >= 700 &&
        img.naturalWidth / Math.max(1, img.naturalHeight) >= 1.65;
      loadSourceFromDrawable(
        img,
        img.naturalWidth,
        img.naturalHeight,
        isFullGameWindow ? 'window' : 'crop'
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      toast('圖片讀取失敗，請改用 PNG / JPG 截圖', 'rose');
    };
    img.src = url;
  }

  function handleFileInputChange(inputEl) {
    const file = inputEl?.files?.[0];
    if (file) {
      handleImageBlob(file);
      inputEl.value = '';
    }
  }

  async function startPcWindowStream() {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      toast('此瀏覽器不支援視窗擷取，請改用 Win+Shift+S 後 Ctrl+V 貼上截圖', 'rose');
      return;
    }
    try {
      stopPcWindowStream(false);
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'never' },
        audio: false,
      });
      mediaStream = stream;
      activePresetMode = 'window';

      if (!videoEl) {
        videoEl = document.createElement('video');
        videoEl.muted = true;
        videoEl.playsInline = true;
      }
      videoEl.srcObject = stream;
      await videoEl.play();

      const liveMount = document.getElementById('ocrLiveVideoWrap');
      const liveVideoDom = document.getElementById('ocrLiveVideo');
      if (liveVideoDom) {
        liveVideoDom.srcObject = stream;
        liveVideoDom.play().catch(() => {});
      }
      if (liveMount) liveMount.classList.remove('hidden');

      const [track] = stream.getVideoTracks();
      if (track) track.addEventListener('ended', () => stopPcWindowStream(true));

      updateStreamToolbarUI();
      toast('已綁定遊戲視窗，捲動倉庫後點「擷取當前頁」即可自動辨識', 'emerald');
      setTimeout(() => {
        if (mediaStream) captureFromLiveStream();
      }, 180);
    } catch (err) {
      if (err?.name !== 'NotAllowedError') {
        toast('無法啟動視窗擷取：' + (err?.message || '權限遭拒'), 'rose');
      }
    }
  }

  function captureFromLiveStream() {
    if (!mediaStream || !videoEl || !videoEl.videoWidth) {
      toast('請先點擊「綁定遊戲視窗」或貼上截圖', 'amber');
      return;
    }
    loadSourceFromDrawable(videoEl, videoEl.videoWidth, videoEl.videoHeight, 'window');
  }

  function stopPcWindowStream(notify = true) {
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    if (videoEl) videoEl.srcObject = null;
    const liveVideoDom = document.getElementById('ocrLiveVideo');
    if (liveVideoDom) liveVideoDom.srcObject = null;
    const liveMount = document.getElementById('ocrLiveVideoWrap');
    if (liveMount) liveMount.classList.add('hidden');
    updateStreamToolbarUI();
    if (notify) toast('已停止遊戲視窗串流', 'slate');
  }

  function autoDetectGridBox() {
    if (!sourceCanvas) return;
    runScanOnCurrentFrame({ isNewPage: false, autoDetectGrid: true });
    toast('已重新自動偵測網格並完成辨識', 'sky');
  }

  function autoFitFullImageGrid() {
    if (!sourceCanvas) return;
    activePresetMode = 'crop';
    runScanOnCurrentFrame({ isNewPage: false, autoDetectGrid: true });
  }

  // ===========================================================================
  // 10. Interactive Canvas ROI Overlay + Controls + Staging Commit
  // ===========================================================================
  function drawPreviewCanvas() {
    const canvas = document.getElementById('ocrPreviewCanvas');
    const emptyHint = document.getElementById('ocrCanvasEmptyHint');
    if (!canvas) return;

    if (!sourceCanvas || !hasCapturedFrame) {
      canvas.classList.add('hidden');
      if (emptyHint) emptyHint.classList.remove('hidden');
      return;
    }

    canvas.classList.remove('hidden');
    if (emptyHint) emptyHint.classList.add('hidden');

    const maxDisplayW = 560;
    const scale = Math.min(1, maxDisplayW / Math.max(1, sourceCanvas.width));
    const dw = Math.max(160, Math.round(sourceCanvas.width * scale));
    const dh = Math.max(110, Math.round(sourceCanvas.height * scale));
    if (canvas.width !== dw || canvas.height !== dh) {
      canvas.width = dw;
      canvas.height = dh;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, dw, dh);
    ctx.drawImage(sourceCanvas, 0, 0, dw, dh);

    const grid = getActiveGrid();
    const rx = grid.x * dw;
    const ry = grid.y * dh;
    const rw = grid.w * dw;
    const rh = grid.h * dh;

    ctx.fillStyle = 'rgba(5, 9, 16, 0.38)';
    ctx.fillRect(0, 0, dw, ry);
    ctx.fillRect(0, ry + rh, dw, dh - (ry + rh));
    ctx.fillRect(0, ry, rx, rh);
    ctx.fillRect(rx + rw, ry, dw - (rx + rw), rh);

    const rects = computeGridCellRects(dw, dh, grid);
    rects.forEach((r, idx) => {
      const cell = currentCells[idx];
      if (cell?.isEmpty) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
      } else if (cell?.matchedItemId) {
        ctx.strokeStyle = '#2ED584';
        ctx.lineWidth = 1.75;
      } else {
        ctx.strokeStyle = '#F5B227';
        ctx.lineWidth = 1.75;
      }
      ctx.strokeRect(r.cx, r.cy, r.cw, r.ch);
    });

    ctx.strokeStyle = '#66F0AC';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, ry, rw, rh);

    const handles = [
      [rx, ry],
      [rx + rw, ry],
      [rx, ry + rh],
      [rx + rw, ry + rh],
    ];
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#0B1019';
    ctx.lineWidth = 1.5;
    for (const [hx, hy] of handles) {
      ctx.fillRect(hx - 4, hy - 4, 8, 8);
      ctx.strokeRect(hx - 4, hy - 4, 8, 8);
    }
  }

  function bindPreviewCanvasPointerEvents() {
    const canvas = document.getElementById('ocrPreviewCanvas');
    if (!canvas || canvas.dataset.boundDrag === '1') return;
    canvas.dataset.boundDrag = '1';

    const getNormPos = (ev) => {
      const rect = canvas.getBoundingClientRect();
      return {
        nx: clamp((ev.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
        ny: clamp((ev.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
      };
    };

    canvas.addEventListener('pointerdown', (ev) => {
      if (!hasCapturedFrame) return;
      const { nx, ny } = getNormPos(ev);
      const g = getActiveGrid();
      const tolX = 14 / Math.max(120, canvas.clientWidth);
      const tolY = 14 / Math.max(90, canvas.clientHeight);

      let mode = 'draw';
      if (Math.abs(nx - g.x) <= tolX && Math.abs(ny - g.y) <= tolY) mode = 'nw';
      else if (Math.abs(nx - (g.x + g.w)) <= tolX && Math.abs(ny - g.y) <= tolY) mode = 'ne';
      else if (Math.abs(nx - g.x) <= tolX && Math.abs(ny - (g.y + g.h)) <= tolY) mode = 'sw';
      else if (Math.abs(nx - (g.x + g.w)) <= tolX && Math.abs(ny - (g.y + g.h)) <= tolY) mode = 'se';
      else if (nx >= g.x && nx <= g.x + g.w && ny >= g.y && ny <= g.y + g.h) mode = 'move';

      dragState = { mode, startNx: nx, startNy: ny, orig: { ...g }, moved: false };
      canvas.setPointerCapture?.(ev.pointerId);
      ev.preventDefault();
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!dragState) return;
      const { nx, ny } = getNormPos(ev);
      const dx = nx - dragState.startNx;
      const dy = ny - dragState.startNy;
      if (Math.abs(dx) > 0.003 || Math.abs(dy) > 0.003) dragState.moved = true;
      const o = dragState.orig;

      if (dragState.mode === 'move') {
        setActiveGrid({ x: clamp(o.x + dx, 0, 1 - o.w), y: clamp(o.y + dy, 0, 1 - o.h) });
      } else if (dragState.mode === 'se') {
        setActiveGrid({ w: clamp(o.w + dx, 0.1, 1 - o.x), h: clamp(o.h + dy, 0.1, 1 - o.y) });
      } else if (dragState.mode === 'nw') {
        const newX = clamp(o.x + dx, 0, o.x + o.w - 0.1);
        const newY = clamp(o.y + dy, 0, o.y + o.h - 0.1);
        setActiveGrid({ x: newX, y: newY, w: o.x + o.w - newX, h: o.y + o.h - newY });
      } else if (dragState.mode === 'ne') {
        const newY = clamp(o.y + dy, 0, o.y + o.h - 0.1);
        setActiveGrid({ y: newY, w: clamp(o.w + dx, 0.1, 1 - o.x), h: o.y + o.h - newY });
      } else if (dragState.mode === 'sw') {
        const newX = clamp(o.x + dx, 0, o.x + o.w - 0.1);
        setActiveGrid({ x: newX, w: o.x + o.w - newX, h: clamp(o.h + dy, 0.1, 1 - o.y) });
      } else if (dragState.mode === 'draw' && dragState.moved) {
        const x0 = Math.min(dragState.startNx, nx);
        const y0 = Math.min(dragState.startNy, ny);
        const w0 = Math.max(0.1, Math.abs(nx - dragState.startNx));
        const h0 = Math.max(0.1, Math.abs(ny - dragState.startNy));
        setActiveGrid({ x: x0, y: y0, w: Math.min(w0, 1 - x0), h: Math.min(h0, 1 - y0) });
      }
      drawPreviewCanvas();
    });

    const finishDrag = (ev) => {
      if (!dragState) return;
      const wasMoved = dragState.moved;
      dragState = null;
      canvas.releasePointerCapture?.(ev.pointerId);
      if (wasMoved) {
        syncGridControlsUI();
        runScanOnCurrentFrame({ isNewPage: false, autoDetectGrid: activePresetMode === 'window' });
      }
    };
    canvas.addEventListener('pointerup', finishDrag);
    canvas.addEventListener('pointercancel', finishDrag);
  }

  function adjustGridSetting(field, deltaOrVal, isDirect = false) {
    const g = getActiveGrid();
    if (field === 'cols' || field === 'rows') {
      const next = isDirect ? Number(deltaOrVal) : g[field] + Number(deltaOrVal);
      setActiveGrid({ [field]: Math.round(clamp(next, 1, field === 'cols' ? 14 : 12)) });
    } else if (field === 'gap') {
      setActiveGrid({ gap: clamp(Number(deltaOrVal) / 100, 0, 0.16) });
    }
    syncGridControlsUI();
    drawPreviewCanvas();
    if (hasCapturedFrame) {
      runScanOnCurrentFrame({ isNewPage: false, autoDetectGrid: false });
    }
  }

  function openBindPicker(cellId) {
    activeBindCellId = activeBindCellId === cellId ? null : cellId;
    bindSearchQuery = '';
    renderScannerModalBody();
    if (activeBindCellId) {
      requestAnimationFrame(() => {
        const inp = document.getElementById(`bindSearch_${activeBindCellId}`);
        if (inp) inp.focus();
      });
    }
  }

  function updateBindSearch(val, cellId) {
    bindSearchQuery = val || '';
    const listEl = document.getElementById(`bindCandidateList_${cellId}`);
    if (listEl) listEl.innerHTML = renderBindCandidatesHtml(cellId, bindSearchQuery);
  }

  function bindCellToItem(cellId, itemId) {
    const cell = currentCells.find((c) => c.cellId === cellId);
    const item = getItemById(itemId);
    if (!cell || !item) return;

    cell.manualBoundItemId = itemId;
    cell.matchedItemId = itemId;
    cell.suggestedItemId = null;
    cell.matchScore = 1;
    cell.matchSource = 'manual';

    saveIconSignatureToState(itemId, cell.sig);

    let extraMatched = 0;
    for (const other of currentCells) {
      if (other.cellId === cellId || other.isEmpty || other.matchedItemId) continue;
      const sc = scoreSignaturePair(cell.sig, other.sig);
      if (sc >= 0.85) {
        other.matchedItemId = itemId;
        other.suggestedItemId = null;
        other.matchScore = sc;
        other.matchSource = 'memory';
        extraMatched++;
      }
    }

    activeBindCellId = null;
    bindSearchQuery = '';
    syncCurrentFrameToStaging();
    drawPreviewCanvas();
    renderScannerModalBody();
    toast(
      `已校正並記憶「${item.name}」！${extraMatched > 0 ? `（同步認出本頁另外 ${extraMatched} 格）` : '之後將自動辨識'}`,
      'emerald'
    );
  }

  function unbindCell(cellId) {
    const cell = currentCells.find((c) => c.cellId === cellId);
    if (!cell) return;
    delete cell.manualBoundItemId;
    cell.matchedItemId = null;
    activeBindCellId = cellId;
    bindSearchQuery = '';
    syncCurrentFrameToStaging();
    drawPreviewCanvas();
    renderScannerModalBody();
  }

  function updateCellCount(cellId, rawVal) {
    const cell = currentCells.find((c) => c.cellId === cellId);
    if (!cell) return;
    cell.count = Math.max(0, Math.floor(Number(rawVal) || 0));
    if (cell.matchedItemId && stagedItems.has(cell.matchedItemId)) {
      delete stagedItems.get(cell.matchedItemId).manualCount;
    }
    syncCurrentFrameToStaging();
    renderStagingDiffSection();
  }

  function updateStagedCount(itemId, rawVal) {
    const entry = stagedItems.get(itemId);
    if (!entry) return;
    const safe = Math.max(0, Math.floor(Number(rawVal) || 0));
    entry.count = safe;
    entry.manualCount = safe;
    renderStagingDiffSection();
  }

  function toggleStagedInclude(itemId, checked) {
    const entry = stagedItems.get(itemId);
    if (!entry) return;
    entry.include = Boolean(checked);
    renderStagingDiffSection();
  }

  function setTargetLocation(locKey) {
    targetLocation = locKey || 'shared';
    renderStagingDiffSection();
  }

  function setMergePolicy(policy) {
    mergePolicy = policy === 'accumulate_all' ? 'accumulate_all' : 'frame_sum_page_latest';
    rebuildStagedItemsFromPages();
    renderStagingDiffSection();
  }

  function clearStagingSession() {
    currentCells = [];
    stagedItems.clear();
    pageContributions.clear();
    capturePageIndex = 0;
    hasCapturedFrame = false;
    sourceCanvas = null;
    activeBindCellId = null;
    drawPreviewCanvas();
    renderScannerModalBody();
    setStatusBanner('已清空本次掃描暫存（內建 98 項預訓練圖鑑與自訂記憶皆保留）', 'slate');
  }

  function commitStagedToInventory() {
    const st = getHubState();
    if (!st) return;
    const toCommit = Array.from(stagedItems.values()).filter((e) => e.include);
    if (!toCommit.length) {
      toast('目前尚無勾選要寫入的材料項目', 'amber');
      return;
    }

    if (!st.inventory) st.inventory = { shared: {}, chars: {} };
    let targetBag = null;
    if (targetLocation === 'shared') {
      if (!st.inventory.shared) st.inventory.shared = {};
      targetBag = st.inventory.shared;
    } else {
      if (!st.inventory.chars) st.inventory.chars = {};
      if (!st.inventory.chars[targetLocation]) st.inventory.chars[targetLocation] = {};
      targetBag = st.inventory.chars[targetLocation];
    }

    let changedCount = 0;
    for (const entry of toCommit) {
      const safeVal = Math.max(0, Math.floor(Number(entry.count) || 0));
      const prevVal = Number(targetBag[entry.itemId] || 0);
      if (prevVal !== safeVal) changedCount++;
      if (safeVal === 0) delete targetBag[entry.itemId];
      else targetBag[entry.itemId] = safeVal;
    }

    window.MabiSync?.saveState?.('OCR 批次寫入倉庫庫存');
    window.DashboardApp?.renderInventoryView?.();

    const locLabel =
      targetLocation === 'shared'
        ? '公用保管箱'
        : st.characters?.find((c) => c.id === targetLocation)?.name || '角色背包';

    toast(`已寫入「${locLabel}」共 ${toCommit.length} 項材料（更新 ${changedCount} 項差異）！`, 'emerald');
    window.closeModal?.('ocrScannerModal');
  }

  // ===========================================================================
  // 11. Modal Rendering & Mounting
  // ===========================================================================
  function setStatusBanner(text, tone = 'slate') {
    const el = document.getElementById('ocrStatusBanner');
    if (!el) return;
    const toneClassMap = {
      emerald: 'px-tone-primary',
      amber: 'px-tone-gold',
      sky: 'px-tone-info',
      rose: 'px-tone-danger',
      slate: 'px-slot text-ink-sub',
    };
    el.className = `px-2.5 py-1.5 text-xs font-bold flex items-center justify-between gap-2 ${
      tone === 'slate' ? toneClassMap.slate : `px-badge ${toneClassMap[tone] || 'px-tone-info'}`
    }`;
    el.textContent = text;
  }

  function updateStreamToolbarUI() {
    const btnStart = document.getElementById('btnOcrStartStream');
    const btnSnap = document.getElementById('btnOcrSnapStream');
    const btnStop = document.getElementById('btnOcrStopStream');
    const active = Boolean(mediaStream);
    if (btnStart) btnStart.classList.toggle('hidden', active);
    if (btnSnap) btnSnap.classList.toggle('hidden', !active);
    if (btnStop) btnStop.classList.toggle('hidden', !active);
  }

  function syncGridControlsUI() {
    const g = getActiveGrid();
    const colsEl = document.getElementById('ocrGridColsInput');
    const rowsEl = document.getElementById('ocrGridRowsInput');
    const gapEl = document.getElementById('ocrGridGapInput');
    const gapLbl = document.getElementById('ocrGridGapLabel');
    if (colsEl) colsEl.value = String(g.cols);
    if (rowsEl) rowsEl.value = String(g.rows);
    if (gapEl) gapEl.value = String(Math.round(g.gap * 100));
    if (gapLbl) gapLbl.textContent = `${Math.round(g.gap * 100)}%`;
  }

  function renderBindCandidatesHtml(cellId, query) {
    const items = getCatalogItems();
    const kw = String(query || '').trim().toLowerCase();
    let filtered = items;
    if (kw) {
      filtered = items
        .map((it, idx) => {
          const nameLower = String(it.name || '').toLowerCase();
          const catLower = String(it.category || '').toLowerCase();
          let rank = 99;
          if (nameLower === kw) rank = 0;
          else if (nameLower.startsWith(kw)) rank = 1;
          else if (nameLower.includes(kw)) rank = 2;
          else if (catLower.includes(kw)) rank = 3;
          return { it, rank, len: nameLower.length, idx };
        })
        .filter((x) => x.rank < 99)
        .sort((a, b) => a.rank - b.rank || a.len - b.len || a.idx - b.idx)
        .map((x) => x.it);
    }
    filtered = filtered.slice(0, 24);

    if (!filtered.length) {
      return `<div class="p-2 text-[11px] text-ink-muted text-center">找不到符合「${escapeHtml(
        query
      )}」的材料（可先至「＋ 物品」新增）</div>`;
    }

    return filtered
      .map(
        (it) => `
        <button type="button" onclick="MabiInventoryScanner.bindCellToItem('${cellId}', '${it.id}')" class="w-full px-2 py-1.5 text-left text-xs font-bold hover:bg-elevated flex items-center justify-between gap-1.5 border-b border-line last:border-b-0">
          <span class="truncate inline-flex items-center gap-1.5">${renderScannerItemIcon(it, 'w-4 h-4')}<span>${escapeHtml(it.name)}</span></span>
          <span class="text-[10px] text-ink-muted shrink-0">${escapeHtml(it.category || '')}</span>
        </button>
      `
      )
      .join('');
  }

  function getMatchSourceLabel(src, pct) {
    if (src === 'manual') return '✓ 手動校正';
    if (src === 'memory') return `✓ 自訂記憶 ${pct}%`;
    if (src === 'cjk-ocr') return `文字辨識 ${pct}%`;
    return `自動辨識 ${pct}%`;
  }

  function renderCellsListSection() {
    const container = document.getElementById('ocrCellsListArea');
    const summaryEl = document.getElementById('ocrCellsSummaryBadge');
    if (!container) return;

    const visibleCells = showEmptySlots ? currentCells : currentCells.filter((c) => !c.isEmpty);
    const nonEmptyCount = currentCells.filter((c) => !c.isEmpty).length;
    const matchedCount = currentCells.filter((c) => !c.isEmpty && c.matchedItemId).length;

    if (summaryEl) {
      summaryEl.textContent = hasCapturedFrame
        ? `第 ${capturePageIndex} 頁：自動認出 ${matchedCount} / ${nonEmptyCount} 格`
        : '尚無擷取畫面';
    }

    if (!hasCapturedFrame) {
      const pretrainedCount =
        window.MabiOcrPretrained?.PRETRAINED_ITEM_SIGNATURES?.length || 98;
      container.innerHTML = `
        <div class="p-5 text-center text-xs text-ink-muted space-y-2">
          <div class="font-bold text-ink-sub">內建 ${pretrainedCount} 項實機材料預訓練圖鑑 ＋ 繁中名稱自動 OCR</div>
          <div>直接 <kbd class="px-1.5 py-0.5 px-slot font-mono">Win+Shift+S</kbd> 框選保管箱材料後按 <kbd class="px-1.5 py-0.5 px-slot font-mono">Ctrl+V</kbd> 貼上，或點「綁定遊戲視窗」即可<strong>免手動綁定、全自動認出材料與數量</strong>！</div>
        </div>
      `;
      return;
    }

    if (!visibleCells.length) {
      container.innerHTML = `
        <div class="p-4 text-center text-xs text-ink-muted">
          此範圍未偵測到材料格子（若是擷取全螢幕遊戲視窗，請拖曳左側綠框框住右側倉庫材料區）
        </div>
      `;
      return;
    }

    container.innerHTML = visibleCells
      .map((cell) => {
        if (cell.isEmpty) {
          return `
            <div class="p-2 px-slot opacity-60 flex items-center justify-between gap-2 text-xs">
              <span class="text-ink-muted font-mono">[${cell.row + 1}-${cell.col + 1}] 空格（自動略過）</span>
            </div>
          `;
        }

        const matchedItem = cell.matchedItemId ? getItemById(cell.matchedItemId) : null;
        const suggestedItem =
          !matchedItem && cell.suggestedItemId ? getItemById(cell.suggestedItemId) : null;
        const isPickerOpen = activeBindCellId === cell.cellId;
        const pct = Math.round((cell.matchScore || 0) * 100);

        return `
          <div class="p-2 ${matchedItem ? 'px-card px-card-active' : 'px-slot'} space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0 flex-1">
                ${
                  cell.thumbUrl
                    ? `<img src="${cell.thumbUrl}" alt="格 ${cell.row + 1}-${cell.col + 1}" class="w-10 h-12 border-2 border-line-strong shrink-0 object-cover bg-surface-alt" />`
                    : ''
                }
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[10px] font-mono text-ink-muted">[${cell.row + 1}-${cell.col + 1}]</span>
                    ${
                      matchedItem
                        ? `<span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-primary font-bold">${getMatchSourceLabel(
                            cell.matchSource,
                            pct
                          )}</span>
                           <span class="text-xs font-extrabold text-ink truncate inline-flex items-center gap-1.5">${renderScannerItemIcon(matchedItem, 'w-4 h-4')}<span>${escapeHtml(matchedItem.name)}</span></span>
                           <button type="button" onclick="MabiInventoryScanner.unbindCell('${
                             cell.cellId
                           }')" class="text-[10px] font-bold text-ink-muted hover:underline">校正</button>`
                        : `<span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-gold font-bold">新物品待指定</span>
                           <button type="button" onclick="MabiInventoryScanner.openBindPicker('${
                             cell.cellId
                           }')" class="px-btn ${
                            isPickerOpen ? 'px-btn-neutral' : 'px-btn-gold'
                          } px-2 py-0.5 text-[11px] font-extrabold">
                             ${isPickerOpen ? '收合選單' : '指定材料（記憶後自動認出）'}
                           </button>`
                    }
                  </div>
                  ${
                    suggestedItem
                      ? `<div class="mt-1 flex items-center gap-1.5 text-[11px]">
                           <span class="text-ink-sub">疑似：<strong>${escapeHtml(
                             suggestedItem.name
                           )}</strong> (${pct}%)</span>
                           <button type="button" onclick="MabiInventoryScanner.bindCellToItem('${
                             cell.cellId
                           }', '${
                          suggestedItem.id
                        }')" class="px-btn px-btn-primary-soft px-1.5 py-0.5 text-[10px] font-bold">確認套用</button>
                         </div>`
                      : ''
                  }
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                ${
                  cell.digitThumbUrl
                    ? `<img src="${cell.digitThumbUrl}" alt="OCR 數字切片" title="黑邊白字堆疊數二值化切片" class="h-6 max-w-[56px] border border-line object-contain bg-white" />`
                    : `<span class="text-[10px] text-ink-muted font-mono">單個</span>`
                }
                <input
                  type="number"
                  min="0"
                  aria-label="格 ${cell.row + 1}-${cell.col + 1} 數量"
                  value="${cell.count}"
                  onchange="MabiInventoryScanner.updateCellCount('${cell.cellId}', this.value)"
                  class="w-16 text-center py-1 text-xs font-mono font-extrabold px-input"
                />
              </div>
            </div>

            ${
              isPickerOpen
                ? `
              <div class="p-2 px-window space-y-1.5">
                <input
                  type="text"
                  id="bindSearch_${cell.cellId}"
                  aria-label="搜尋要指定的材料名稱"
                  placeholder="輸入材料名快搜（例：生皮、鐵錠、木材+）..."
                  oninput="MabiInventoryScanner.updateBindSearch(this.value, '${cell.cellId}')"
                  class="w-full px-2.5 py-1 text-xs px-input"
                />
                <div id="bindCandidateList_${cell.cellId}" class="max-h-36 overflow-y-auto border border-line bg-surface">
                  ${renderBindCandidatesHtml(cell.cellId, bindSearchQuery)}
                </div>
              </div>
            `
                : ''
            }
          </div>
        `;
      })
      .join('');
  }

  function renderStagingDiffSection() {
    const locSelect = document.getElementById('ocrTargetLocSelect');
    const policySelect = document.getElementById('ocrMergePolicySelect');
    const diffArea = document.getElementById('ocrStagingDiffArea');
    const commitBtn = document.getElementById('btnOcrCommitInventory');
    const sigCountEl = document.getElementById('ocrSigMemoryCount');
    const st = getHubState();
    if (!st) return;

    if (locSelect) {
      const locs = [
        { key: 'shared', label: '公用保管箱（全帳號共用）' },
        ...(st.characters || []).map((c) => ({
          key: c.id,
          label: `${c.name} (${c.tag})`,
        })),
      ];
      if (targetLocation !== 'shared' && !locs.some((l) => l.key === targetLocation)) {
        targetLocation = 'shared';
      }
      locSelect.innerHTML = locs
        .map(
          (l) =>
            `<option value="${l.key}" ${l.key === targetLocation ? 'selected' : ''}>${escapeHtml(
              l.label
            )}</option>`
        )
        .join('');
    }

    if (policySelect) policySelect.value = mergePolicy;

    const pretrainedCnt = getCatalogItems().length || 205;
    const customCnt = Array.isArray(st.iconSignatures) ? st.iconSignatures.length : 0;
    if (sigCountEl) {
      sigCountEl.textContent = `圖鑑 ${pretrainedCnt} ＋ 自訂 ${customCnt}`;
    }

    const entries = Array.from(stagedItems.values());
    const includedCount = entries.filter((e) => e.include).length;

    if (commitBtn) {
      commitBtn.disabled = includedCount === 0;
      commitBtn.textContent =
        includedCount > 0
          ? `確認寫入倉庫 (${includedCount} 項)`
          : '確認寫入倉庫（貼上或擷取畫面後自動匯入）';
    }

    if (!diffArea) return;
    if (!entries.length) {
      diffArea.innerHTML = `
        <div class="p-3 text-center text-xs text-ink-muted">
          貼上截圖或擷取遊戲視窗後，系統自動認出的所有材料與庫存增減將直接列於此處供一鍵寫入
        </div>
      `;
      return;
    }

    diffArea.innerHTML = entries
      .map((entry) => {
        const item = getItemById(entry.itemId);
        if (!item) return '';
        const oldVal = getExistingCount(targetLocation, entry.itemId);
        const newVal = Math.max(0, Math.floor(Number(entry.count) || 0));
        const delta = newVal - oldVal;
        const deltaStr = delta > 0 ? `+${delta}` : delta === 0 ? '±0' : String(delta);
        const deltaClass =
          delta > 0 ? 'text-mana-ink' : delta < 0 ? 'text-ruby-ink' : 'text-ink-muted';

        return `
          <div class="px-2.5 py-1.5 px-row-item flex flex-wrap items-center justify-between gap-2 text-xs">
            <label class="inline-flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
              <input
                type="checkbox"
                ${entry.include ? 'checked' : ''}
                onchange="MabiInventoryScanner.toggleStagedInclude('${entry.itemId}', this.checked)"
                class="px-check shrink-0"
              />
              ${
                entry.thumbUrl
                  ? `<img src="${entry.thumbUrl}" alt="" class="w-7 h-8 border border-line object-cover shrink-0" />`
                  : ''
              }
              <span class="font-extrabold truncate inline-flex items-center gap-1.5">${renderScannerItemIcon(item, 'w-5 h-5')}<span>${escapeHtml(
          item.name
        )}</span></span>
              <span class="text-[10px] font-mono text-ink-muted shrink-0">P${entry.lastPageIdx}</span>
            </label>

            <div class="flex items-center gap-2 shrink-0 font-mono">
              <span class="text-ink-muted">原 ${oldVal} →</span>
              <input
                type="number"
                min="0"
                aria-label="${escapeHtml(item.name)} 入庫數量"
                value="${newVal}"
                onchange="MabiInventoryScanner.updateStagedCount('${entry.itemId}', this.value)"
                class="w-16 text-center py-0.5 text-xs font-mono font-extrabold px-input"
              />
              <span class="font-extrabold min-w-[44px] text-right ${deltaClass}">(${deltaStr})</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderSignatureManagerSection() {
    const wrap = document.getElementById('ocrSigManagerDrawer');
    if (!wrap) return;
    wrap.classList.toggle('hidden', !showSignatureManager);
    if (!showSignatureManager) return;

    const st = getHubState();
    const sigs = Array.isArray(st?.iconSignatures) ? st.iconSignatures : [];
    const visualCnt = window.MabiOcrPretrained?.PRETRAINED_ITEM_SIGNATURES?.length || 98;
    const labelCnt = getCatalogItems().length || 205;

    wrap.innerHTML = `
      <div class="flex items-center justify-between pb-1.5 border-b border-line text-xs">
        <span class="font-extrabold">預訓練庫：${visualCnt} 項實機圖示 ＋ 全套 ${labelCnt} 項繁中字模｜自訂學習記憶：${
      sigs.length
    } 筆</span>
        <button type="button" onclick="MabiInventoryScanner.toggleSignatureManager()" class="text-[11px] font-bold text-ink-muted hover:underline">收合</button>
      </div>
      ${
        sigs.length === 0
          ? `<div class="p-2 text-xs text-ink-muted">目前尚無額外自訂記憶（內建全套 ${labelCnt} 項官方材料已自動生效；遇到新辨識或手動校正項目時將自動加入此處加速下次比對）</div>`
          : `<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pt-1.5">
              ${sigs
                .map((s) => {
                  const item = getItemById(s.itemId);
                  return `
                    <div class="px-2 py-1 px-slot flex items-center justify-between gap-1.5 text-xs">
                      <div class="flex items-center gap-1.5 min-w-0">
                        ${
                          s.thumb
                            ? `<img src="${s.thumb}" alt="" class="w-6 h-7 border border-line object-cover shrink-0" />`
                            : ''
                        }
                        <span class="font-bold truncate inline-flex items-center gap-1">${item ? `${renderScannerItemIcon(item, 'w-4 h-4')}<span>${escapeHtml(item.name)}</span>` : escapeHtml(s.itemId)}</span>
                      </div>
                      <button type="button" onclick="MabiInventoryScanner.removeIconSignature('${
                        s.id
                      }')" class="px-btn px-btn-neutral px-1.5 py-0.5 text-[10px] text-ruby-ink shrink-0" title="刪除此自訂記憶">✕</button>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    `;
  }

  function toggleEmptySlots(flag) {
    showEmptySlots = Boolean(flag);
    renderCellsListSection();
  }

  function toggleSignatureManager() {
    showSignatureManager = !showSignatureManager;
    renderSignatureManagerSection();
  }

  function renderScannerModalBody() {
    syncGridControlsUI();
    updateStreamToolbarUI();
    renderCellsListSection();
    renderStagingDiffSection();
    renderSignatureManagerSection();
  }

  function ensureScannerModalMounted() {
    let modal = document.getElementById('ocrScannerModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ocrScannerModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'ocrScannerModalTitle');
    modal.className =
      'hidden fixed inset-0 z-50 px-modal-backdrop flex items-center justify-center p-2 sm:p-3';

    modal.innerHTML = `
      <div class="px-modal-shell w-full max-w-5xl max-h-[92vh] flex flex-col">
        <div class="px-3.5 py-2.5 px-modal-header flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <h3 id="ocrScannerModalTitle" class="text-sm sm:text-base font-extrabold truncate">倉庫實機畫面全自動辨識入庫</h3>
            <span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-primary font-bold shrink-0">實機預訓練 OCR</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" id="ocrSigMemoryCount" onclick="MabiInventoryScanner.toggleSignatureManager()" class="px-btn px-btn-neutral px-2.5 py-1 text-[11px] font-bold" title="檢視預訓練圖鑑與自訂學習記憶">
              圖鑑 210 ＋ 自訂 0
            </button>
            <button type="button" onclick="MabiInventoryScanner.closeScannerModal()" aria-label="關閉倉庫辨識視窗" class="px-btn px-btn-neutral w-8 h-8 font-bold">✕</button>
          </div>
        </div>

        <div class="p-3 overflow-y-auto space-y-3">
          <div id="ocrSigManagerDrawer" class="hidden p-2.5 px-window space-y-1"></div>

          <div class="p-2.5 px-slot flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" id="btnOcrStartStream" onclick="MabiInventoryScanner.startPcWindowStream()" class="px-btn px-btn-primary px-3 py-1.5 text-xs font-extrabold">
                綁定遊戲視窗 (PC 雙螢幕連拍)
              </button>
              <button type="button" id="btnOcrSnapStream" onclick="MabiInventoryScanner.captureFromLiveStream()" class="hidden px-btn px-btn-gold px-3.5 py-1.5 text-xs font-extrabold">
                擷取當前頁並自動辨識
              </button>
              <button type="button" id="btnOcrStopStream" onclick="MabiInventoryScanner.stopPcWindowStream(true)" class="hidden px-btn px-btn-danger px-2.5 py-1.5 text-xs font-bold">
                停止串流
              </button>

              <label class="px-btn px-btn-info px-3 py-1.5 text-xs font-bold cursor-pointer">
                上傳實機截圖
                <input type="file" id="ocrFileInput" accept="image/*" onchange="MabiInventoryScanner.handleFileInputChange(this)" class="hidden" />
              </label>
              <span class="text-[11px] text-ink-sub font-bold px-1.5">或直接按 <kbd class="px-1.5 py-0.5 px-window font-mono text-[10px]">Ctrl+V</kbd> 貼上 <kbd class="px-1.5 py-0.5 px-window font-mono text-[10px]">Win+Shift+S</kbd> 截圖</span>
            </div>
            <button type="button" id="btnOcrRealDemo" onclick="MabiInventoryScanner.loadRealLayoutDemoPage()" class="px-btn px-btn-neutral px-2.5 py-1 text-[11px] font-bold shrink-0" title="載入 7 欄無邊框實機排版範例體驗全自動網格與名稱數字辨識">
              試玩 7 欄自動辨識
            </button>
          </div>

          <div id="ocrStatusBanner" class="px-2.5 py-1.5 text-xs font-bold px-slot text-ink-sub">
            已內建台服實機材料圖示＋文字雙重特徵與黑邊白字字模，貼上保管箱截圖即自動偵測 7 欄網格並直接認出名稱與數量。
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <!-- Left: Live Monitor + Auto-Detected Grid Overlay -->
            <div class="lg:col-span-5 px-window p-2.5 space-y-2.5 flex flex-col">
              <div id="ocrLiveVideoWrap" class="hidden p-2 px-slot space-y-1.5">
                <div class="flex items-center justify-between text-[11px] font-bold">
                  <span class="text-mana-ink inline-flex items-center gap-1.5"><span class="px-led bg-mana"></span><span>遊戲視窗即時預覽（捲動好倉庫再點擷取）</span></span>
                  <button type="button" onclick="MabiInventoryScanner.captureFromLiveStream()" class="px-btn px-btn-gold px-2 py-0.5 text-[11px] font-extrabold">拍這頁</button>
                </div>
                <video id="ocrLiveVideo" muted playsinline class="w-full max-h-36 object-contain bg-black border border-line"></video>
              </div>

              <div id="ocrDropZone" class="relative flex items-center justify-center min-h-[190px] bg-surface-alt border-2 border-dashed border-line p-1.5 overflow-hidden">
                <canvas id="ocrPreviewCanvas" class="hidden max-w-full h-auto cursor-crosshair select-none touch-none"></canvas>
                <div id="ocrCanvasEmptyHint" class="text-center p-4 space-y-1.5 text-xs text-ink-muted">
                  <div class="text-xs font-mono font-extrabold px-2 py-1 px-badge px-tone-info inline-block">CTRL + V</div>
                  <div class="font-extrabold text-ink-sub">在此處按 Ctrl+V 貼上保管箱截圖</div>
                  <div class="text-[11px]">（自動偵測 7 欄／任意子截圖列數，免手動對格線、免逐一綁定）</div>
                </div>
              </div>

              <div class="p-2 px-slot space-y-2 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-1.5">
                  <span class="font-extrabold text-ink-sub">自動網格（亦支援手動微調）</span>
                  <div class="flex items-center gap-1">
                    <button type="button" onclick="MabiInventoryScanner.autoFitFullImageGrid()" class="px-btn px-btn-neutral px-2 py-0.5 text-[11px]">全圖重掃</button>
                    <button type="button" onclick="MabiInventoryScanner.autoDetectGridBox()" class="px-btn px-btn-neutral px-2 py-0.5 text-[11px]">自動偵測</button>
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-2 items-center">
                  <div>
                    <label for="ocrGridColsInput" class="text-[11px] text-ink-muted font-bold block mb-0.5">欄數 (橫)</label>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('cols', -1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">-</button>
                      <input type="number" id="ocrGridColsInput" min="1" max="14" value="7" onchange="MabiInventoryScanner.adjustGridSetting('cols', this.value, true)" class="w-full text-center py-0.5 text-xs font-mono font-bold px-input" />
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('cols', 1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">+</button>
                    </div>
                  </div>
                  <div>
                    <label for="ocrGridRowsInput" class="text-[11px] text-ink-muted font-bold block mb-0.5">列數 (直)</label>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('rows', -1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">-</button>
                      <input type="number" id="ocrGridRowsInput" min="1" max="12" value="3" onchange="MabiInventoryScanner.adjustGridSetting('rows', this.value, true)" class="w-full text-center py-0.5 text-xs font-mono font-bold px-input" />
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('rows', 1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">+</button>
                    </div>
                  </div>
                  <div>
                    <div class="flex justify-between text-[11px] text-ink-muted font-bold mb-0.5">
                      <label for="ocrGridGapInput">格距</label>
                      <span id="ocrGridGapLabel" class="font-mono">0%</span>
                    </div>
                    <input type="range" id="ocrGridGapInput" min="0" max="14" value="0" onchange="MabiInventoryScanner.adjustGridSetting('gap', this.value, true)" class="w-full px-range" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: Auto-Recognized Cells -->
            <div class="lg:col-span-7 px-window p-2.5 flex flex-col space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line pb-1.5">
                <div class="flex items-center gap-2">
                  <h4 class="text-xs sm:text-sm font-extrabold">本頁自動辨識結果</h4>
                  <span id="ocrCellsSummaryBadge" class="text-[11px] font-mono font-bold px-2 py-0.5 px-badge px-tone-info">尚無擷取畫面</span>
                </div>
                <label class="inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer select-none">
                  <input type="checkbox" id="chkOcrShowEmpty" onchange="MabiInventoryScanner.toggleEmptySlots(this.checked)" class="px-check" />
                  <span>顯示空格</span>
                </label>
              </div>

              <div id="ocrCellsListArea" class="space-y-1.5 max-h-[320px] overflow-y-auto pr-0.5"></div>
            </div>
          </div>

          <!-- Bottom: Staging Diff Preview -->
          <div class="px-window p-3 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line pb-2">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-xs sm:text-sm font-extrabold">入庫差異預覽（確認無誤一鍵寫入）</h4>
                <select id="ocrTargetLocSelect" aria-label="寫入目標倉庫" onchange="MabiInventoryScanner.setTargetLocation(this.value)" class="px-2.5 py-1 text-xs font-bold px-input"></select>
                <select id="ocrMergePolicySelect" aria-label="跨頁合併策略" onchange="MabiInventoryScanner.setMergePolicy(this.value)" class="px-2.5 py-1 text-xs px-input">
                  <option value="frame_sum_page_latest">翻頁重疊防呆：同頁多組相加・跨頁取最新值（預設）</option>
                  <option value="accumulate_all">跨頁全部累加（無重疊分頁時使用）</option>
                </select>
              </div>
              <button type="button" onclick="MabiInventoryScanner.clearStagingSession()" class="px-btn px-btn-neutral px-2.5 py-1 text-xs">
                清空本次暫存
              </button>
            </div>

            <div id="ocrStagingDiffArea" class="max-h-48 overflow-y-auto space-y-1 pr-0.5"></div>

            <div class="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button type="button" onclick="MabiInventoryScanner.closeScannerModal()" class="px-btn px-btn-neutral px-3.5 py-1.5 text-xs">關閉</button>
              <button type="button" id="btnOcrCommitInventory" onclick="MabiInventoryScanner.commitStagedToInventory()" disabled class="px-btn px-btn-primary px-4 py-1.5 text-xs sm:text-sm font-extrabold disabled:opacity-50">
                確認寫入倉庫
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    bindPreviewCanvasPointerEvents();

    const dropZone = document.getElementById('ocrDropZone');
    if (dropZone && !dropZone.dataset.boundDrop) {
      dropZone.dataset.boundDrop = '1';
      dropZone.addEventListener('dragover', (e) => e.preventDefault());
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith('image/')) handleImageBlob(file);
      });
    }
    return modal;
  }

  function openScannerModal(preferredTarget = null) {
    ensureScannerModalMounted();
    if (preferredTarget) targetLocation = preferredTarget;
    renderScannerModalBody();
    drawPreviewCanvas();
    window.openModal?.('ocrScannerModal');
  }

  function closeScannerModal() {
    window.closeModal?.('ocrScannerModal');
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('paste', (ev) => {
      const items = ev.clipboardData?.items;
      if (!items) return;
      let imgBlob = null;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith('image/')) {
          imgBlob = items[i].getAsFile();
          break;
        }
      }
      if (!imgBlob) return;

      const modal = document.getElementById('ocrScannerModal');
      const isModalOpen = modal && !modal.classList.contains('hidden');
      const invSection = document.getElementById('viewInventory');
      const isInvTabVisible = invSection && !invSection.classList.contains('hidden');

      if (!isModalOpen && !isInvTabVisible) return;
      ev.preventDefault();
      if (!isModalOpen) openScannerModal('shared');
      handleImageBlob(imgBlob);
    });
  }

  let decodedLabelTemplates = null;

  function getDecodedLabelTemplates() {
    if (decodedLabelTemplates) return decodedLabelTemplates;
    const raw = window.MabiOcrPretrained?.PRETRAINED_LABEL_TEMPLATES || [];
    if (!raw.length) return null;
    decodedLabelTemplates = raw.map((t) => {
      const vec = new Uint8Array(320);
      const g = t.g || '';
      for (let k = 0; k < 320; k++) {
        vec[k] = parseInt(g[k], 16) || 0;
      }
      return { itemId: t.itemId, lw: t.lw, two: Boolean(t.two), vec };
    });
    return decodedLabelTemplates;
  }

  /**
   * 100% Offline Zero-CDN Traditional Chinese Item Label Matcher covering ALL 205 official TW items!
   * Matches tight-cropped 32x10 foreground CJK text density against pre-baked NotoSansCJK-Regular templates.
   */
  function matchCellOfflineCjkLabel(rgba, imgW, imgH, cx, cy, sx, sy, bg) {
    const templates = getDecodedLabelTemplates();
    if (!templates) return null;

    const lx0 = Math.max(0, Math.round(cx + sx * 0.04));
    const lx1 = Math.min(imgW, Math.round(cx + sx * 0.96));
    const ly0 = Math.max(0, Math.round(cy + sy * 0.63));
    const ly1 = Math.min(imgH, Math.round(cy + sy * 0.97));
    const subW = lx1 - lx0;
    const subH = ly1 - ly0;
    if (subW < 8 || subH < 6) return null;

    const bgLum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];
    const rawG = new Float32Array(subW * subH);
    let xmin = subW;
    let xmax = -1;
    let ymin = subH;
    let ymax = -1;
    const activeVals = [];

    for (let yy = 0; yy < subH; yy++) {
      const py = ly0 + yy;
      for (let xx = 0; xx < subW; xx++) {
        const idx = (py * imgW + (lx0 + xx)) * 4;
        const v = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2] - bgLum;
        if (v >= 26) {
          rawG[yy * subW + xx] = v;
          activeVals.push(v);
          if (xx < xmin) xmin = xx;
          if (xx > xmax) xmax = xx;
          if (yy < ymin) ymin = yy;
          if (yy > ymax) ymax = yy;
        }
      }
    }

    if (xmax < xmin + 4 || ymax < ymin + 4 || activeVals.length < 14) return null;
    activeVals.sort((a, b) => a - b);
    const p85 = Math.max(1, activeVals[Math.floor(activeVals.length * 0.85)]);
    const bw = xmax - xmin + 1;
    const bh = ymax - ymin + 1;
    const qLw = bw / sx;
    const qTwo = bh > sy * 0.15;

    const qVec = new Uint8Array(320);
    for (let gy = 0; gy < 10; gy++) {
      const y0 = (gy * bh) / 10;
      const y1 = Math.max(y0 + 0.8, ((gy + 1) * bh) / 10);
      for (let gx = 0; gx < 32; gx++) {
        const x0 = (gx * bw) / 32;
        const x1 = Math.max(x0 + 0.8, ((gx + 1) * bw) / 32);
        let s = 0;
        let c = 0;
        for (let yy = Math.floor(y0); yy < Math.min(bh, Math.ceil(y1)); yy++) {
          for (let xx = Math.floor(x0); xx < Math.min(bw, Math.ceil(x1)); xx++) {
            s += Math.min(1, rawG[(ymin + yy) * subW + (xmin + xx)] / p85);
            c++;
          }
        }
        qVec[gy * 32 + gx] = clamp(Math.round((s / Math.max(1, c)) * 15), 0, 15);
      }
    }

    let best = null;
    for (const t of templates) {
      if (t.two !== qTwo) continue;
      const lwDiff = Math.abs(t.lw - qLw);
      if (lwDiff > 0.095) continue;
      let diffSum = 0;
      for (let k = 0; k < 320; k++) {
        diffSum += Math.abs(qVec[k] - t.vec[k]);
      }
      const mad = diffSum / (320 * 15);
      const score = 1 - mad * 1.8 - lwDiff * 2.4;
      if (!best || score > best.score) {
        best = { itemId: t.itemId, score: clamp(score, 0, 1) };
      }
    }
    return best;
  }

  /**
   * Synthesizes a 7x2 borderless floating Mabinogi Mobile storage screenshot (1024x366)
   * with dark-outlined white stack digits and Traditional Chinese item labels underneath
   * (testing 10 unseen items outside the 98 visual icon bank via the 205-item offline CJK label engine).
   */
  function loadRealLayoutDemoPage() {
    const W = 1024;
    const H = 366;
    const cols = 7;
    const rows = 2;
    const sx = W / cols;
    const sy = H / rows;
    const c = createCanvas(W, H);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#2D3545';
    ctx.fillRect(0, 0, W, H);

    const demoSlots = [
      { label: '強化秘藥乳化劑', count: 14, c1: '#4AA3DF', c2: '#BEE8FF', shape: 'bottle' },
      { label: '生命的魔力石', count: 28, c1: '#2CB67D', c2: '#A7F3D0', shape: 'gem', uncommon: true },
      { label: '馬鈴薯', count: 95, c1: '#B5834B', c2: '#E7C396', shape: 'orb' },
      { label: '洋蔥', count: 60, c1: '#C97A40', c2: '#F6C28B', shape: 'orb' },
      { label: '雞蛋', count: 120, c1: '#E8D5B7', c2: '#FFF9F0', shape: 'orb' },
      { label: '牛奶', count: 45, c1: '#D8E6F3', c2: '#FFFFFF', shape: 'bottle' },
      { label: '炒蔬菜', count: 16, c1: '#5E9E47', c2: '#C7F2A7', shape: 'plate' },
      { label: '分解的裝備零件', count: 350, c1: '#738296', c2: '#CBD5E1', shape: 'gear' },
      { label: '鍊金術碎屑', count: 180, c1: '#8B5CF6', c2: '#DDD6FE', shape: 'gem' },
      { label: '小麥', count: 72, c1: '#D4A037', c2: '#FDE68A', shape: 'orb' },
      null,
      null,
      null,
      null,
    ];

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const slot = demoSlots[r * cols + col];
        if (!slot) continue;
        const x0 = col * sx;
        const y0 = r * sy;
        const icx = x0 + sx * 0.5;
        const icy = y0 + sy * 0.31;

        if (slot.uncommon) {
          ctx.fillStyle = '#143824';
          ctx.fillRect(x0 + 22, y0 + 10, sx - 44, 98);
          ctx.strokeStyle = '#36B368';
          ctx.lineWidth = 3;
          ctx.strokeRect(x0 + 22, y0 + 10, sx - 44, 98);
        }

        ctx.fillStyle = slot.c1;
        ctx.beginPath();
        if (slot.shape === 'bottle') {
          ctx.fillRect(icx - 16, icy - 14, 32, 36);
          ctx.fillStyle = slot.c2;
          ctx.fillRect(icx - 9, icy - 26, 18, 12);
        } else if (slot.shape === 'gem') {
          ctx.moveTo(icx, icy - 26);
          ctx.lineTo(icx + 24, icy);
          ctx.lineTo(icx, icy + 24);
          ctx.lineTo(icx - 24, icy);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.arc(icx, icy, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = slot.c2;
          ctx.beginPath();
          ctx.arc(icx - 6, icy - 6, 9, 0, Math.PI * 2);
          ctx.fill();
        }

        // Black-outlined white stack count at bottom-right of icon
        ctx.font = 'bold 23px "Noto Sans TC", "Noto Sans CJK TC", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        const tx = x0 + sx * 0.81;
        const ty = y0 + sy * 0.55;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#0D111A';
        ctx.strokeText(String(slot.count), tx, ty);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(String(slot.count), tx, ty);

        // Real-game CJK label wrapping rule: <= 6 chars single-line, >= 7 chars wraps after 4th char
        ctx.font = '400 20px "Noto Sans CJK TC", "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = slot.uncommon ? '#6EE7A0' : '#BCC6D6';
        const cjkLen = slot.label.replace(/\+/g, '').length;
        if (cjkLen >= 7) {
          ctx.fillText(slot.label.slice(0, 4), icx, y0 + sy * 0.74);
          ctx.fillText(slot.label.slice(4), icx, y0 + sy * 0.86);
        } else {
          ctx.fillText(slot.label, icx, y0 + sy * 0.77);
        }
      }
    }

    loadSourceFromDrawable(c, W, H, 'crop');
  }

  const MabiInventoryScanner = {
    openScannerModal,
    closeScannerModal,
    startPcWindowStream,
    captureFromLiveStream,
    stopPcWindowStream,
    handleFileInputChange,
    handleImageBlob,
    loadSourceFromDrawable,
    loadRealLayoutDemoPage,
    autoFitFullImageGrid,
    autoDetectGridBox,
    adjustGridSetting,
    openBindPicker,
    updateBindSearch,
    bindCellToItem,
    unbindCell,
    updateCellCount,
    updateStagedCount,
    toggleStagedInclude,
    setTargetLocation,
    setMergePolicy,
    clearStagingSession,
    commitStagedToInventory,
    toggleEmptySlots,
    toggleSignatureManager,
    removeIconSignature,
    // Pure algorithms exposed for automated verification
    detectPeriodicGridFromImageData,
    analyzeCellFromImageData,
    scoreSignaturePair,
    matchCellVisualSignature,
    matchCellOfflineCjkLabel,
    recognizeCellStackDigits,
    matchChineseTextToCatalog,
    getStagingSnapshot: () => Array.from(stagedItems.values()),
    getCurrentCells: () => currentCells,
  };

  window.MabiInventoryScanner = MabiInventoryScanner;
  window.openOcrScannerModal = openScannerModal;
})();
