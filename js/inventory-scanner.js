/**
 * Mabinogi Mobile Hub — Warehouse Screen Capture, Icon Memory & Digit OCR Scanner (MVP)
 * Supports:
 *  1) Ctrl+V clipboard screenshot paste & drag-drop / file upload
 *  2) PC live game window capture via navigator.mediaDevices.getDisplayMedia
 *  3) Interactive & persisted ROI grid calibration (columns / rows / gap / auto-fit)
 *  4) Self-learning Icon Feature Memory (128-bit gradient dHash + 4x4 RGB + top-right '+' badge score)
 *     persisted in state.iconSignatures (shared across localStorage & BYO Firebase Cloud Sync)
 *  5) Bottom-right stack count OCR (Tesseract.js v5 lazy worker + instant canvas template digit fallback)
 *  6) Multi-page staging & diff preview before writing to state.inventory
 */
(function () {
  'use strict';

  const GRID_CFG_KEY = 'mabi_ocr_grid_cfg_v1';
  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

  const DEFAULT_GRID_PRESETS = {
    crop: { x: 0.015, y: 0.015, w: 0.97, h: 0.97, cols: 5, rows: 3, gap: 0.04 },
    window: { x: 0.52, y: 0.17, w: 0.43, h: 0.62, cols: 5, rows: 4, gap: 0.04 },
  };

  // Runtime state
  let gridPresets = loadGridPresets();
  let activePresetMode = 'crop'; // 'crop' | 'window'
  let targetLocation = 'shared'; // 'shared' | charId
  let mergePolicy = 'frame_sum_page_latest'; // 'frame_sum_page_latest' | 'accumulate_all'

  // MediaStream & Source Image Canvas
  let mediaStream = null;
  let videoEl = null;
  let sourceCanvas = null; // Offscreen full-res captured frame
  let hasCapturedFrame = false;
  let capturePageIndex = 0;

  // Current frame sliced cells & multi-page session staging
  // cell: { cellId, pageIdx, row, col, isEmpty, sig, thumbUrl, digitThumbUrl, matchedItemId, matchScore, suggestedItemId, count, ocrSource }
  let currentCells = [];
  // stagedMap: Map<itemId, { itemId, count, include, thumbUrl, lastPageIdx }>
  let stagedItems = new Map();
  // active inline search dropdown cellId
  let activeBindCellId = null;
  let bindSearchQuery = '';
  let showEmptySlots = false;
  let showSignatureManager = false;

  // OCR runtime
  let tesseractPromise = null;
  let tesseractWorker = null;
  let isScanning = false;
  let scanJobToken = 0;
  let digitTemplates = null;

  // Pointer drag state on preview canvas
  let dragState = null;

  // ===========================================================================
  // 1. Persistence Helpers for Grid Calibration
  // ===========================================================================
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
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

  function sanitizeGridBox(box, fallback) {
    if (!box || typeof box !== 'object') return { ...fallback };
    const w = clamp(Number(box.w) || fallback.w, 0.08, 1);
    const h = clamp(Number(box.h) || fallback.h, 0.08, 1);
    const x = clamp(Number(box.x) ?? fallback.x, 0, 1 - w);
    const y = clamp(Number(box.y) ?? fallback.y, 0, 1 - h);
    const cols = Math.round(clamp(Number(box.cols) || fallback.cols, 1, 12));
    const rows = Math.round(clamp(Number(box.rows) || fallback.rows, 1, 10));
    const gap = clamp(Number(box.gap) ?? fallback.gap, 0, 0.16);
    return { x, y, w, h, cols, rows, gap };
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
  // 2. Hub State & Item Helpers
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

  function getItemById(itemId) {
    const st = getHubState();
    if (!st || !Array.isArray(st.items)) return null;
    return st.items.find((it) => it.id === itemId) || null;
  }

  function getExistingCount(locKey, itemId) {
    const st = getHubState();
    if (!st?.inventory) return 0;
    if (locKey === 'shared') return Number(st.inventory.shared?.[itemId] || 0);
    return Number(st.inventory.chars?.[locKey]?.[itemId] || 0);
  }

  // ===========================================================================
  // 3. Icon Perceptual Signature (128-bit Gradient dHash + 4x4 RGB + '+' Badge)
  // ===========================================================================
  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  /**
   * Extracts a stack-number-invariant signature from a single inventory slot cell.
   * - Excludes bottom-right stack count region (y > 65%) so x12 and x350 produce identical hashes.
   * - Masks top-right '+' corner (x > 66%, y < 30%) out of main hash and measures it dedicatedly in plusScore.
   */
  function computeCellAnalysis(srcCanvas, cx, cy, cw, ch) {
    const sampleSize = 48;
    const cellCanvas = createCanvas(sampleSize, sampleSize);
    const ctx = cellCanvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, sampleSize, sampleSize);
    const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

    // 1) Empty-slot check in center art box (x: 18%..80%, y: 16%..66%)
    let sumL = 0;
    let sumL2 = 0;
    let gradSum = 0;
    let nCenter = 0;
    const x0 = Math.floor(sampleSize * 0.18);
    const x1 = Math.floor(sampleSize * 0.8);
    const y0 = Math.floor(sampleSize * 0.16);
    const y1 = Math.floor(sampleSize * 0.66);

    const lumAt = (px, py) => {
      const idx = (py * sampleSize + px) * 4;
      return 0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2];
    };

    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const l = lumAt(x, y);
        sumL += l;
        sumL2 += l * l;
        if (x + 1 < x1 && y + 1 < y1) {
          gradSum += Math.abs(l - lumAt(x + 1, y)) + Math.abs(l - lumAt(x, y + 1));
        }
        nCenter++;
      }
    }
    const meanL = nCenter > 0 ? sumL / nCenter : 0;
    const varianceL = nCenter > 0 ? Math.max(0, sumL2 / nCenter - meanL * meanL) : 0;
    const stdL = Math.sqrt(varianceL);
    const meanGrad = nCenter > 0 ? gradSum / nCenter : 0;
    const isEmpty = stdL < 11.5 && meanGrad < 8.5;

    // 2) Top-right '+' corner badge score sampled at high resolution directly from srcCanvas
    //    (Dedicated 24x24 crop of x: 68%..95%, y: 5%..32% prevents thin '+' strokes from washing out!)
    const CS = 24;
    const cornerCanvas = createCanvas(CS, CS);
    const cnrCtx = cornerCanvas.getContext('2d', { willReadFrequently: true });
    cnrCtx.drawImage(
      srcCanvas,
      cx + cw * 0.68,
      cy + ch * 0.05,
      Math.max(4, cw * 0.27),
      Math.max(4, ch * 0.27),
      0,
      0,
      CS,
      CS
    );
    const cnrData = cnrCtx.getImageData(0, 0, CS, CS).data;
    const cornerLums = [];
    for (let y = 2; y < CS - 2; y++) {
      for (let x = 2; x < CS - 2; x++) {
        const idx = (y * CS + x) * 4;
        cornerLums.push(0.299 * cnrData[idx] + 0.587 * cnrData[idx + 1] + 0.114 * cnrData[idx + 2]);
      }
    }
    cornerLums.sort((a, b) => a - b);
    const cornerBg = cornerLums.length ? cornerLums[Math.floor(cornerLums.length * 0.25)] : 0;
    const cornerP98 = cornerLums.length ? cornerLums[Math.floor(cornerLums.length * 0.98)] : 0;
    let brightEdgeHits = 0;
    for (let i = 0; i < cornerLums.length; i++) {
      if (cornerLums[i] > cornerBg + 45 && cornerLums[i] > 110) {
        brightEdgeHits++;
      }
    }
    const contrastNorm = clamp((cornerP98 - cornerBg - 38) / 85, 0, 1);
    const coverageNorm =
      cornerLums.length > 0 ? clamp(brightEdgeHits / cornerLums.length / 0.035, 0, 1) : 0;
    const plusScore = Number((contrastNorm * 0.55 + coverageNorm * 0.45).toFixed(3));

    // Coordinates on 48x48 cellCanvas to mask out of main icon art sampling
    const px0 = Math.floor(sampleSize * 0.68);
    const py1 = Math.floor(sampleSize * 0.32);

    // 3) Estimate dark slot background from inner border ring so foreground icon pixels get 10x weight
    let bgRSum = 0;
    let bgGSum = 0;
    let bgBSum = 0;
    let bgCnt = 0;
    const borderRing = [4, sampleSize - 5];
    for (const by of borderRing) {
      for (let bx = 6; bx < sampleSize - 6; bx += 3) {
        const idx = (by * sampleSize + bx) * 4;
        bgRSum += imgData[idx];
        bgGSum += imgData[idx + 1];
        bgBSum += imgData[idx + 2];
        bgCnt++;
      }
    }
    const bgR = bgCnt > 0 ? bgRSum / bgCnt : 27;
    const bgG = bgCnt > 0 ? bgGSum / bgCnt : 35;
    const bgB = bgCnt > 0 ? bgBSum / bgCnt : 51;

    // 4) Main Icon Art Core Zone (x: 18%..80%, y: 16%..62%, masking top-right '+' corner)
    const ax0 = sampleSize * 0.18;
    const ay0 = sampleSize * 0.16;
    const aw = sampleSize * 0.62;
    const ah = sampleSize * 0.46;

    const sampleArtBox = (gx, gy, gw, gh, foregroundWeighted = false) => {
      const sx0 = Math.max(0, Math.floor(ax0 + gx * aw));
      const sy0 = Math.max(0, Math.floor(ay0 + gy * ah));
      const sx1 = Math.min(sampleSize, Math.ceil(ax0 + (gx + gw) * aw));
      const sy1 = Math.min(sampleSize, Math.ceil(ay0 + (gy + gh) * ah));
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let wSum = 0;
      for (let py = sy0; py < sy1; py++) {
        for (let px = sx0; px < sx1; px++) {
          // Mask out top-right '+' badge overlap so '+' only affects plusScore
          if (px >= px0 && py < py1) continue;
          const idx = (py * sampleSize + px) * 4;
          const pr = imgData[idx];
          const pg = imgData[idx + 1];
          const pb = imgData[idx + 2];
          const fgDist = Math.abs(pr - bgR) + Math.abs(pg - bgG) + Math.abs(pb - bgB);
          const w = foregroundWeighted ? 1 + fgDist * 0.12 : 1;
          rSum += pr * w;
          gSum += pg * w;
          bSum += pb * w;
          wSum += w;
        }
      }
      if (wSum === 0) return { r: meanL, g: meanL, b: meanL, l: meanL };
      const r = rSum / wSum;
      const g = gSum / wSum;
      const b = bSum / wSum;
      return { r, g, b, l: 0.299 * r + 0.587 * g + 0.114 * b };
    };

    // 9x9 luminance grid -> 64-bit horizontal gradient + 64-bit vertical gradient = 128-bit dHash (32 hex chars)
    const lum9 = [];
    for (let gy = 0; gy < 9; gy++) {
      const row = [];
      for (let gx = 0; gx < 9; gx++) {
        row.push(sampleArtBox(gx / 9, gy / 9, 1 / 9, 1 / 9, false).l);
      }
      lum9.push(row);
    }

    const bits = [];
    for (let gy = 0; gy < 8; gy++) {
      for (let gx = 0; gx < 8; gx++) {
        bits.push(lum9[gy][gx] < lum9[gy][gx + 1] ? 1 : 0);
      }
    }
    for (let gy = 0; gy < 8; gy++) {
      for (let gx = 0; gx < 8; gx++) {
        bits.push(lum9[gy][gx] < lum9[gy + 1][gx] ? 1 : 0);
      }
    }
    let dHash = '';
    for (let i = 0; i < 128; i += 4) {
      const nibble = (bits[i] << 3) | (bits[i + 1] << 2) | (bits[i + 2] << 1) | bits[i + 3];
      dHash += nibble.toString(16);
    }

    // 4x4 foreground-weighted RGB grid -> 48 bytes -> 96 hex chars
    let rgb16 = '';
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const c = sampleArtBox(gx / 4, gy / 4, 1 / 4, 1 / 4, true);
        const rHex = clamp(Math.round(c.r), 0, 255).toString(16).padStart(2, '0');
        const gHex = clamp(Math.round(c.g), 0, 255).toString(16).padStart(2, '0');
        const bHex = clamp(Math.round(c.b), 0, 255).toString(16).padStart(2, '0');
        rgb16 += rHex + gHex + bHex;
      }
    }

    // UI thumbnail (40x40) & compact persisted signature thumbnail (28x28)
    const uiThumbCanvas = createCanvas(40, 40);
    uiThumbCanvas.getContext('2d').drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, 40, 40);
    let thumbUrl = '';
    let persistThumb = '';
    try {
      thumbUrl = uiThumbCanvas.toDataURL('image/png');
      const tinyCanvas = createCanvas(28, 28);
      tinyCanvas.getContext('2d').drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, 28, 28);
      persistThumb = tinyCanvas.toDataURL('image/jpeg', 0.74);
    } catch (_) {}

    return {
      isEmpty,
      stdL,
      meanGrad,
      thumbUrl,
      sig: {
        dHash,
        rgb16,
        plusScore,
        thumb: persistThumb,
      },
    };
  }

  const POPCOUNT_NIBBLE = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];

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

  /**
   * Peak-block + Chromaticity (hue/tint) aware 4x4 RGB similarity.
   * Separates same-silhouette items with different material colors (e.g. 鐵錠 blue vs 鋼錠 silver vs 合金鋼錠 orange, or 生皮 vs 皮革).
   */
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
    if (blockDists.length === 0) return 0;
    blockDists.sort((a, b) => b - a);

    const topK = Math.max(1, Math.min(4, Math.ceil(blockDists.length * 0.25)));
    let topSum = 0;
    for (let k = 0; k < topK; k++) topSum += blockDists[k];
    const topMean = topSum / topK / 255;
    const allMean = blockDists.reduce((acc, v) => acc + v, 0) / blockDists.length / 255;
    const effectiveDist = topMean * 0.65 + allMean * 0.35;
    return clamp(1 - effectiveDist * 3.3, 0, 1);
  }

  function scoreSignaturePairDetailed(sigA, sigB) {
    if (!sigA || !sigB || !sigA.dHash || !sigB.dHash) {
      return { score: 0, hashSim: 0, colorSim: 0, plusMatch: false };
    }
    const totalBits = Math.max(64, Math.min(sigA.dHash.length, sigB.dHash.length) * 4);
    const hashSim = clamp(1 - hammingDistanceHex(sigA.dHash, sigB.dHash) / totalBits, 0, 1);
    const colorSim = rgb16Similarity(sigA.rgb16 || '', sigB.rgb16 || '');

    const hasPlusA = Number(sigA.plusScore || 0) >= 0.22;
    const hasPlusB = Number(sigB.plusScore || 0) >= 0.22;
    const plusDiff = Math.abs(Number(sigA.plusScore || 0) - Number(sigB.plusScore || 0));
    let plusPenalty = 0;
    if (hasPlusA !== hasPlusB) {
      plusPenalty = 0.36;
    } else if (plusDiff > 0.18) {
      plusPenalty = (plusDiff - 0.18) * 0.5;
    }

    // Min-gated combination: BOTH silhouette (hashSim) AND material color (colorSim) must agree!
    const minComp = Math.min(hashSim, colorSim);
    const avgComp = hashSim * 0.5 + colorSim * 0.5;
    const score = clamp(minComp * 0.58 + avgComp * 0.42 - plusPenalty, 0, 1);
    return { score, hashSim, colorSim, plusMatch: hasPlusA === hasPlusB };
  }

  function scoreSignaturePair(sigA, sigB) {
    return scoreSignaturePairDetailed(sigA, sigB).score;
  }

  function matchIconSignature(cellSig, signaturesList = null) {
    const st = getHubState();
    const list = Array.isArray(signaturesList)
      ? signaturesList
      : Array.isArray(st?.iconSignatures)
      ? st.iconSignatures
      : [];
    let best = null;
    for (const stored of list) {
      if (!stored?.itemId) continue;
      const det = scoreSignaturePairDetailed(cellSig, stored);
      if (!best || det.score > best.score) {
        best = { itemId: stored.itemId, ...det, sigId: stored.id };
      }
    }
    if (!best) return { matchedItemId: null, suggestedItemId: null, score: 0 };
    if (
      best.plusMatch &&
      best.score >= 0.88 &&
      best.hashSim >= 0.8 &&
      best.colorSim >= 0.8
    ) {
      return { matchedItemId: best.itemId, suggestedItemId: null, score: best.score };
    }
    if (best.plusMatch && best.score >= 0.78 && best.hashSim >= 0.72 && best.colorSim >= 0.72) {
      return { matchedItemId: null, suggestedItemId: best.itemId, score: best.score };
    }
    return { matchedItemId: null, suggestedItemId: null, score: best.score };
  }

  function saveIconSignatureToState(itemId, cellSig) {
    const st = getHubState();
    if (!st || !itemId || !cellSig) return null;
    if (!Array.isArray(st.iconSignatures)) st.iconSignatures = [];

    // Replace existing nearly-identical signature for this itemId, or prepend new (max 3 per itemId)
    const now = Date.now();
    const existingSameIdx = st.iconSignatures.findIndex(
      (s) => s.itemId === itemId && scoreSignaturePair(cellSig, s) >= 0.94
    );
    const entry = {
      id:
        existingSameIdx >= 0
          ? st.iconSignatures[existingSameIdx].id
          : `sig_${itemId}_${now.toString(36)}`,
      itemId,
      dHash: cellSig.dHash,
      rgb16: cellSig.rgb16,
      plusScore: Number(cellSig.plusScore || 0),
      thumb: cellSig.thumb || '',
      updatedAt: now,
    };

    if (existingSameIdx >= 0) {
      st.iconSignatures.splice(existingSameIdx, 1);
    }
    st.iconSignatures.unshift(entry);

    // Keep at most 3 variants for this itemId
    let seenForItem = 0;
    st.iconSignatures = st.iconSignatures.filter((s) => {
      if (s.itemId !== itemId) return true;
      seenForItem++;
      return seenForItem <= 3;
    });

    window.MabiSync?.saveState?.('綁定倉庫圖示記憶');
    return entry;
  }

  function removeIconSignature(sigId) {
    const st = getHubState();
    if (!st || !Array.isArray(st.iconSignatures)) return;
    st.iconSignatures = st.iconSignatures.filter((s) => s.id !== sigId);
    window.MabiSync?.saveState?.('移除倉庫圖示記憶');
    reMatchCurrentCells();
    renderScannerModalBody();
    toast('已移除該筆圖示記憶', 'amber');
  }

  // ===========================================================================
  // 4. Bottom-Right Stack Digit Preprocessing & Dual OCR Engine
  // ===========================================================================
  /**
   * Crops bottom-right stack count zone (x: 24%..95%, y: 63%..95%), isolates white
   * glyphs with dark stroke outlines, filters edge frame noise, and outputs:
   * - hasDigits: boolean (false -> single item stack = 1)
   * - cleanCanvas: black digits on crisp white background for Tesseract & template matcher
   * - boxes: segmented character bounding boxes [{ x0, y0, x1, y1 }]
   */
  function preprocessDigitCrop(srcCanvas, cx, cy, cw, ch) {
    const sx = cx + cw * 0.22;
    const sy = cy + ch * 0.62;
    const sw = Math.max(8, cw * 0.74);
    const sh = Math.max(8, ch * 0.34);

    const targetH = 54;
    const scale = targetH / sh;
    const targetW = Math.max(36, Math.round(sw * scale));

    const rawCanvas = createCanvas(targetW, targetH);
    const rCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
    rCtx.imageSmoothingEnabled = true;
    rCtx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, targetW, targetH);

    const rawData = rCtx.getImageData(0, 0, targetW, targetH).data;
    const lum = new Float32Array(targetW * targetH);
    const sat = new Float32Array(targetW * targetH);
    let maxBright = 0;

    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      const r = rawData[p];
      const g = rawData[p + 1];
      const b = rawData[p + 2];
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      const s = Math.max(r, g, b) - Math.min(r, g, b);
      lum[i] = l;
      sat[i] = s;
      if (s < 75 && l > maxBright) maxBright = l;
    }

    // White stack digits in Mabinogi Mobile have bright neutral interior + dark stroke outline nearby
    const lumThresh = Math.max(168, maxBright - 52);
    const mask = new Uint8Array(targetW * targetH);

    for (let y = 1; y < targetH - 1; y++) {
      for (let x = 1; x < targetW - 1; x++) {
        const idx = y * targetW + x;
        if (lum[idx] < lumThresh || sat[idx] > 85) continue;

        // Require at least one dark outline/background neighbor within 4px radius
        let minNear = 255;
        for (let dy = -4; dy <= 4; dy += 2) {
          const ny = clamp(y + dy, 0, targetH - 1);
          for (let dx = -4; dx <= 4; dx += 2) {
            const nx = clamp(x + dx, 0, targetW - 1);
            const nl = lum[ny * targetW + nx];
            if (nl < minNear) minNear = nl;
          }
        }
        if (lum[idx] - minNear >= 52 && minNear <= 135) {
          mask[idx] = 1;
        }
      }
    }

    // Connected-component filtering to remove tiny specks or long horizontal slot borders
    const visited = new Uint8Array(targetW * targetH);
    const validComponents = [];
    const queue = [];

    for (let y = 0; y < targetH; y++) {
      for (let x = 0; x < targetW; x++) {
        const start = y * targetW + x;
        if (!mask[start] || visited[start]) continue;
        visited[start] = 1;
        queue.length = 0;
        queue.push(start);
        const pixels = [];
        let minX = x;
        let maxX = x;
        let minY = y;
        let maxY = y;

        while (queue.length > 0) {
          const cur = queue.pop();
          pixels.push(cur);
          const cy0 = Math.floor(cur / targetW);
          const cx0 = cur - cy0 * targetW;
          if (cx0 < minX) minX = cx0;
          if (cx0 > maxX) maxX = cx0;
          if (cy0 < minY) minY = cy0;
          if (cy0 > maxY) maxY = cy0;

          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = cx0 + dx;
              const ny = cy0 + dy;
              if (nx < 0 || nx >= targetW || ny < 0 || ny >= targetH) continue;
              const nIdx = ny * targetW + nx;
              if (mask[nIdx] && !visited[nIdx]) {
                visited[nIdx] = 1;
                queue.push(nIdx);
              }
            }
          }
        }

        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        // Valid digit height in 54px crop is ~13..46px, not a flat 2px border line
        if (pixels.length >= 12 && bh >= 12 && bh <= 49 && bw <= targetW * 0.85 && bw / bh <= 1.8) {
          validComponents.push({ minX, maxX, minY, maxY, bw, bh, pixels });
        }
      }
    }

    if (validComponents.length === 0) {
      return {
        hasDigits: false,
        cleanCanvas: rawCanvas,
        digitThumbUrl: '',
        boxes: [],
        cleanMask: null,
        cleanW: 0,
        cleanH: 0,
      };
    }

    // Group horizontally aligned digit components (keep the primary right-aligned digit baseline cluster)
    validComponents.sort((a, b) => a.minX - b.minX);
    const medianCy =
      validComponents
        .map((c) => (c.minY + c.maxY) / 2)
        .sort((a, b) => a - b)[Math.floor(validComponents.length / 2)];
    const lineComps = validComponents.filter(
      (c) => Math.abs((c.minY + c.maxY) / 2 - medianCy) <= 14
    );

    if (lineComps.length === 0) {
      return {
        hasDigits: false,
        cleanCanvas: rawCanvas,
        digitThumbUrl: '',
        boxes: [],
        cleanMask: null,
        cleanW: 0,
        cleanH: 0,
      };
    }

    // Merge touching/split vertical pieces or split wide merged two-digit blobs
    const pad = 12;
    let gx0 = targetW;
    let gy0 = targetH;
    let gx1 = 0;
    let gy1 = 0;
    const filteredMask = new Uint8Array(targetW * targetH);
    for (const comp of lineComps) {
      if (comp.minX < gx0) gx0 = comp.minX;
      if (comp.minY < gy0) gy0 = comp.minY;
      if (comp.maxX > gx1) gx1 = comp.maxX;
      if (comp.maxY > gy1) gy1 = comp.maxY;
      for (const p of comp.pixels) filteredMask[p] = 1;
    }

    const cleanW = gx1 - gx0 + 1 + pad * 2;
    const cleanH = gy1 - gy0 + 1 + pad * 2;
    const cleanCanvas = createCanvas(cleanW, cleanH);
    const cCtx = cleanCanvas.getContext('2d', { willReadFrequently: true });
    cCtx.fillStyle = '#FFFFFF';
    cCtx.fillRect(0, 0, cleanW, cleanH);
    const outImg = cCtx.getImageData(0, 0, cleanW, cleanH);
    const outData = outImg.data;

    for (let y = gy0; y <= gy1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        if (filteredMask[y * targetW + x]) {
          const ox = x - gx0 + pad;
          const oy = y - gy0 + pad;
          const oIdx = (oy * cleanW + ox) * 4;
          outData[oIdx] = 0;
          outData[oIdx + 1] = 0;
          outData[oIdx + 2] = 0;
          outData[oIdx + 3] = 255;
        }
      }
    }
    cCtx.putImageData(outImg, 0, 0);

    // Build character boxes (splitting any merged 2-digit blob if width > 1.05 * height)
    const boxes = [];
    for (const comp of lineComps) {
      const ratio = comp.bw / Math.max(1, comp.bh);
      if (ratio > 1.08) {
        const splitCount = Math.min(4, Math.max(2, Math.round(ratio / 0.65)));
        const step = comp.bw / splitCount;
        for (let k = 0; k < splitCount; k++) {
          boxes.push({
            minX: Math.round(comp.minX + k * step),
            maxX: Math.round(comp.minX + (k + 1) * step - 1),
            minY: comp.minY,
            maxY: comp.maxY,
          });
        }
      } else {
        boxes.push({
          minX: comp.minX,
          maxX: comp.maxX,
          minY: comp.minY,
          maxY: comp.maxY,
        });
      }
    }

    let digitThumbUrl = '';
    try {
      digitThumbUrl = cleanCanvas.toDataURL('image/png');
    } catch (_) {}

    return {
      hasDigits: true,
      cleanCanvas,
      digitThumbUrl,
      boxes,
      cleanMask: filteredMask,
      maskW: targetW,
      maskH: targetH,
    };
  }

  /**
   * Built-in fast canvas font template digit recognizer (0-9).
   * Works 100% offline / zero-latency and serves as instant fallback or single-digit verifier.
   */
  function ensureDigitTemplates() {
    if (digitTemplates) return digitTemplates;
    const TW = 14;
    const TH = 20;
    const fonts = [
      'bold 26px "JetBrains Mono", monospace',
      'bold 26px "Chakra Petch", sans-serif',
      'bold 26px Arial, sans-serif',
    ];
    const templates = [];

    for (let d = 0; d <= 9; d++) {
      for (const fontSpec of fonts) {
        const tmp = createCanvas(36, 36);
        const ctx = tmp.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, 36, 36);
        ctx.fillStyle = '#FFF';
        ctx.font = fontSpec;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(d), 18, 19);

        const data = ctx.getImageData(0, 0, 36, 36).data;
        let minX = 36;
        let maxX = 0;
        let minY = 36;
        let maxY = 0;
        const bin = new Uint8Array(36 * 36);
        for (let y = 0; y < 36; y++) {
          for (let x = 0; x < 36; x++) {
            if (data[(y * 36 + x) * 4] > 120) {
              bin[y * 36 + x] = 1;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= minX && maxY >= minY) {
          const grid = resampleBinaryBox(bin, 36, minX, minY, maxX, maxY, TW, TH);
          templates.push({
            digit: d,
            aspect: (maxX - minX + 1) / Math.max(1, maxY - minY + 1),
            grid,
          });
        }
      }
    }
    digitTemplates = { TW, TH, templates };
    return digitTemplates;
  }

  function resampleBinaryBox(mask, stride, minX, minY, maxX, maxY, outW, outH) {
    const bw = Math.max(1, maxX - minX + 1);
    const bh = Math.max(1, maxY - minY + 1);
    const out = new Float32Array(outW * outH);
    for (let oy = 0; oy < outH; oy++) {
      const sy0 = minY + Math.floor((oy * bh) / outH);
      const sy1 = Math.max(sy0 + 1, minY + Math.ceil(((oy + 1) * bh) / outH));
      for (let ox = 0; ox < outW; ox++) {
        const sx0 = minX + Math.floor((ox * bw) / outW);
        const sx1 = Math.max(sx0 + 1, minX + Math.ceil(((ox + 1) * bw) / outW));
        let sum = 0;
        let cnt = 0;
        for (let sy = sy0; sy < sy1; sy++) {
          for (let sx = sx0; sx < sx1; sx++) {
            sum += mask[sy * stride + sx] ? 1 : 0;
            cnt++;
          }
        }
        out[oy * outW + ox] = cnt > 0 ? sum / cnt : 0;
      }
    }
    return out;
  }

  function recognizeDigitsViaTemplates(prep) {
    if (!prep?.hasDigits || !prep.cleanMask || !prep.boxes?.length) return null;
    const { TW, TH, templates } = ensureDigitTemplates();
    if (!templates.length) return null;

    let digitsStr = '';
    for (const box of prep.boxes) {
      const bw = box.maxX - box.minX + 1;
      const bh = box.maxY - box.minY + 1;
      if (bw < 2 || bh < 10) continue;
      const aspect = bw / bh;

      // Very narrow vertical stroke (aspect < 0.34) is almost always digit '1'
      if (aspect < 0.33) {
        digitsStr += '1';
        continue;
      }

      const sample = resampleBinaryBox(
        prep.cleanMask,
        prep.maskW,
        box.minX,
        box.minY,
        box.maxX,
        box.maxY,
        TW,
        TH
      );

      let bestDigit = 0;
      let bestScore = -Infinity;
      for (const tpl of templates) {
        let dot = 0;
        let diff = 0;
        for (let i = 0; i < sample.length; i++) {
          diff += Math.abs(sample[i] - tpl.grid[i]);
          dot += sample[i] * tpl.grid[i];
        }
        const aspectPenalty = Math.abs(aspect - tpl.aspect) * 0.35;
        const score = 1 - diff / sample.length + (dot / sample.length) * 0.25 - aspectPenalty;
        if (score > bestScore) {
          bestScore = score;
          bestDigit = tpl.digit;
        }
      }
      digitsStr += String(bestDigit);
    }

    const parsed = parseInt(digitsStr, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  function loadTesseractWorker() {
    if (tesseractWorker) return Promise.resolve(tesseractWorker);
    if (tesseractPromise) return tesseractPromise;

    tesseractPromise = new Promise((resolve) => {
      const initWorker = async () => {
        try {
          if (!window.Tesseract?.createWorker) {
            resolve(null);
            return;
          }
          const worker = await window.Tesseract.createWorker('eng', 1, {
            logger: () => {},
          });
          await worker.setParameters({
            tessedit_char_whitelist: '0123456789',
            tessedit_pageseg_mode: '7',
          });
          tesseractWorker = worker;
          resolve(worker);
        } catch (err) {
          console.warn('[MabiScanner] Tesseract worker fallback to canvas templates:', err);
          resolve(null);
        }
      };

      if (window.Tesseract?.createWorker) {
        initWorker();
        return;
      }

      if (typeof document === 'undefined') {
        resolve(null);
        return;
      }

      const existing = document.querySelector('script[data-mabi-tesseract="1"]');
      if (existing) {
        existing.addEventListener('load', initWorker, { once: true });
        existing.addEventListener('error', () => resolve(null), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = TESSERACT_CDN;
      script.async = true;
      script.dataset.mabiTesseract = '1';
      const timeoutId = setTimeout(() => resolve(null), 6500);
      script.onload = () => {
        clearTimeout(timeoutId);
        initWorker();
      };
      script.onerror = () => {
        clearTimeout(timeoutId);
        resolve(null);
      };
      document.head.appendChild(script);
    });

    return tesseractPromise;
  }

  async function recognizeCellCount(prep, worker) {
    if (!prep.hasDigits) {
      return { count: 1, source: 'single' };
    }
    const templateGuess = recognizeDigitsViaTemplates(prep);

    if (worker) {
      try {
        const res = await worker.recognize(prep.cleanCanvas);
        const rawDigits = String(res?.data?.text || '').replace(/[^0-9]/g, '');
        const parsed = parseInt(rawDigits, 10);
        if (Number.isFinite(parsed) && parsed > 0 && parsed <= 999999) {
          return { count: parsed, source: 'tesseract' };
        }
      } catch (_) {}
    }

    if (templateGuess && templateGuess > 0) {
      return { count: templateGuess, source: 'template' };
    }
    return { count: 1, source: 'fallback' };
  }

  // ===========================================================================
  // 5. Grid Slicing, Matching & Staging Pipeline
  // ===========================================================================
  function computeGridCellRects(imgW, imgH, grid) {
    const rx = grid.x * imgW;
    const ry = grid.y * imgH;
    const rw = grid.w * imgW;
    const rh = grid.h * imgH;
    const cellStepW = rw / grid.cols;
    const cellStepH = rh / grid.rows;
    const padX = cellStepW * (grid.gap * 0.5);
    const padY = cellStepH * (grid.gap * 0.5);

    const rects = [];
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        rects.push({
          row: r,
          col: c,
          cx: rx + c * cellStepW + padX,
          cy: ry + r * cellStepH + padY,
          cw: Math.max(8, cellStepW - padX * 2),
          ch: Math.max(8, cellStepH - padY * 2),
        });
      }
    }
    return rects;
  }

  function autoFitFullImageGrid() {
    if (!sourceCanvas) return;
    const grid = getActiveGrid();
    const aspect = sourceCanvas.height / Math.max(1, sourceCanvas.width);
    const estRows = clamp(Math.round(aspect * grid.cols), 1, 10);
    setActiveGrid({
      x: 0.015,
      y: 0.015,
      w: 0.97,
      h: 0.97,
      rows: estRows,
    });
    drawPreviewCanvas();
    runScanOnCurrentFrame({ isNewPage: false });
  }

  /**
   * Smart grid detector: finds active non-uniform content bounding box or snaps to
   * full-crop vs right-side game storage panel based on image aspect ratio & edge energy.
   */
  function autoDetectGridBox() {
    if (!sourceCanvas) return;
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const ratio = w / Math.max(1, h);

    // Sample 80x60 edge energy map to locate high-detail slot grid cluster
    const sw = 80;
    const sh = 60;
    const tmp = createCanvas(sw, sh);
    const ctx = tmp.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(sourceCanvas, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;

    // If aspect ratio looks like a cropped grid (not 16:9 full screen), fit tight margins
    if (ratio < 1.52 || h < 520) {
      let minX = sw;
      let maxX = 0;
      let minY = sh;
      let maxY = 0;
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          const i = (y * sw + x) * 4;
          const ir = (y * sw + x + 1) * 4;
          const id = ((y + 1) * sw + x) * 4;
          const g =
            Math.abs(data[i] - data[ir]) +
            Math.abs(data[i + 1] - data[ir + 1]) +
            Math.abs(data[i] - data[id]);
          if (g > 32) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX - minX > sw * 0.35 && maxY - minY > sh * 0.35) {
        const nx = clamp(minX / sw - 0.015, 0, 0.4);
        const ny = clamp(minY / sh - 0.015, 0, 0.4);
        const nw = clamp((maxX - minX) / sw + 0.03, 0.4, 1 - nx);
        const nh = clamp((maxY - minY) / sh + 0.03, 0.4, 1 - ny);
        const cols = getActiveGrid().cols || 5;
        const estRows = clamp(Math.round(((nh * h) / Math.max(1, nw * w)) * cols), 1, 10);
        setActiveGrid({ x: nx, y: ny, w: nw, h: nh, cols, rows: estRows });
      } else {
        autoFitFullImageGrid();
        return;
      }
    } else {
      // Full 16:9 PC game window: storage/backpack panel sits on the right half
      setActiveGrid({ ...DEFAULT_GRID_PRESETS.window });
    }

    drawPreviewCanvas();
    runScanOnCurrentFrame({ isNewPage: false });
    toast('已自動對齊網格範圍（亦可直接拖曳綠框四角微調）', 'sky');
  }

  function reMatchCurrentCells() {
    for (const cell of currentCells) {
      if (cell.isEmpty) continue;
      if (cell.manualBoundItemId) {
        cell.matchedItemId = cell.manualBoundItemId;
        cell.matchScore = 1;
        cell.suggestedItemId = null;
        continue;
      }
      const m = matchIconSignature(cell.sig);
      cell.matchedItemId = m.matchedItemId;
      cell.suggestedItemId = m.suggestedItemId;
      cell.matchScore = m.score;
    }
    syncCurrentFrameToStaging();
  }

  /**
   * Merges matched cells from the current frame into the multi-page `stagedItems` Map.
   * - Within the SAME frame (same pageIdx), multiple stacks of the same itemId are SUMMED
   *   (e.g. 2 stacks of 生皮 x100 + x35 visible at once = 135).
   * - Across DIFFERENT frames (scrolled page 1 -> page 2):
   *   - 'frame_sum_page_latest' (default): latest page's frame total overwrites older page's count for that item
   *     so overlapping scroll rows are never double-counted!
   *   - 'accumulate_all': sums across distinct pages (tracked via per-page contributions so re-editing a cell on current page doesn't double-add!).
   */
  const pageContributions = new Map(); // Map<pageIdx, Map<itemId, { count, thumbUrl }>>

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
          mergePolicy === 'accumulate_all' && existing
            ? existing.count + info.count
            : info.count;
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

  async function runScanOnCurrentFrame({ isNewPage = false } = {}) {
    if (!sourceCanvas) return;
    const myToken = ++scanJobToken;
    if (isNewPage || capturePageIndex === 0) {
      capturePageIndex++;
    }

    isScanning = true;
    setStatusBanner('🔍 正在切格與比對圖示特徵記憶...', 'sky');

    const grid = getActiveGrid();
    const rects = computeGridCellRects(sourceCanvas.width, sourceCanvas.height, grid);
    const preps = [];
    const nextCells = [];

    for (let idx = 0; idx < rects.length; idx++) {
      const r = rects[idx];
      const analysis = computeCellAnalysis(sourceCanvas, r.cx, r.cy, r.cw, r.ch);
      const cellId = `cell_p${capturePageIndex}_${r.row}_${r.col}`;

      if (analysis.isEmpty) {
        nextCells.push({
          cellId,
          pageIdx: capturePageIndex,
          row: r.row,
          col: r.col,
          isEmpty: true,
          sig: analysis.sig,
          thumbUrl: analysis.thumbUrl,
          digitThumbUrl: '',
          matchedItemId: null,
          suggestedItemId: null,
          matchScore: 0,
          count: 0,
          ocrSource: 'empty',
        });
        preps.push(null);
      } else {
        const m = matchIconSignature(analysis.sig);
        const prep = preprocessDigitCrop(sourceCanvas, r.cx, r.cy, r.cw, r.ch);
        // Immediate fast template count while Tesseract worker finishes
        const fastCount = prep.hasDigits ? recognizeDigitsViaTemplates(prep) || 1 : 1;
        nextCells.push({
          cellId,
          pageIdx: capturePageIndex,
          row: r.row,
          col: r.col,
          isEmpty: false,
          sig: analysis.sig,
          thumbUrl: analysis.thumbUrl,
          digitThumbUrl: prep.digitThumbUrl,
          matchedItemId: m.matchedItemId,
          suggestedItemId: m.suggestedItemId,
          matchScore: m.score,
          count: fastCount,
          ocrSource: prep.hasDigits ? 'template' : 'single',
        });
        preps.push(prep);
      }
    }

    currentCells = nextCells;
    syncCurrentFrameToStaging();
    drawPreviewCanvas();
    renderScannerModalBody();

    // Run high-accuracy Tesseract digit OCR asynchronously on non-empty cells with digits
    const digitIndices = nextCells
      .map((c, i) => (!c.isEmpty && preps[i]?.hasDigits ? i : -1))
      .filter((i) => i >= 0);

    if (digitIndices.length > 0) {
      setStatusBanner(`🔢 正在辨識右下角堆疊數字 (0/${digitIndices.length} 格)...`, 'amber');
      const worker = await loadTesseractWorker();
      if (myToken !== scanJobToken) return;

      for (let k = 0; k < digitIndices.length; k++) {
        if (myToken !== scanJobToken) return;
        const cellIdx = digitIndices[k];
        const res = await recognizeCellCount(preps[cellIdx], worker);
        if (myToken !== scanJobToken) return;
        currentCells[cellIdx].count = res.count;
        currentCells[cellIdx].ocrSource = res.source;
        setStatusBanner(
          `🔢 正在辨識右下角堆疊數字 (${k + 1}/${digitIndices.length} 格)...`,
          'amber'
        );
      }
    }

    if (myToken !== scanJobToken) return;
    isScanning = false;
    syncCurrentFrameToStaging();
    const nonEmpty = currentCells.filter((c) => !c.isEmpty);
    const autoMatched = nonEmpty.filter((c) => c.matchedItemId).length;
    setStatusBanner(
      `✅ 第 ${capturePageIndex} 頁辨識完成：偵測 ${nonEmpty.length} 格有物品（自動認出 ${autoMatched} 格，待綁定 ${
        nonEmpty.length - autoMatched
      } 格）`,
      'emerald'
    );
    drawPreviewCanvas();
    renderScannerModalBody();
  }

  // ===========================================================================
  // 6. Input Sources: Image / Clipboard / PC Window Stream / Built-in Demo Page
  // ===========================================================================
  function loadSourceFromDrawable(drawable, width, height, modeHint = 'crop') {
    activePresetMode = modeHint;
    sourceCanvas = createCanvas(width, height);
    const ctx = sourceCanvas.getContext('2d');
    ctx.drawImage(drawable, 0, 0, width, height);
    hasCapturedFrame = true;

    // For tight grid screenshots (not 16:9 full screen), auto-estimate rows if initial paste
    if (modeHint === 'crop') {
      const g = getActiveGrid();
      if (g.w >= 0.9 && g.h >= 0.9) {
        const estRows = clamp(Math.round((height / Math.max(1, width)) * g.cols), 1, 10);
        setActiveGrid({ rows: estRows });
      }
    }

    drawPreviewCanvas();
    runScanOnCurrentFrame({ isNewPage: true });
  }

  function handleImageBlob(blob) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const isWideScreen = img.naturalWidth >= 1100 && img.naturalWidth / Math.max(1, img.naturalHeight) >= 1.55;
      loadSourceFromDrawable(
        img,
        img.naturalWidth,
        img.naturalHeight,
        isWideScreen ? 'window' : 'crop'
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
      toast('此瀏覽器環境不支援視窗擷取，請改用 Win+Shift+S 後 Ctrl+V 貼上截圖', 'rose');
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
      if (track) {
        track.addEventListener('ended', () => {
          stopPcWindowStream(true);
        });
      }

      updateStreamToolbarUI();
      toast('🖥️ 已綁定遊戲視窗！捲動倉庫後點擊「📸 擷取當前頁」即可連續掃描', 'emerald');
      // Capture initial frame immediately after 180ms settle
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
      toast('請先點擊「🖥️ 綁定遊戲視窗」或貼上截圖', 'amber');
      return;
    }
    loadSourceFromDrawable(videoEl, videoEl.videoWidth, videoEl.videoHeight, 'window');
  }

  function stopPcWindowStream(notify = true) {
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
    const liveVideoDom = document.getElementById('ocrLiveVideo');
    if (liveVideoDom) liveVideoDom.srcObject = null;
    const liveMount = document.getElementById('ocrLiveVideoWrap');
    if (liveMount) liveMount.classList.add('hidden');
    updateStreamToolbarUI();
    if (notify) toast('已停止遊戲視窗串流', 'slate');
  }

  /**
   * Generates a realistic synthetic 5x3 Mabinogi Mobile dark storage grid canvas
   * (Page 1 & Page 2) so players can test icon binding, 2nd-page 100% auto-recognition,
   * bottom-right white-on-dark OCR digits, and diff commit immediately.
   */
  function loadSyntheticDemoPage(pageVariant = 1) {
    const cols = 5;
    const rows = 3;
    const W = 620;
    const H = 376;
    const c = createCanvas(W, H);
    const ctx = c.getContext('2d');

    // Outer dark RPG storage panel background
    ctx.fillStyle = '#121824';
    ctx.fillRect(0, 0, W, H);

    const demoPages = {
      1: [
        { itemId: 'i_ingot_iron', shape: 'ingot', c1: '#5386B8', c2: '#9EC9F0', plus: false, count: 120 },
        { itemId: 'i_ingot_steel', shape: 'ingot', c1: '#A5B4C7', c2: '#EEF5FF', plus: false, count: 45 },
        { itemId: 'i_ingot_alloy', shape: 'ingot', c1: '#D97228', c2: '#FFC178', plus: false, count: 81 },
        { itemId: 'i_wood_base', shape: 'log', c1: '#7C4F2B', c2: '#B8804F', plus: false, count: 250 },
        { itemId: 'i_wood_plus', shape: 'log', c1: '#7C4F2B', c2: '#B8804F', plus: true, count: 36 },
        { itemId: 'i_pelt_base', shape: 'pelt', c1: '#A8896C', c2: '#DEC4A8', plus: false, count: 90 },
        { itemId: 'i_leather_base', shape: 'pelt', c1: '#6E4124', c2: '#A86B43', plus: false, count: 64 },
        { itemId: 'i_leather_plus', shape: 'pelt', c1: '#6E4124', c2: '#A86B43', plus: true, count: 18 },
        { itemId: 'i_ore_coal', shape: 'ore', c1: '#2D333D', c2: '#687385', plus: false, count: 310 },
        null,
        null,
        null,
        null,
        null,
        null,
      ],
      2: [
        // Scrolled down: overlapping row (生皮 x90, 皮革+ updated to x24) + new items (隕鐵錠 x7, 銀合金錠 x15)
        { itemId: 'i_pelt_base', shape: 'pelt', c1: '#A8896C', c2: '#DEC4A8', plus: false, count: 90 },
        { itemId: 'i_leather_plus', shape: 'pelt', c1: '#6E4124', c2: '#A86B43', plus: true, count: 24 },
        { itemId: 'i_ingot_meteor', shape: 'ingot', c1: '#6B3FA0', c2: '#D09CFF', plus: false, count: 7 },
        { itemId: 'i_silver', shape: 'coin', c1: '#7BA8A0', c2: '#D9FFF7', plus: false, count: 15 },
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
      ],
    };

    const slots = demoPages[pageVariant] || demoPages[1];
    const marginX = W * 0.015;
    const marginY = H * 0.015;
    const gridW = W * 0.97;
    const gridH = H * 0.97;
    const stepW = gridW / cols;
    const stepH = gridH / rows;
    const pad = 4;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const idx = r * cols + col;
        const sx = marginX + col * stepW + pad;
        const sy = marginY + r * stepH + pad;
        const sw = stepW - pad * 2;
        const sh = stepH - pad * 2;

        // Recessed dark slot tile
        ctx.fillStyle = '#1B2333';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.strokeStyle = '#33425E';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2);

        const slot = slots[idx];
        if (!slot) continue;

        // Subtle rarity glow backdrop
        const grad = ctx.createRadialGradient(
          sx + sw * 0.48,
          sy + sh * 0.42,
          6,
          sx + sw * 0.48,
          sy + sh * 0.42,
          sw * 0.44
        );
        grad.addColorStop(0, slot.c1 + '55');
        grad.addColorStop(1, '#1B233300');
        ctx.fillStyle = grad;
        ctx.fillRect(sx + 4, sy + 4, sw - 8, sh - 8);

        // Distinct geometric material icon in art zone (y: 16%..64%)
        const cx = sx + sw * 0.47;
        const cy = sy + sh * 0.4;
        ctx.save();
        if (slot.shape === 'ingot') {
          ctx.fillStyle = slot.c1;
          ctx.beginPath();
          ctx.moveTo(cx - 26, cy + 12);
          ctx.lineTo(cx - 14, cy - 12);
          ctx.lineTo(cx + 18, cy - 12);
          ctx.lineTo(cx + 28, cy + 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = slot.c2;
          ctx.fillRect(cx - 12, cy - 9, 26, 7);
        } else if (slot.shape === 'log') {
          ctx.fillStyle = slot.c1;
          ctx.fillRect(cx - 26, cy - 11, 50, 22);
          ctx.fillStyle = slot.c2;
          ctx.beginPath();
          ctx.arc(cx + 22, cy, 11, 0, Math.PI * 2);
          ctx.fill();
        } else if (slot.shape === 'pelt') {
          ctx.fillStyle = slot.c1;
          ctx.beginPath();
          ctx.moveTo(cx - 22, cy - 16);
          ctx.lineTo(cx + 20, cy - 16);
          ctx.lineTo(cx + 26, cy + 4);
          ctx.lineTo(cx + 10, cy + 18);
          ctx.lineTo(cx - 14, cy + 18);
          ctx.lineTo(cx - 26, cy + 2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = slot.c2;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (slot.shape === 'coin') {
          ctx.fillStyle = slot.c1;
          ctx.beginPath();
          ctx.arc(cx, cy, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = slot.c2;
          ctx.beginPath();
          ctx.arc(cx - 4, cy - 4, 9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // ore polygon
          ctx.fillStyle = slot.c1;
          ctx.beginPath();
          ctx.moveTo(cx - 20, cy + 14);
          ctx.lineTo(cx - 24, cy - 4);
          ctx.lineTo(cx - 4, cy - 18);
          ctx.lineTo(cx + 20, cy - 8);
          ctx.lineTo(cx + 22, cy + 14);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = slot.c2;
          ctx.fillRect(cx - 8, cy - 8, 12, 10);
        }
        ctx.restore();

        // Top-right '+' badge
        if (slot.plus) {
          const px = sx + sw * 0.81;
          const py = sy + sh * 0.18;
          ctx.strokeStyle = '#090D14';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(px - 7, py);
          ctx.lineTo(px + 7, py);
          ctx.moveTo(px, py - 7);
          ctx.lineTo(px, py + 7);
          ctx.stroke();

          ctx.strokeStyle = '#FFE066';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(px - 7, py);
          ctx.lineTo(px + 7, py);
          ctx.moveTo(px, py - 7);
          ctx.lineTo(px, py + 7);
          ctx.stroke();
        }

        // Bottom-right white stack digits with dark game outline
        if (slot.count > 1) {
          ctx.font = 'bold 21px "JetBrains Mono", Arial, sans-serif';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          const tx = sx + sw - 7;
          const ty = sy + sh - 5;
          ctx.lineWidth = 4.5;
          ctx.strokeStyle = '#090D14';
          ctx.strokeText(String(slot.count), tx, ty);
          ctx.fillStyle = '#F8FAFC';
          ctx.fillText(String(slot.count), tx, ty);
        }
      }
    }

    activePresetMode = 'crop';
    setActiveGrid({ x: 0.015, y: 0.015, w: 0.97, h: 0.97, cols: 5, rows: 3, gap: 0.04 });
    loadSourceFromDrawable(c, W, H, 'crop');
  }

  // ===========================================================================
  // 7. Interactive Preview Canvas (ROI Overlay + Drag / Resize)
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

    // Dim outside ROI
    ctx.fillStyle = 'rgba(5, 9, 16, 0.45)';
    ctx.fillRect(0, 0, dw, ry);
    ctx.fillRect(0, ry + rh, dw, dh - (ry + rh));
    ctx.fillRect(0, ry, rx, rh);
    ctx.fillRect(rx + rw, ry, dw - (rx + rw), rh);

    // Draw individual cell slots (green = auto-matched, gold = pending bind, faint = empty)
    const rects = computeGridCellRects(dw, dh, grid);
    rects.forEach((r, idx) => {
      const cell = currentCells[idx];
      if (cell?.isEmpty) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
      } else if (cell?.matchedItemId) {
        ctx.strokeStyle = '#2ED584';
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = '#F5B227';
        ctx.lineWidth = 1.75;
      }
      ctx.strokeRect(r.cx, r.cy, r.cw, r.ch);
    });

    // Outer ROI frame + 4 draggable corner handles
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
      ctx.fillRect(hx - 5, hy - 5, 10, 10);
      ctx.strokeRect(hx - 5, hy - 5, 10, 10);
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

      let mode = null;
      if (Math.abs(nx - g.x) <= tolX && Math.abs(ny - g.y) <= tolY) mode = 'nw';
      else if (Math.abs(nx - (g.x + g.w)) <= tolX && Math.abs(ny - g.y) <= tolY) mode = 'ne';
      else if (Math.abs(nx - g.x) <= tolX && Math.abs(ny - (g.y + g.h)) <= tolY) mode = 'sw';
      else if (Math.abs(nx - (g.x + g.w)) <= tolX && Math.abs(ny - (g.y + g.h)) <= tolY) mode = 'se';
      else if (nx >= g.x && nx <= g.x + g.w && ny >= g.y && ny <= g.y + g.h) mode = 'move';
      else mode = 'draw';

      dragState = {
        mode,
        startNx: nx,
        startNy: ny,
        orig: { ...g },
        moved: false,
      };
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
        setActiveGrid({
          x: clamp(o.x + dx, 0, 1 - o.w),
          y: clamp(o.y + dy, 0, 1 - o.h),
        });
      } else if (dragState.mode === 'se') {
        setActiveGrid({
          w: clamp(o.w + dx, 0.1, 1 - o.x),
          h: clamp(o.h + dy, 0.1, 1 - o.y),
        });
      } else if (dragState.mode === 'nw') {
        const newX = clamp(o.x + dx, 0, o.x + o.w - 0.1);
        const newY = clamp(o.y + dy, 0, o.y + o.h - 0.1);
        setActiveGrid({
          x: newX,
          y: newY,
          w: o.x + o.w - newX,
          h: o.y + o.h - newY,
        });
      } else if (dragState.mode === 'ne') {
        const newY = clamp(o.y + dy, 0, o.y + o.h - 0.1);
        setActiveGrid({
          y: newY,
          w: clamp(o.w + dx, 0.1, 1 - o.x),
          h: o.y + o.h - newY,
        });
      } else if (dragState.mode === 'sw') {
        const newX = clamp(o.x + dx, 0, o.x + o.w - 0.1);
        setActiveGrid({
          x: newX,
          w: o.x + o.w - newX,
          h: clamp(o.h + dy, 0.1, 1 - o.y),
        });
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
        runScanOnCurrentFrame({ isNewPage: false });
      }
    };

    canvas.addEventListener('pointerup', finishDrag);
    canvas.addEventListener('pointercancel', finishDrag);
  }

  // ===========================================================================
  // 8. UI Actions: Binding Icons, Editing Counts & Committing to Warehouse
  // ===========================================================================
  function adjustGridSetting(field, deltaOrVal, isDirect = false) {
    const g = getActiveGrid();
    if (field === 'cols' || field === 'rows') {
      const next = isDirect ? Number(deltaOrVal) : g[field] + Number(deltaOrVal);
      setActiveGrid({ [field]: Math.round(clamp(next, 1, field === 'cols' ? 12 : 10)) });
    } else if (field === 'gap') {
      setActiveGrid({ gap: clamp(Number(deltaOrVal) / 100, 0, 0.16) });
    }
    syncGridControlsUI();
    drawPreviewCanvas();
    if (hasCapturedFrame) {
      runScanOnCurrentFrame({ isNewPage: false });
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
    if (listEl) {
      listEl.innerHTML = renderBindCandidatesHtml(cellId, bindSearchQuery);
    }
  }

  function bindCellToItem(cellId, itemId) {
    const cell = currentCells.find((c) => c.cellId === cellId);
    const item = getItemById(itemId);
    if (!cell || !item) return;

    cell.manualBoundItemId = itemId;
    cell.matchedItemId = itemId;
    cell.suggestedItemId = null;
    cell.matchScore = 1;

    saveIconSignatureToState(itemId, cell.sig);

    // Immediately auto-resolve any other unbound cells in current frame with strictly matching icon
    let extraMatched = 0;
    const justBoundList = [{ id: 'just_bound', itemId, ...cell.sig }];
    for (const other of currentCells) {
      if (other.cellId === cellId || other.isEmpty || other.matchedItemId) continue;
      const m = matchIconSignature(other.sig, justBoundList);
      if (m.matchedItemId === itemId) {
        other.matchedItemId = itemId;
        other.suggestedItemId = null;
        other.matchScore = m.score;
        extraMatched++;
      }
    }

    activeBindCellId = null;
    bindSearchQuery = '';
    syncCurrentFrameToStaging();
    drawPreviewCanvas();
    renderScannerModalBody();

    toast(
      `已記憶「${item.name}」圖示特徵！${extraMatched > 0 ? `（同步認出本頁另外 ${extraMatched} 格）` : '下次掃描將自動認出'}`,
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
    // Clear manual staging override for this item so cell edit flows into staging
    if (cell.matchedItemId && stagedItems.has(cell.matchedItemId)) {
      const entry = stagedItems.get(cell.matchedItemId);
      delete entry.manualCount;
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
    setStatusBanner('已清空本次掃描暫存（已記憶的圖示特徵仍完整保留）', 'slate');
  }

  function commitStagedToInventory() {
    const st = getHubState();
    if (!st) return;

    const toCommit = Array.from(stagedItems.values()).filter((e) => e.include);
    if (toCommit.length === 0) {
      toast('請先勾選至少 1 項已綁定材料的預覽結果', 'amber');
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

    toast(`✅ 已寫入「${locLabel}」共 ${toCommit.length} 項材料（更新 ${changedCount} 項差異）！`, 'emerald');
    window.closeModal?.('ocrScannerModal');
  }

  // ===========================================================================
  // 9. Modal Mounting & Rendering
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
    const st = getHubState();
    const items = Array.isArray(st?.items) ? st.items : [];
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

    if (filtered.length === 0) {
      return `<div class="p-2 text-[11px] text-ink-muted text-center">找不到符合「${escapeHtml(
        query
      )}」的材料（可先至「＋ 物品」新增）</div>`;
    }

    return filtered
      .map(
        (it) => `
        <button type="button" onclick="MabiInventoryScanner.bindCellToItem('${cellId}', '${it.id}')" class="w-full px-2 py-1.5 text-left text-xs font-bold hover:bg-elevated flex items-center justify-between gap-1.5 border-b border-line last:border-b-0">
          <span class="truncate"><span>${escapeHtml(it.icon || '📦')}</span> ${escapeHtml(it.name)}</span>
          <span class="text-[10px] text-ink-muted shrink-0">${escapeHtml(it.category || '')}</span>
        </button>
      `
      )
      .join('');
  }

  function renderCellsListSection() {
    const container = document.getElementById('ocrCellsListArea');
    const summaryEl = document.getElementById('ocrCellsSummaryBadge');
    if (!container) return;

    const visibleCells = showEmptySlots
      ? currentCells
      : currentCells.filter((c) => !c.isEmpty);
    const nonEmptyCount = currentCells.filter((c) => !c.isEmpty).length;
    const matchedCount = currentCells.filter((c) => !c.isEmpty && c.matchedItemId).length;

    if (summaryEl) {
      summaryEl.textContent = hasCapturedFrame
        ? `第 ${capturePageIndex} 頁：已認出 ${matchedCount} / ${nonEmptyCount} 格`
        : '尚無擷取畫面';
    }

    if (!hasCapturedFrame) {
      container.innerHTML = `
        <div class="p-5 text-center text-xs text-ink-muted space-y-2">
          <div class="font-bold text-ink-sub">尚未載入倉庫畫面</div>
          <div>支援 <kbd class="px-1.5 py-0.5 px-slot font-mono">Win+Shift+S</kbd> 截圖後直接 <kbd class="px-1.5 py-0.5 px-slot font-mono">Ctrl+V</kbd> 貼上，或點擊上方「🖥️ 綁定遊戲視窗」即時連拍。</div>
        </div>
      `;
      return;
    }

    if (visibleCells.length === 0) {
      container.innerHTML = `
        <div class="p-4 text-center text-xs text-ink-muted">
          此網格範圍內未偵測到有物品的格子（可拖曳左側綠框對齊保管箱格子，或切換「顯示空格」檢查）
        </div>
      `;
      return;
    }

    container.innerHTML = visibleCells
      .map((cell) => {
        if (cell.isEmpty) {
          return `
            <div class="p-2 px-slot opacity-60 flex items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-2">
                ${cell.thumbUrl ? `<img src="${cell.thumbUrl}" alt="" class="w-8 h-8 border border-line object-cover" />` : ''}
                <span class="text-ink-muted font-mono">[${cell.row + 1}-${cell.col + 1}] 空格（自動略過）</span>
              </div>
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
                <img src="${cell.thumbUrl}" alt="格 ${cell.row + 1}-${cell.col + 1}" class="w-10 h-10 border-2 border-line-strong shrink-0 object-cover bg-surface-alt" />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[10px] font-mono text-ink-muted">[${cell.row + 1}-${cell.col + 1}]</span>
                    ${
                      matchedItem
                        ? `<span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-primary font-bold">✓ ${pct}%</span>
                           <span class="text-xs font-extrabold text-ink truncate">${escapeHtml(matchedItem.icon || '📦')} ${escapeHtml(matchedItem.name)}</span>
                           <button type="button" onclick="MabiInventoryScanner.unbindCell('${cell.cellId}')" class="text-[10px] font-bold text-ink-muted hover:underline">改綁</button>`
                        : `<span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-gold font-bold">待綁定</span>
                           <button type="button" onclick="MabiInventoryScanner.openBindPicker('${cell.cellId}')" class="px-btn ${
                            isPickerOpen ? 'px-btn-neutral' : 'px-btn-gold'
                          } px-2 py-0.5 text-[11px] font-extrabold">
                             ${isPickerOpen ? '收合選單' : '📌 綁定材料圖示'}
                           </button>`
                    }
                  </div>
                  ${
                    suggestedItem
                      ? `<div class="mt-1 flex items-center gap-1.5 text-[11px]">
                           <span class="text-ink-sub">疑似：<strong>${escapeHtml(suggestedItem.name)}</strong> (${pct}%)</span>
                           <button type="button" onclick="MabiInventoryScanner.bindCellToItem('${cell.cellId}', '${suggestedItem.id}')" class="px-btn px-btn-primary-soft px-1.5 py-0.5 text-[10px] font-bold">確認套用</button>
                         </div>`
                      : ''
                  }
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                ${
                  cell.digitThumbUrl
                    ? `<img src="${cell.digitThumbUrl}" alt="OCR 數字切片" title="右下角數字二值化預覽" class="h-6 max-w-[54px] border border-line object-contain bg-white" />`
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
                  aria-label="搜尋要綁定的材料名稱"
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
        { key: 'shared', label: '🏦 公用保管箱（全帳號共用）' },
        ...(st.characters || []).map((c) => ({
          key: c.id,
          label: `🎒 ${c.name} (${c.tag})`,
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

    if (policySelect) {
      policySelect.value = mergePolicy;
    }

    const sigCount = Array.isArray(st.iconSignatures) ? st.iconSignatures.length : 0;
    if (sigCountEl) {
      sigCountEl.textContent = `🧠 已記憶圖示：${sigCount} 筆`;
    }

    const entries = Array.from(stagedItems.values());
    const includedCount = entries.filter((e) => e.include).length;

    if (commitBtn) {
      commitBtn.disabled = includedCount === 0;
      commitBtn.textContent =
        includedCount > 0
          ? `✅ 確認寫入倉庫 (${includedCount} 項)`
          : '✅ 確認寫入倉庫（請先綁定圖示）';
    }

    if (!diffArea) return;
    if (entries.length === 0) {
      diffArea.innerHTML = `
        <div class="p-3 text-center text-xs text-ink-muted">
          尚未有已綁定材料的入庫預覽項目（在上方將格子綁定材料後，即會自動匯入此處核對原庫存差異）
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
                  ? `<img src="${entry.thumbUrl}" alt="" class="w-7 h-7 border border-line object-cover shrink-0" />`
                  : ''
              }
              <span class="font-extrabold truncate">${escapeHtml(item.icon || '📦')} ${escapeHtml(item.name)}</span>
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
    if (sigs.length === 0) {
      wrap.innerHTML = `<div class="p-2.5 text-xs text-ink-muted text-center">目前尚無已記憶的物品圖示特徵</div>`;
      return;
    }

    wrap.innerHTML = `
      <div class="flex items-center justify-between pb-1.5 border-b border-line text-xs">
        <span class="font-extrabold">🧠 已記憶圖示庫（跟隨雲端同步・共 ${sigs.length} 筆）</span>
        <button type="button" onclick="MabiInventoryScanner.toggleSignatureManager()" class="text-[11px] font-bold text-ink-muted hover:underline">收合</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pt-1.5">
        ${sigs
          .map((s) => {
            const item = getItemById(s.itemId);
            return `
              <div class="px-2 py-1 px-slot flex items-center justify-between gap-1.5 text-xs">
                <div class="flex items-center gap-1.5 min-w-0">
                  ${s.thumb ? `<img src="${s.thumb}" alt="" class="w-6 h-6 border border-line object-cover shrink-0" />` : ''}
                  <span class="font-bold truncate">${escapeHtml(item ? `${item.icon || ''} ${item.name}` : s.itemId)}</span>
                </div>
                <button type="button" onclick="MabiInventoryScanner.removeIconSignature('${s.id}')" class="px-btn px-btn-neutral px-1.5 py-0.5 text-[10px] text-ruby-ink shrink-0" title="刪除此圖示記憶">✕</button>
              </div>
            `;
          })
          .join('')}
      </div>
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
        <!-- Header -->
        <div class="px-3.5 py-2.5 px-modal-header flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <h3 id="ocrScannerModalTitle" class="text-sm sm:text-base font-extrabold truncate">📸 倉庫畫面即時擷取 ＆ 圖示記憶 OCR 入庫</h3>
            <span class="text-[10px] px-1.5 py-0.5 px-badge px-tone-gold font-bold shrink-0">MVP</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" id="ocrSigMemoryCount" onclick="MabiInventoryScanner.toggleSignatureManager()" class="px-btn px-btn-neutral px-2.5 py-1 text-[11px] font-bold" title="檢視或管理已綁定過的材料圖示">
              🧠 已記憶圖示：0 筆
            </button>
            <button type="button" onclick="MabiInventoryScanner.closeScannerModal()" aria-label="關閉倉庫辨識視窗" class="px-btn px-btn-neutral w-8 h-8 font-bold">✕</button>
          </div>
        </div>

        <!-- Scrollable Body -->
        <div class="p-3 overflow-y-auto space-y-3">
          <!-- Optional Signature Memory Manager Drawer -->
          <div id="ocrSigManagerDrawer" class="hidden p-2.5 px-window space-y-1"></div>

          <!-- Top Capture Action Bar -->
          <div class="p-2.5 px-slot flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" id="btnOcrStartStream" onclick="MabiInventoryScanner.startPcWindowStream()" class="px-btn px-btn-primary px-3 py-1.5 text-xs font-extrabold">
                🖥️ 綁定遊戲視窗 (PC 雙螢幕推薦)
              </button>
              <button type="button" id="btnOcrSnapStream" onclick="MabiInventoryScanner.captureFromLiveStream()" class="hidden px-btn px-btn-gold px-3.5 py-1.5 text-xs font-extrabold">
                📸 擷取當前頁並辨識
              </button>
              <button type="button" id="btnOcrStopStream" onclick="MabiInventoryScanner.stopPcWindowStream(true)" class="hidden px-btn px-btn-danger px-2.5 py-1.5 text-xs font-bold">
                ⏹ 停止串流
              </button>

              <label class="px-btn px-btn-info px-3 py-1.5 text-xs font-bold cursor-pointer">
                📂 上傳截圖
                <input type="file" id="ocrFileInput" accept="image/*" onchange="MabiInventoryScanner.handleFileInputChange(this)" class="hidden" />
              </label>
              <span class="text-[11px] text-ink-sub font-bold px-1.5">或直接按 <kbd class="px-1.5 py-0.5 px-window font-mono text-[10px]">Ctrl+V</kbd> 貼上截圖</span>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" onclick="MabiInventoryScanner.loadSyntheticDemoPage(1)" class="px-btn px-btn-neutral px-2.5 py-1 text-[11px] font-bold" title="載入模擬保管箱第 1 頁試玩綁定與數字辨識">
                🧪 模擬測試頁 1
              </button>
              <button type="button" onclick="MabiInventoryScanner.loadSyntheticDemoPage(2)" class="px-btn px-btn-neutral px-2.5 py-1 text-[11px] font-bold" title="模擬往下捲動第 2 頁，驗證已綁定圖示 100% 自動秒認">
                🧪 模擬翻頁 2
              </button>
            </div>
          </div>

          <!-- Status Banner -->
          <div id="ocrStatusBanner" class="px-2.5 py-1.5 text-xs font-bold px-slot text-ink-sub">
            💡 首次出現的材料只需點一次「綁定材料圖示」，之後翻頁或下次開箱即可 100% 自動認出並讀取右下角數量！
          </div>

          <!-- Two-Column Workspace: Left Canvas + Grid Calibration | Right Cell Recognition & Binding -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <!-- Left: Live Monitor + ROI Canvas + Grid Controls (5 cols) -->
            <div class="lg:col-span-5 px-window p-2.5 space-y-2.5 flex flex-col">
              <!-- Live PC Stream Mini Monitor (shown only while streaming) -->
              <div id="ocrLiveVideoWrap" class="hidden p-2 px-slot space-y-1.5">
                <div class="flex items-center justify-between text-[11px] font-bold">
                  <span class="text-mana-ink">🟢 遊戲視窗即時預覽（捲動好倉庫再點擷取）</span>
                  <button type="button" onclick="MabiInventoryScanner.captureFromLiveStream()" class="px-btn px-btn-gold px-2 py-0.5 text-[11px] font-extrabold">📸 拍這頁</button>
                </div>
                <video id="ocrLiveVideo" muted playsinline class="w-full max-h-36 object-contain bg-black border border-line"></video>
              </div>

              <!-- Captured Frame & Draggable Grid Overlay -->
              <div id="ocrDropZone" class="relative flex items-center justify-center min-h-[190px] bg-surface-alt border-2 border-dashed border-line p-1.5 overflow-hidden">
                <canvas id="ocrPreviewCanvas" class="hidden max-w-full h-auto cursor-crosshair select-none touch-none"></canvas>
                <div id="ocrCanvasEmptyHint" class="text-center p-4 space-y-1.5 text-xs text-ink-muted">
                  <div class="text-2xl">📋</div>
                  <div class="font-extrabold text-ink-sub">在此處按 Ctrl+V 貼上保管箱截圖</div>
                  <div class="text-[11px]">（或拖曳圖片至此／點上方「🧪 模擬測試頁 1」立即體驗）</div>
                </div>
              </div>

              <!-- Grid Calibration Controls -->
              <div class="p-2 px-slot space-y-2 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-1.5">
                  <span class="font-extrabold text-ink-sub">📐 網格對齊（可拖曳綠框四角微調）</span>
                  <div class="flex items-center gap-1">
                    <button type="button" onclick="MabiInventoryScanner.autoFitFullImageGrid()" class="px-btn px-btn-neutral px-2 py-0.5 text-[11px]" title="適合 Win+Shift+S 只框選保管箱格子的截圖">🎯 滿版網格</button>
                    <button type="button" onclick="MabiInventoryScanner.autoDetectGridBox()" class="px-btn px-btn-neutral px-2 py-0.5 text-[11px]">🔍 自動偵測</button>
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-2 items-center">
                  <div>
                    <label for="ocrGridColsInput" class="text-[11px] text-ink-muted font-bold block mb-0.5">欄數 (橫)</label>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('cols', -1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">-</button>
                      <input type="number" id="ocrGridColsInput" min="1" max="12" value="5" onchange="MabiInventoryScanner.adjustGridSetting('cols', this.value, true)" class="w-full text-center py-0.5 text-xs font-mono font-bold px-input" />
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('cols', 1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">+</button>
                    </div>
                  </div>
                  <div>
                    <label for="ocrGridRowsInput" class="text-[11px] text-ink-muted font-bold block mb-0.5">列數 (直)</label>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('rows', -1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">-</button>
                      <input type="number" id="ocrGridRowsInput" min="1" max="10" value="3" onchange="MabiInventoryScanner.adjustGridSetting('rows', this.value, true)" class="w-full text-center py-0.5 text-xs font-mono font-bold px-input" />
                      <button type="button" onclick="MabiInventoryScanner.adjustGridSetting('rows', 1)" class="px-btn px-btn-neutral w-6 h-6 text-xs">+</button>
                    </div>
                  </div>
                  <div>
                    <div class="flex justify-between text-[11px] text-ink-muted font-bold mb-0.5">
                      <label for="ocrGridGapInput">格距</label>
                      <span id="ocrGridGapLabel" class="font-mono">4%</span>
                    </div>
                    <input type="range" id="ocrGridGapInput" min="0" max="14" value="4" onchange="MabiInventoryScanner.adjustGridSetting('gap', this.value, true)" class="w-full px-range" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: Current Page Detected Slots & Icon Binding (7 cols) -->
            <div class="lg:col-span-7 px-window p-2.5 flex flex-col space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line pb-1.5">
                <div class="flex items-center gap-2">
                  <h4 class="text-xs sm:text-sm font-extrabold">🧩 本頁擷取格子＆圖示綁定</h4>
                  <span id="ocrCellsSummaryBadge" class="text-[11px] font-mono font-bold px-2 py-0.5 px-badge px-tone-info">尚無擷取畫面</span>
                </div>
                <label class="inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer select-none">
                  <input type="checkbox" id="chkOcrShowEmpty" onchange="MabiInventoryScanner.toggleEmptySlots(this.checked)" class="px-check" />
                  <span>顯示空格</span>
                </label>
              </div>

              <div id="ocrCellsListArea" class="space-y-1.5 max-h-[310px] overflow-y-auto pr-0.5"></div>
            </div>
          </div>

          <!-- Bottom: Multi-Page Staging & Diff Preview Commit Panel -->
          <div class="px-window p-3 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line pb-2">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-xs sm:text-sm font-extrabold">📊 入庫差異預覽（確認無誤才寫入）</h4>
                <select id="ocrTargetLocSelect" aria-label="寫入目標倉庫" onchange="MabiInventoryScanner.setTargetLocation(this.value)" class="px-2.5 py-1 text-xs font-bold px-input"></select>
                <select id="ocrMergePolicySelect" aria-label="跨頁合併策略" onchange="MabiInventoryScanner.setMergePolicy(this.value)" class="px-2.5 py-1 text-xs px-input">
                  <option value="frame_sum_page_latest">翻頁重疊防呆：同頁多組相加・跨頁取最新值（預設）</option>
                  <option value="accumulate_all">跨頁全部累加（無重疊分頁時使用）</option>
                </select>
              </div>
              <button type="button" onclick="MabiInventoryScanner.clearStagingSession()" class="px-btn px-btn-neutral px-2.5 py-1 text-xs">
                🧹 清空本次暫存
              </button>
            </div>

            <div id="ocrStagingDiffArea" class="max-h-44 overflow-y-auto space-y-1 pr-0.5"></div>

            <div class="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button type="button" onclick="MabiInventoryScanner.closeScannerModal()" class="px-btn px-btn-neutral px-3.5 py-1.5 text-xs">稍後再說</button>
              <button type="button" id="btnOcrCommitInventory" onclick="MabiInventoryScanner.commitStagedToInventory()" disabled class="px-btn px-btn-primary px-4 py-1.5 text-xs sm:text-sm font-extrabold disabled:opacity-50">
                ✅ 確認寫入倉庫
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    bindPreviewCanvasPointerEvents();

    // Drag & drop image onto drop zone
    const dropZone = document.getElementById('ocrDropZone');
    if (dropZone && !dropZone.dataset.boundDrop) {
      dropZone.dataset.boundDrop = '1';
      dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
      });
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const file = e.dataTransfer?.files?.[0];
        if (file && file.type.startsWith('image/')) {
          handleImageBlob(file);
        }
      });
    }

    return modal;
  }

  function openScannerModal(preferredTarget = null) {
    ensureScannerModalMounted();
    if (preferredTarget) {
      targetLocation = preferredTarget;
    }
    renderScannerModalBody();
    drawPreviewCanvas();
    window.openModal?.('ocrScannerModal');
    // Pre-warm OCR worker in background so first capture scans immediately
    loadTesseractWorker().catch(() => {});
  }

  function closeScannerModal() {
    window.closeModal?.('ocrScannerModal');
  }

  // Global Ctrl+V clipboard screenshot listener (works inside modal OR directly on #viewInventory!)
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
      if (!isModalOpen) {
        openScannerModal('shared');
      }
      handleImageBlob(imgBlob);
    });
  }

  const MabiInventoryScanner = {
    openScannerModal,
    closeScannerModal,
    startPcWindowStream,
    captureFromLiveStream,
    stopPcWindowStream,
    handleFileInputChange,
    loadSyntheticDemoPage,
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
    // Exposed pure helpers for unit tests
    computeCellAnalysis,
    scoreSignaturePair,
    matchIconSignature,
    preprocessDigitCrop,
    recognizeDigitsViaTemplates,
    getStagingSnapshot: () => Array.from(stagedItems.values()),
    getCurrentCells: () => currentCells,
  };

  window.MabiInventoryScanner = MabiInventoryScanner;
  window.openOcrScannerModal = openScannerModal;
})();
