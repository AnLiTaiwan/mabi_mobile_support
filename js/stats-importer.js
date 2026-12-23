/**
 * Mabinogi Mobile Hub — Character Capability Panel Screenshot OCR & Text/JSON Importer
 * Capabilities:
 *  1) Structural Dark-Card & Top-Pill Auto-Detector:
 *     - Locates the character stat card inside full 16:9 PC windows, mobile portrait screenshots, or tight sub-crops.
 *     - Detects the 3 top colored score pills (戰鬥力 / 生活力 / 魅力), 5-stat row (力量~幸運 + 金色主屬光暈),
 *       基礎攻防列 (攻擊力 / 防禦力), and the 8×2 fixed sub-stat table (15 combat sub-stats).
 *     - Extracts pure numeric crops (isolating digits from CJK labels & colored icons), binarizes onto a fixed-stride
 *       white composite strip, and maps Tesseract `eng` digit lines back by exact Y-slot (zero row-shift risk).
 *  2) Fallback `chi_tra+eng` Label-Anchored Parser for arbitrary partial crops or non-standard tooltips.
 *  3) Free-form Text & JSON Parser / Exporter (supports pasting raw stat text, Discord/Bahamut summaries, or JSON).
 */
(function () {
  'use strict';

  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

  const FIVE_KEYS = ['str', 'dex', 'int', 'will', 'luck'];
  const SUB_ROWS = [
    ['breakStat', 'dmgReduce'],
    ['heavyStat', 'fastAtk'],
    ['comboStat', 'multiStat'],
    ['skillPower', 'fastSkill'],
    ['aoeStat', 'hp'],
    ['recovery', 'ultStat'],
    ['evasion', 'critStat'],
    ['pursuit', null],
  ];

  let tesseractScriptPromise = null;
  let engDigitWorkerPromise = null;
  let chiLabelWorkerPromise = null;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function loadTesseractScript() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tesseractScriptPromise) return tesseractScriptPromise;
    tesseractScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-tesseract-cdn="1"]');
      if (existing && window.Tesseract) {
        resolve(window.Tesseract);
        return;
      }
      const s = document.createElement('script');
      s.src = TESSERACT_CDN;
      s.async = true;
      s.setAttribute('data-tesseract-cdn', '1');
      s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error('Tesseract 載入失敗')));
      s.onerror = () => {
        tesseractScriptPromise = null;
        reject(new Error('無法連線載入 Tesseract OCR 引擎，請檢查網路或改用手動／文字匯入'));
      };
      document.head.appendChild(s);
    });
    return tesseractScriptPromise;
  }

  async function getEngDigitWorker(onProgress) {
    if (engDigitWorkerPromise) return engDigitWorkerPromise;
    engDigitWorkerPromise = (async () => {
      const Tesseract = await loadTesseractScript();
      if (onProgress) onProgress('正在初始化高速數字辨識核心...');
      const worker = await Tesseract.createWorker('eng', 1, {
        logger: (m) => {
          if (onProgress && m?.status === 'recognizing text') {
            onProgress(`正在辨識能力值數字 (${Math.round((m.progress || 0) * 100)}%)...`);
          }
        },
      });
      await worker.setParameters({
        tessedit_char_whitelist: '0123456789,',
        tessedit_pageseg_mode: '6',
      });
      return worker;
    })().catch((err) => {
      engDigitWorkerPromise = null;
      throw err;
    });
    return engDigitWorkerPromise;
  }

  async function getChiLabelWorker(onProgress) {
    if (chiLabelWorkerPromise) return chiLabelWorkerPromise;
    chiLabelWorkerPromise = (async () => {
      const Tesseract = await loadTesseractScript();
      if (onProgress) onProgress('正在載入繁體中文標籤辨識模型...');
      const worker = await Tesseract.createWorker('chi_tra+eng', 1, {
        logger: (m) => {
          if (onProgress && m?.status === 'recognizing text') {
            onProgress(`正在解析局部截圖標籤 (${Math.round((m.progress || 0) * 100)}%)...`);
          }
        },
      });
      await worker.setParameters({
        tessedit_pageseg_mode: '6',
      });
      return worker;
    })().catch((err) => {
      chiLabelWorkerPromise = null;
      throw err;
    });
    return chiLabelWorkerPromise;
  }

  // ===========================================================================
  // 1. Structural Dark Stat Card & Top-Pill Detector
  // ===========================================================================
  function isDarkSlateBg(r, g, b) {
    if (r < 12 || r > 46 || g < 16 || g > 54 || b < 20 || b > 62) return false;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    return mx - mn <= 23 && g - b <= 4;
  }

  function isWhiteInk(r, g, b) {
    return r >= 182 && g >= 182 && b >= 182 && Math.max(r, g, b) - Math.min(r, g, b) <= 45;
  }

  /**
   * Finds the main dark stat panel rectangle inside arbitrary screenshots
   * (tight crop, mobile vertical screen, or full 16:9 PC game window).
   */
  function detectDarkCardBox(rgba, w, h) {
    const minRunW = Math.max(160, Math.round(w * 0.24));
    const rowSpans = [];

    for (let y = 0; y < h; y += 2) {
      // Sliding / gap-tolerant horizontal run of dark-slate pixels
      let bestLen = 0;
      let bestX0 = 0;
      let bestX1 = 0;
      let curX0 = -1;
      let darkCnt = 0;
      let nonDarkStreak = 0;
      const maxGap = Math.max(20, Math.round(w * 0.045)); // bridge across bright digits/icons inside the card

      for (let x = 0; x < w; x += 2) {
        const idx = (y * w + x) * 4;
        const r = rgba[idx];
        const g = rgba[idx + 1];
        const b = rgba[idx + 2];
        const ok = isDarkSlateBg(r, g, b);
        if (ok) {
          if (curX0 < 0) {
            curX0 = x;
            darkCnt = 0;
          }
          darkCnt++;
          nonDarkStreak = 0;
        } else if (curX0 >= 0) {
          // Bright white digits inside the dark card shouldn't break the card span
          const isInnerText = r > 130 || g > 130 || b > 130;
          nonDarkStreak += isInnerText ? 1 : 2;
          if (nonDarkStreak * 2 > maxGap) {
            const xEnd = x - nonDarkStreak * 2;
            const spanW = xEnd - curX0;
            const totalSamples = Math.max(1, spanW / 2);
            if (spanW >= minRunW && darkCnt / totalSamples >= 0.48 && spanW > bestLen) {
              bestLen = spanW;
              bestX0 = curX0;
              bestX1 = xEnd;
            }
            curX0 = -1;
            darkCnt = 0;
            nonDarkStreak = 0;
          }
        }
      }
      if (curX0 >= 0) {
        const xEnd = w - 1 - Math.min(w - 1 - curX0, nonDarkStreak * 2);
        const spanW = xEnd - curX0;
        const totalSamples = Math.max(1, spanW / 2);
        if (spanW >= minRunW && darkCnt / totalSamples >= 0.48 && spanW > bestLen) {
          bestLen = spanW;
          bestX0 = curX0;
          bestX1 = xEnd;
        }
      }
      if (bestLen >= minRunW) {
        rowSpans.push({ y, x0: bestX0, x1: bestX1, len: bestLen });
      }
    }

    if (rowSpans.length < 25) return null;

    // Group contiguous Y rows (allowing small inter-panel gaps ~28px between 5-stat, atk/def, and sub-stat sub-boxes)
    const groups = [];
    let cur = [rowSpans[0]];
    const maxYGap = Math.max(20, Math.round(h * 0.045));
    for (let i = 1; i < rowSpans.length; i++) {
      const prev = cur[cur.length - 1];
      const item = rowSpans[i];
      const overlap = Math.min(prev.x1, item.x1) - Math.max(prev.x0, item.x0);
      if (item.y - prev.y <= maxYGap && overlap >= Math.min(prev.len, item.len) * 0.65) {
        cur.push(item);
      } else {
        groups.push(cur);
        cur = [item];
      }
    }
    groups.push(cur);

    // Pick group with largest area
    let bestGroup = null;
    let bestArea = 0;
    groups.forEach((grp) => {
      const gy0 = grp[0].y;
      const gy1 = grp[grp.length - 1].y;
      const gh = gy1 - gy0;
      if (gh < Math.max(140, h * 0.22)) return;
      const xs0 = grp.map((r) => r.x0).sort((a, b) => a - b);
      const xs1 = grp.map((r) => r.x1).sort((a, b) => a - b);
      const gx0 = xs0[Math.floor(xs0.length * 0.2)];
      const gx1 = xs1[Math.floor(xs1.length * 0.8)];
      const area = (gx1 - gx0) * gh;
      if (area > bestArea) {
        bestArea = area;
        bestGroup = { x0: gx0, x1: gx1, y0: gy0, y1: Math.min(h - 1, gy1 + 4) };
      }
    });

    return bestGroup;
  }

  /**
   * Detects horizontal white-text bands inside cardBox and classifies them into:
   * - fiveBand (力量 / 技巧 / 智力 / 意志 / 幸運)
   * - atkDefBand (攻擊力 / 防禦力)
   * - subBands[0..7] (15 sub-stats)
   * plus optional top 3 colored score pills above cardBox!
   */
  function extractStructuralDigitTiles(rgba, w, h, cardBox) {
    const { x0, x1, y0, y1 } = cardBox;
    const cw = x1 - x0;
    const ch = y1 - y0;
    if (cw < 160 || ch < 140) return null;

    const minWhitePerRow = Math.max(5, Math.round(cw * 0.0075));
    const rawBands = [];
    let inBand = false;
    let bStart = 0;
    let gapRun = 0;

    const scanX0 = clamp(Math.round(x0 + cw * 0.03), 0, w - 1);
    const scanX1 = clamp(Math.round(x1 - cw * 0.02), 0, w - 1);

    for (let y = y0; y <= y1; y++) {
      let cnt = 0;
      for (let x = scanX0; x <= scanX1; x++) {
        const idx = (y * w + x) * 4;
        if (isWhiteInk(rgba[idx], rgba[idx + 1], rgba[idx + 2])) cnt++;
      }
      if (cnt >= minWhitePerRow) {
        if (!inBand) {
          inBand = true;
          bStart = y;
        }
        gapRun = 0;
      } else if (inBand) {
        gapRun++;
        if (gapRun > 2) {
          const bEnd = y - gapRun;
          if (bEnd - bStart + 1 >= 7) {
            rawBands.push({ y0: bStart, y1: bEnd, h: bEnd - bStart + 1 });
          }
          inBand = false;
          gapRun = 0;
        }
      }
    }
    if (inBand) {
      const bEnd = y1 - gapRun;
      if (bEnd - bStart + 1 >= 7) {
        rawBands.push({ y0: bStart, y1: bEnd, h: bEnd - bStart + 1 });
      }
    }

    if (rawBands.length < 8) return null;

    // Annotate each band with 10-bin horizontal white-pixel distribution
    rawBands.forEach((b) => {
      const bins = new Array(10).fill(0);
      for (let y = b.y0; y <= b.y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const idx = (y * w + x) * 4;
          if (isWhiteInk(rgba[idx], rgba[idx + 1], rgba[idx + 2])) {
            const bin = Math.min(9, Math.floor(((x - x0) * 10) / Math.max(1, cw)));
            bins[bin]++;
          }
        }
      }
      b.bins = bins;
      b.leftSum = bins[0] + bins[1] + bins[2] + bins[3] + bins[4];
      b.rightSum = bins[5] + bins[6] + bins[7] + bins[8] + bins[9];
      b.activeQuintiles = [0, 1, 2, 3, 4].filter((q) => bins[q * 2] + bins[q * 2 + 1] > 15).length;
    });

    // Median band height (represents standard sub-stat row text height)
    const sortedH = rawBands.map((b) => b.h).sort((a, b) => a - b);
    const medH = sortedH[Math.floor(sortedH.length / 2)] || 20;

    // Locate 5-stat row: taller digits (>= 1.32 * medH) and active across all 5 quintiles
    let fiveIdx = rawBands.findIndex((b) => b.h >= medH * 1.32 && b.activeQuintiles >= 5);
    let atkDefIdx = -1;
    let subStartIdx = -1;

    if (fiveIdx >= 0 && rawBands.length - fiveIdx >= 10) {
      atkDefIdx = fiveIdx + 1;
      subStartIdx = fiveIdx + 2;
    } else if (rawBands.length === 9) {
      atkDefIdx = 0;
      subStartIdx = 1;
    } else if (rawBands.length === 8) {
      subStartIdx = 0;
    } else if (fiveIdx >= 0 && rawBands.length - fiveIdx >= 2) {
      atkDefIdx = fiveIdx + 1;
      subStartIdx = fiveIdx + 2;
    } else {
      return null;
    }

    const tiles = [];
    let glowStat = null;

    // A) Optional Top 3 Colored Score Pills above cardBox (戰鬥力 / 生活力 / 魅力)
    if (y0 > 40) {
      const pillMaxX = Math.min(w - 1, Math.round(x0 + cw * 0.56));
      const pillMinX = Math.max(0, Math.round(x0 - cw * 0.16));
      const pillSpecs = [
        {
          key: 'combatPower',
          label: '戰鬥力',
          pred: (r, g, b) => r > 205 && g >= 70 && g <= 165 && b >= 50 && b <= 140 && r - g > 65,
        },
        {
          key: 'lifePower',
          label: '生活力',
          pred: (r, g, b) => b > 200 && g > 170 && r >= 75 && r <= 190 && b - r > 40,
        },
        {
          key: 'charmPower',
          label: '魅力',
          pred: (r, g, b) => r > 200 && g > 165 && b >= 70 && b <= 160 && r - b > 65 && g - b > 30,
        },
      ];

      let lastPillY = -1;
      pillSpecs.forEach((ps) => {
        let minX = w;
        let maxX = -1;
        let minY = y0;
        let maxY = -1;
        let count = 0;
        const startY = Math.max(0, lastPillY + 6);
        for (let py = startY; py < y0; py++) {
          for (let px = pillMinX; px <= pillMaxX; px++) {
            const idx = (py * w + px) * 4;
            if (ps.pred(rgba[idx], rgba[idx + 1], rgba[idx + 2])) {
              count++;
              if (px < minX) minX = px;
              if (px > maxX) maxX = px;
              if (py < minY) minY = py;
              if (py > maxY) maxY = py;
            }
          }
        }
        if (count >= 120 && maxX - minX >= 28 && maxY - minY >= 14 && maxY - minY <= medH * 3.2) {
          lastPillY = maxY;
          tiles.push({
            key: ps.key,
            label: ps.label,
            x0: clamp(minX - 6, 0, w - 1),
            y0: clamp(minY - 5, 0, h - 1),
            x1: clamp(maxX + 6, 0, w - 1),
            y1: clamp(maxY + 5, 0, h - 1),
            inkPred: ps.pred,
          });
        }
      });
    }

    // B) 5-Stat Row (力量 / 技巧 / 智力 / 意志 / 幸運) + Golden Glow Primary Stat Detection
    if (fiveIdx >= 0) {
      const fb = rawBands[fiveIdx];
      const glowY0 = clamp(Math.round(fb.y0 - fb.h * 4.2), y0, fb.y0);
      const glowY1 = clamp(Math.round(fb.y0 - fb.h * 1.6), y0, fb.y0);
      let bestGlow = 0;
      let bestCol = -1;

      // Exact horizontal white-ink clustering on fb.y0..fb.y1 (immune to outer card inner-padding offset)
      const fiveClusters = [];
      const clusterGap = Math.max(14, Math.round(fb.h * 0.52));
      let inCl = false;
      let clStart = 0;
      let clGap = 0;
      for (let x = x0; x <= x1; x++) {
        let colHasWhite = false;
        for (let y = fb.y0; y <= fb.y1; y++) {
          const idx = (y * w + x) * 4;
          if (isWhiteInk(rgba[idx], rgba[idx + 1], rgba[idx + 2])) {
            colHasWhite = true;
            break;
          }
        }
        if (colHasWhite) {
          if (!inCl) {
            inCl = true;
            clStart = x;
          }
          clGap = 0;
        } else if (inCl) {
          clGap++;
          if (clGap > clusterGap) {
            const clEnd = x - clGap;
            if (clEnd - clStart >= 8) fiveClusters.push({ x0: clStart, x1: clEnd });
            inCl = false;
            clGap = 0;
          }
        }
      }
      if (inCl) {
        const clEnd = x1 - clGap;
        if (clEnd - clStart >= 8) fiveClusters.push({ x0: clStart, x1: clEnd });
      }

      const innerPad = Math.round(cw * 0.032);
      const innerW = Math.max(100, cw - innerPad * 2);

      for (let c = 0; c < 5; c++) {
        const cx0 =
          fiveClusters.length === 5
            ? clamp(fiveClusters[c].x0 - 8, 0, w - 1)
            : clamp(Math.round(x0 + innerPad + c * 0.2 * innerW + innerW * 0.005), 0, w - 1);
        const cx1 =
          fiveClusters.length === 5
            ? clamp(fiveClusters[c].x1 + 8, 0, w - 1)
            : clamp(Math.round(x0 + innerPad + (c + 1) * 0.2 * innerW - innerW * 0.005), 0, w - 1);
        tiles.push({
          key: FIVE_KEYS[c],
          label: ['力量', '技巧', '智力', '意志', '幸運'][c],
          x0: cx0,
          y0: clamp(fb.y0 - 6, 0, h - 1),
          x1: cx1,
          y1: clamp(fb.y1 + 6, 0, h - 1),
          inkPred: isWhiteInk,
        });

        let gScore = 0;
        for (let gy = glowY0; gy < glowY1; gy += 2) {
          for (let gx = cx0; gx <= cx1; gx += 2) {
            const idx = (gy * w + gx) * 4;
            const r = rgba[idx];
            const g = rgba[idx + 1];
            const b = rgba[idx + 2];
            if (r > 55 && r - b > 25 && g - b > 12) gScore += r - b;
          }
        }
        if (gScore > bestGlow) {
          bestGlow = gScore;
          bestCol = c;
        }
      }
      if (bestCol >= 0 && bestGlow > 3500) {
        glowStat = FIVE_KEYS[bestCol];
      }
    }

    // C) ATK / DEF Row
    if (atkDefIdx >= 0 && rawBands[atkDefIdx]) {
      const ab = rawBands[atkDefIdx];
      tiles.push({
        key: 'atk',
        label: '攻擊力',
        x0: clamp(Math.round(x0 + cw * 0.26), 0, w - 1),
        y0: clamp(ab.y0 - 5, 0, h - 1),
        x1: clamp(Math.round(x0 + cw * 0.49), 0, w - 1),
        y1: clamp(ab.y1 + 5, 0, h - 1),
        inkPred: isWhiteInk,
      });
      tiles.push({
        key: 'def',
        label: '防禦力',
        x0: clamp(Math.round(x0 + cw * 0.75), 0, w - 1),
        y0: clamp(ab.y0 - 5, 0, h - 1),
        x1: clamp(Math.round(x0 + cw * 0.985), 0, w - 1),
        y1: clamp(ab.y1 + 5, 0, h - 1),
        inkPred: isWhiteInk,
      });
    }

    // D) 8×2 Sub-Stat Rows (15 fixed sub-stats)
    const Data = window.MabiRunesData;
    for (let rIdx = 0; rIdx < SUB_ROWS.length; rIdx++) {
      const sb = rawBands[subStartIdx + rIdx];
      if (!sb) break;
      const [leftKey, rightKey] = SUB_ROWS[rIdx];
      if (leftKey) {
        const meta = Data?.CHAR_STAT_FIELD_BY_KEY?.get(leftKey);
        tiles.push({
          key: leftKey,
          label: meta?.label || leftKey,
          x0: clamp(Math.round(x0 + cw * 0.28), 0, w - 1),
          y0: clamp(sb.y0 - 5, 0, h - 1),
          x1: clamp(Math.round(x0 + cw * 0.49), 0, w - 1),
          y1: clamp(sb.y1 + 5, 0, h - 1),
          inkPred: isWhiteInk,
        });
      }
      if (rightKey && sb.rightSum > 25) {
        const meta = Data?.CHAR_STAT_FIELD_BY_KEY?.get(rightKey);
        tiles.push({
          key: rightKey,
          label: meta?.label || rightKey,
          x0: clamp(Math.round(x0 + cw * 0.77), 0, w - 1),
          y0: clamp(sb.y0 - 5, 0, h - 1),
          x1: clamp(Math.round(x0 + cw * 0.985), 0, w - 1),
          y1: clamp(sb.y1 + 5, 0, h - 1),
          inkPred: isWhiteInk,
        });
      }
    }

    return tiles.length >= 8 ? { tiles, glowStat, cardBox } : null;
  }

  /**
   * Renders extracted digit crops onto a fixed-stride vertical white strip with crisp dark ink
   * so Tesseract `eng` reads all tiles in a single <300ms call with zero row-shift ambiguity.
   */
  function buildBinarizedTileStrip(rgba, w, tiles) {
    const SLOT_H = 92;
    const TARGET_DIGIT_H = 44;
    const STRIP_W = 460;
    const strip = createCanvas(STRIP_W, tiles.length * SLOT_H);
    const ctx = strip.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, strip.width, strip.height);

    tiles.forEach((tile, idx) => {
      const tw = Math.max(1, tile.x1 - tile.x0 + 1);
      const th = Math.max(1, tile.y1 - tile.y0 + 1);
      const tmp = createCanvas(tw, th);
      const tctx = tmp.getContext('2d');
      const out = tctx.createImageData(tw, th);
      const dst = out.data;

      // Soft anti-aliased grayscale inversion for bright ink -> crisp dark strokes on white
      for (let y = 0; y < th; y++) {
        const sy = tile.y0 + y;
        for (let x = 0; x < tw; x++) {
          const sx = tile.x0 + x;
          const sIdx = (sy * w + sx) * 4;
          const r = rgba[sIdx];
          const g = rgba[sIdx + 1];
          const b = rgba[sIdx + 2];
          const dIdx = (y * tw + x) * 4;
          let lum = 255;
          if (tile.inkPred(r, g, b)) {
            const bright = Math.max(r, g, b);
            lum = bright >= 220 ? 0 : Math.round(((235 - bright) / 60) * 110);
          } else {
            // Preserve faint edge anti-aliasing around white/colored glyphs
            const maxC = Math.max(r, g, b);
            if (maxC > 145 && tile.inkPred === isWhiteInk && maxC - Math.min(r, g, b) <= 45) {
              lum = clamp(Math.round(255 - (maxC - 135) * 3.2), 30, 255);
            }
          }
          dst[dIdx] = lum;
          dst[dIdx + 1] = lum;
          dst[dIdx + 2] = lum;
          dst[dIdx + 3] = 255;
        }
      }
      tctx.putImageData(out, 0, 0);

      const scale = clamp(TARGET_DIGIT_H / th, 0.9, 2.8);
      const dw = Math.min(STRIP_W - 64, Math.round(tw * scale));
      const dh = Math.round(th * scale);
      const dx = 36;
      const dy = idx * SLOT_H + Math.round((SLOT_H - dh) / 2);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tmp, 0, 0, tw, th, dx, dy, dw, dh);
    });

    return { strip, slotHeight: SLOT_H };
  }

  // ===========================================================================
  // 2. Fallback Label-Anchored OCR (for arbitrary partial crops)
  // ===========================================================================
  function preprocessFullInvertCanvas(srcCanvas) {
    const scale = srcCanvas.width < 900 ? 1.8 : 1.25;
    const cw = Math.round(srcCanvas.width * scale);
    const ch = Math.round(srcCanvas.height * scale);
    const out = createCanvas(cw, ch);
    const ctx = out.getContext('2d');
    ctx.drawImage(srcCanvas, 0, 0, cw, ch);
    const imgData = ctx.getImageData(0, 0, cw, ch);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const mx = Math.max(r, g, b);
      const v = mx > 155 ? clamp(Math.round(255 - (mx - 120) * 2.1), 0, 255) : 255;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    return out;
  }

  // ===========================================================================
  // 3. Free-Form Text & JSON Parser / Formatter
  // ===========================================================================
  function parseStatsText(rawText) {
    const Data = window.MabiRunesData;
    if (!Data || !rawText) return { stats: {}, count: 0 };
    const trimmed = String(rawText).trim();
    if (!trimmed) return { stats: {}, count: 0 };

    // 1) Try JSON first
    if (trimmed.startsWith('{')) {
      try {
        const obj = JSON.parse(trimmed);
        const src = obj.importedStats || obj.charStats || obj.stats || obj;
        const clean = Data.sanitizeCharStats(src);
        if (clean) {
          const count = Data.CHAR_STAT_FIELDS.filter((f) => clean[f.key] !== undefined).length;
          return { stats: clean, count };
        }
      } catch (_) {}
    }

    // 2) Free-form Chinese / Korean label + number parser
    // Sort aliases longest-first so "強擊強化" matches before "強擊", "戰鬥力" before "戰力"
    const aliasEntries = [];
    Data.CHAR_STAT_FIELDS.forEach((f) => {
      (f.aliases || [f.label]).forEach((al) => {
        aliasEntries.push({ alias: al, key: f.key, max: f.max });
      });
    });
    aliasEntries.sort((a, b) => b.alias.length - a.alias.length);

    const normalized = trimmed.replace(/\u3000/g, ' ');
    const found = {};
    const consumedRanges = [];

    const overlaps = (s, e) => consumedRanges.some(([cs, ce]) => s < ce && e > cs);

    aliasEntries.forEach(({ alias, key, max }) => {
      if (found[key] !== undefined) return;
      const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`${esc}[\\s:：=|+\\-]*([0-9][0-9,]{0,8})`, 'gi');
      let m;
      while ((m = re.exec(normalized)) !== null) {
        const s = m.index;
        const e = m.index + m[0].length;
        if (overlaps(s, e)) continue;
        const val = Number(m[1].replace(/,/g, ''));
        if (Number.isFinite(val) && val >= 0 && val <= max) {
          found[key] = Math.round(val);
          consumedRanges.push([s, e]);
          break;
        }
      }
    });

    const clean = Data.sanitizeCharStats(found) || {};
    const count = Data.CHAR_STAT_FIELDS.filter((f) => clean[f.key] !== undefined).length;
    return { stats: clean, count };
  }

  function formatStatsSummaryText(stats, charName, className) {
    const Data = window.MabiRunesData;
    const s = Data?.sanitizeCharStats(stats);
    if (!s) return '';
    const fmt = (k) => (s[k] !== undefined ? Number(s[k]).toLocaleString('en-US') : '-');
    const header = charName ? `【${charName}${className ? `・${className}` : ''}】角色能力值` : '【瑪奇Mobile】角色能力值';
    const lines = [header];
    if (s.combatPower || s.lifePower || s.charmPower) {
      lines.push(`戰鬥力 ${fmt('combatPower')}｜生活力 ${fmt('lifePower')}｜魅力 ${fmt('charmPower')}`);
    }
    lines.push(
      `力量 ${fmt('str')}｜技巧 ${fmt('dex')}｜智力 ${fmt('int')}｜意志 ${fmt('will')}｜幸運 ${fmt('luck')}`
    );
    lines.push(`攻擊力 ${fmt('atk')}｜防禦力 ${fmt('def')}`);
    SUB_ROWS.forEach(([lk, rk]) => {
      const lm = Data.CHAR_STAT_FIELD_BY_KEY.get(lk);
      const leftStr = `${lm.label} ${fmt(lk)}`;
      if (rk) {
        const rm = Data.CHAR_STAT_FIELD_BY_KEY.get(rk);
        lines.push(`${leftStr} ｜ ${rm.label} ${fmt(rk)}`);
      } else {
        lines.push(leftStr);
      }
    });
    return lines.join('\n');
  }

  // ===========================================================================
  // 4. Main Image Recognition Entrypoint (File / Blob / Image / Canvas)
  // ===========================================================================
  function loadImageSourceToCanvas(source) {
    return new Promise((resolve, reject) => {
      if (source instanceof HTMLCanvasElement) {
        resolve(source);
        return;
      }
      const img = new Image();
      let objectUrl = null;
      img.onload = () => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        const maxDim = 2200;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const cw = Math.max(1, Math.round(img.naturalWidth * scale));
        const ch = Math.max(1, Math.round(img.naturalHeight * scale));
        const c = createCanvas(cw, ch);
        c.getContext('2d').drawImage(img, 0, 0, cw, ch);
        resolve(c);
      };
      img.onerror = () => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        reject(new Error('圖片讀取失敗，請確認檔案格式為 PNG / JPG / WebP'));
      };
      if (source instanceof Blob) {
        objectUrl = URL.createObjectURL(source);
        img.src = objectUrl;
      } else if (typeof source === 'string') {
        img.src = source;
      } else {
        reject(new Error('不支援的圖片輸入來源'));
      }
    });
  }

  async function recognizeStatImage(source, options = {}) {
    const onProgress = options.onProgress || null;
    const Data = window.MabiRunesData;
    const srcCanvas = await loadImageSourceToCanvas(source);
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    const rgba = ctx.getImageData(0, 0, w, h).data;

    if (onProgress) onProgress('正在定位遊戲能力值面板區域...');
    const cardBox = detectDarkCardBox(rgba, w, h);
    const struct = cardBox ? extractStructuralDigitTiles(rgba, w, h, cardBox) : null;

    const recognized = {};
    const matchedBoxes = [];
    let mode = 'structural';

    if (struct && struct.tiles.length >= 8) {
      const { strip, slotHeight } = buildBinarizedTileStrip(rgba, w, struct.tiles);
      const worker = await getEngDigitWorker(onProgress);
      const res = await worker.recognize(strip);
      const lines = res?.data?.lines || [];

      // Collect best numeric token per slot index
      const slotTokens = new Map();
      lines.forEach((ln) => {
        const midY = ((ln.bbox?.y0 || 0) + (ln.bbox?.y1 || 0)) / 2;
        const slotIdx = Math.floor(midY / slotHeight);
        if (slotIdx < 0 || slotIdx >= struct.tiles.length) return;
        const digits = String(ln.text || '').replace(/[^0-9]/g, '');
        if (!digits) return;
        const prev = slotTokens.get(slotIdx) || '';
        if (digits.length > prev.length) {
          slotTokens.set(slotIdx, digits);
        }
      });

      struct.tiles.forEach((tile, idx) => {
        const digits = slotTokens.get(idx);
        if (!digits) return;
        const meta = Data?.CHAR_STAT_FIELD_BY_KEY?.get(tile.key);
        const val = Number(digits);
        if (Number.isFinite(val) && val >= 0 && val <= (meta?.max || 999999)) {
          recognized[tile.key] = val;
          matchedBoxes.push({
            key: tile.key,
            label: tile.label,
            value: val,
            x0: tile.x0,
            y0: tile.y0,
            x1: tile.x1,
            y1: tile.y1,
          });
        }
      });

      if (struct.glowStat) {
        recognized.glowStat = struct.glowStat;
      }
    }

    // Fallback to CJK label + number OCR if non-standard partial crop yielded < 5 fields
    const structCount = Data.CHAR_STAT_FIELDS.filter((f) => recognized[f.key] !== undefined).length;
    if (structCount < 5) {
      mode = 'fallback_cjk';
      const inv = preprocessFullInvertCanvas(srcCanvas);
      const chiWorker = await getChiLabelWorker(onProgress);
      const res = await chiWorker.recognize(inv);
      const parsed = parseStatsText(res?.data?.text || '');
      Object.assign(recognized, parsed.stats);
    }

    recognized.source = 'ocr';
    recognized.updatedAt = new Date().toISOString();
    const clean = Data.sanitizeCharStats(recognized) || {};
    const count = Data.CHAR_STAT_FIELDS.filter((f) => clean[f.key] !== undefined).length;

    // Render annotated preview canvas showing green boxes over detected numbers
    const previewCanvas = createCanvas(w, h);
    const pctx = previewCanvas.getContext('2d');
    pctx.drawImage(srcCanvas, 0, 0);
    if (cardBox) {
      pctx.strokeStyle = 'rgba(102, 240, 172, 0.55)';
      pctx.lineWidth = Math.max(2, Math.round(w * 0.0025));
      pctx.strokeRect(cardBox.x0, cardBox.y0, cardBox.x1 - cardBox.x0, cardBox.y1 - cardBox.y0);
    }
    matchedBoxes.forEach((b) => {
      pctx.strokeStyle = '#66F0AC';
      pctx.lineWidth = Math.max(2, Math.round(w * 0.0022));
      pctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
      pctx.fillStyle = 'rgba(16, 142, 86, 0.16)';
      pctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    });

    return {
      stats: clean,
      count,
      mode,
      glowStat: clean.glowStat || null,
      matchedBoxes,
      previewCanvas,
    };
  }

  window.MabiStatsImporter = {
    recognizeStatImage,
    parseStatsText,
    formatStatsSummaryText,
  };
})();
