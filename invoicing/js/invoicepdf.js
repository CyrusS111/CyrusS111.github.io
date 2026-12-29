// Builds the invoice / quotation PDF: a compact one-page A4 layout (letterhead, title block,
// grid table, totals, amount in words, payment details). Long jobs shrink the table text a little
// to stay on one page; only very long ones continue onto more pages. Units: points, from top-left.
'use strict';

const InvoicePDF = (() => {
  const FONTS = [
    ['calibri.ttf', 'Calibri', 'normal'], ['calibrib.ttf', 'Calibri', 'bold'],
    ['bookos.ttf', 'Bookman', 'normal'], ['bookosb.ttf', 'Bookman', 'bold'],
    ['cour.ttf', 'CourierNew', 'normal'], ['courbd.ttf', 'CourierNew', 'bold'],
  ];
  let assets = null;

  const toBinary = buf => {
    const b = new Uint8Array(buf); let s = '';
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return s;
  };
  const toDataUrl = (buf, type) => 'data:' + type + ';base64,' + btoa(toBinary(buf));

  async function loadAssets() {
    if (assets) return assets;
    const get = p => fetch(p).then(r => { if (!r.ok) throw new Error('Missing ' + p); return r.arrayBuffer(); });
    // Fonts: saved on this device; else the laptop's local fonts folder; else the private GitHub repository.
    const stored = (await Vault.getFonts()) || {};
    const missing = FONTS.map(f => f[0]).filter(n => !stored[n]);
    if (missing.length) {
      for (const n of missing) {
        stored[n] = await get('fonts/' + n).catch(() => null) || await Vault.fontFromGitHub(n).catch(() => null);
        if (!stored[n]) { delete stored[n]; break; }
      }
      await Vault.setFonts(stored);
      if (!FONTS.every(f => stored[f[0]])) throw new Error('PDF fonts are not on this device yet. On the laptop, open Settings → "Upload fonts to cloud", then try again here (needs internet once).');
    }
    const fonts = FONTS.map(f => toBinary(stored[f[0]]));
    const logo = await get('assets/logo.png');
    assets = { fonts, logo: toDataUrl(logo, 'image/png') };
    return assets;
  }
  const FONT_FILES = FONTS.map(f => f[0]);

  // ---------- helpers ----------
  const money = n => Math.round(Number(n) || 0).toLocaleString('en-US');
  const qtyFmt = n => { n = Number(n) || 0; return Number.isInteger(n) ? String(n) : String(+n.toFixed(2)); };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return d + ' ' + MONTHS[m - 1] + ' ' + y;
  }
  function words(n) {
    n = Math.round(Number(n) || 0);
    if (n === 0) return 'Zero';
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
      'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const three = x => {
      const h = Math.floor(x / 100), r = x % 100, out = [];
      if (h) out.push(ones[h] + ' hundred');
      if (r) out.push(r < 20 ? ones[r] : tens[Math.floor(r / 10)] + (r % 10 ? '-' + ones[r % 10] : ''));
      return out.join(' ');
    };
    const scales = ['', ' thousand', ' million', ' billion', ' trillion'];
    const parts = [];
    for (let i = 0; n > 0; i++, n = Math.floor(n / 1000)) {
      const c = n % 1000;
      if (c) parts.unshift(three(c) + scales[i]);
    }
    const s = parts.join(' ');
    return s[0].toUpperCase() + s.slice(1);
  }

  // ---------- page geometry ----------
  const PW = 595.32, PH = 841.92, M = 36, R = PW - M, CW = R - M;
  const BLUE = [0x1F, 0x4E, 0x79], LIGHT = [0xDD, 0xEB, 0xF7], GREY = [0xF2, 0xF2, 0xF2], LINE = [0x9A, 0xA9, 0xB8];
  // Table columns: No, Item, Specification, Qty, UOM, Unit Cost, Amount (widths add up to CW)
  const W = [24, 106, 196, 30, 36, 63, 0]; W[6] = CW - W.slice(0, 6).reduce((a, b) => a + b, 0);
  const X = W.reduce((a, w, i) => (a.push(a[i] + w), a), [M]);
  const HEAD_H = 17, PAD = 4, FOOT_Y = 790;   // footer rule; nothing else is drawn below it
  const SIZES = [9.5, 9, 8.5, 8, 7.5];        // table text sizes tried, largest first, to fit one page

  const fill = (doc, c) => doc.setFillColor(c[0], c[1], c[2]);
  const ink = (doc, c) => doc.setTextColor(c[0], c[1], c[2]);
  const font = (doc, bold, size) => { doc.setFont('Calibri', bold ? 'bold' : 'normal'); doc.setFontSize(size); };

  // Turn invoice lines into table rows (each row = one item, with wrapped cells); repeated item names are blanked
  function tableRows(doc, lines, fs) {
    font(doc, false, fs);
    const rows = []; let sn = 0, prevItem = null;
    for (const l of lines) {
      const cont = prevItem !== null && l.item && l.item === prevItem;
      if (!cont) sn++;
      prevItem = l.item;
      const item = cont ? [] : doc.splitTextToSize(String(l.item || ''), W[1] - 2 * PAD);
      const spec = doc.splitTextToSize(String(l.specification || ''), W[2] - 2 * PAD);
      const n = Math.max(1, item.length, spec.length);
      rows.push({ sn: cont ? '' : String(sn), item, spec, qty: qtyFmt(l.qty), uom: l.uom || '',
        cost: money(l.unit_cost), amount: money(Number(l.qty) * Number(l.unit_cost)), h: n * fs * 1.17 + 2 * PAD - 1 });
    }
    return rows;
  }

  // Letterhead, title block and client details; returns the y where the items table starts
  function drawTop(doc, A, inv, isQuote, compact) {
    // Letterhead: name and address left, logo square right, blue rule below
    doc.addImage(A.logo, 'PNG', R - 74, 26, 74, 74, 'logo', 'FAST');
    font(doc, true, 17); ink(doc, BLUE);
    doc.text('EL-SYS CONTROLS & ENGINEERING LTD', M, 52);
    font(doc, false, 9.5);
    ['Suna Road, Kampala', 'P.O BOX 109692 Kampala GPO', 'www.el-sysce.com, Email: info@el-sysce.com',
      'Tel: 0775644693, 0788247204'].forEach((t, i) => doc.text(t, M, 65 + i * 11.2));
    fill(doc, BLUE); doc.rect(M, 106, CW, 2, 'F');

    // Title and reference details (right)
    const title = isQuote ? 'QUOTATION' : 'INVOICE';
    font(doc, true, 20); ink(doc, BLUE); doc.text(title, R, 134, { align: 'right' });
    const meta = [[(isQuote ? 'Quotation' : 'Invoice') + ' No.:', inv.number], ['Date:', fmtDate(inv.date)]];
    if (inv.due_date) meta.push([isQuote ? 'Valid Until:' : 'Due Date:', fmtDate(inv.due_date)]);
    let yr = 150;
    for (const [k, v] of meta) {
      font(doc, false, 10); ink(doc, BLUE); doc.text(k, R - 165, yr);
      font(doc, true, 10); ink(doc, [0, 0, 0]); doc.text(String(v || ''), R, yr, { align: 'right' });
      yr += 13;
    }

    // Client (left)
    font(doc, true, 10.5); ink(doc, BLUE); doc.text(isQuote ? 'Quotation To:' : 'Bill To:', M, 134);
    let yl = 150; ink(doc, [0, 0, 0]);
    const who = [[inv.client_company, true], [inv.client_name ? 'Attn: ' + inv.client_name : '', false],
      [inv.client_tel ? 'Tel: ' + inv.client_tel : '', false]];
    for (const [t, b] of who) { if (!t) continue; font(doc, b, 10); doc.text(String(t), M, yl); yl += 13; }

    let y = Math.max(yl, yr) + 4;
    if (inv.description && !compact) {
      font(doc, true, 10); ink(doc, BLUE); doc.text('Description of Service:', M, y);
      const lx = M + doc.getTextWidth('Description of Service:  ');
      font(doc, false, 10); ink(doc, [0, 0, 0]);
      const d = doc.splitTextToSize(String(inv.description), R - lx);
      doc.text(d, lx, y); y += 13 * d.length;
    }
    return y + 4;
  }

  function drawTable(doc, rows, y, fs) {
    // Header
    fill(doc, LIGHT); doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(0.6);
    doc.rect(M, y, CW, HEAD_H, 'FD');
    font(doc, true, 9.5); ink(doc, [0x1A, 0x1A, 0x1A]);
    const hy = y + 11.6, heads = ['No.', 'Item', 'Specification', 'Qty', 'UOM', 'Unit Cost', 'Amount'];
    heads.forEach((h, i) => {
      if (i === 1 || i === 2) doc.text(h, X[i] + PAD, hy);
      else if (i >= 5) doc.text(h, X[i + 1] - PAD, hy, { align: 'right' });
      else doc.text(h, (X[i] + X[i + 1]) / 2, hy, { align: 'center' });
    });
    const top = y; y += HEAD_H;
    // Body
    font(doc, false, fs); ink(doc, [0, 0, 0]);
    for (const r of rows) {
      const by = y + PAD + fs * 0.78;
      if (r.sn) doc.text(r.sn, (X[0] + X[1]) / 2, by, { align: 'center' });
      if (r.item.length) doc.text(r.item, X[1] + PAD, by, { lineHeightFactor: 1.17 });
      if (r.spec.length) doc.text(r.spec, X[2] + PAD, by, { lineHeightFactor: 1.17 });
      doc.text(r.qty, (X[3] + X[4]) / 2, by, { align: 'center' });
      doc.text(r.uom, (X[4] + X[5]) / 2, by, { align: 'center' });
      doc.text(r.cost, X[6] - PAD, by, { align: 'right' });
      doc.text(r.amount, X[7] - PAD, by, { align: 'right' });
      y += r.h;
      doc.line(M, y, R, y);
    }
    // Outer border and column lines
    doc.rect(M, top, CW, y - top, 'S');
    for (let i = 1; i < 7; i++) doc.line(X[i], top, X[i], y);
    return y;
  }

  // Totals, amount in words, payment details, terms and signature. Returns the height used (dry run when draw = false).
  function drawBottom(doc, inv, s, y0, draw) {
    const isQuote = inv.type !== 'Invoice';
    let y = y0 + 14;
    // Totals (right)
    const TW = 205, TX = R - TW;
    const vatPct = Number(inv.vat_pct) || 0, laborPct = Number(inv.labor_pct) || 0;
    const tot = [['Sub Total', money(inv.subtotal), false]];
    if (laborPct || Number(inv.labor)) tot.push(['Labor', money(inv.labor), false, 'pct'], ['Sub Total', money(inv.subtotal2), true]);
    if (vatPct) tot.push(['VAT ' + vatPct + '%', money(inv.vat), false]);
    let ty = y;
    tot.forEach(([k, v, b, kind]) => {
      if (draw) {
        font(doc, false, 10); ink(doc, [0, 0, 0]); doc.text(k, TX + 6, ty + 10.5);
        if (kind === 'pct') {
          const px = TX + 6 + doc.getTextWidth('Labor ');
          const pct = '(' + laborPct + '%)';
          if (s.labor_style === 'Plain') doc.text(pct, px, ty + 10.5);
          else {
            doc.setTextColor(0xFF, 0, 0); doc.text(pct, px, ty + 10.5);
            doc.setDrawColor(0xFF, 0, 0); doc.setLineWidth(0.5); doc.line(px, ty + 7.3, px + doc.getTextWidth(pct), ty + 7.3);
            ink(doc, [0, 0, 0]);
          }
        }
        font(doc, b, 10); doc.text(v, R - 6, ty + 10.5, { align: 'right' });
        doc.setDrawColor(0xD9, 0xD9, 0xD9); doc.setLineWidth(0.5); doc.line(TX, ty + 15, R, ty + 15);
      }
      ty += 15;
    });
    if (draw) {
      fill(doc, BLUE); doc.rect(TX, ty + 2, TW, 19, 'F');
      font(doc, true, 11); doc.setTextColor(255, 255, 255);
      doc.text('GRAND TOTAL (UGX)', TX + 6, ty + 15.3); doc.text(money(inv.grand_total), R - 6, ty + 15.3, { align: 'right' });
    }
    ty += 21;

    // Amount in words (left, grey box)
    const LW = TX - M - 18;
    font(doc, false, 10);
    const w = doc.splitTextToSize(words(inv.grand_total) + ' Uganda Shillings Only.', LW - 12);
    const bh = 20 + w.length * 12.5;
    if (draw) {
      fill(doc, GREY); doc.rect(M, y, LW, bh, 'F');
      font(doc, true, 9.5); ink(doc, BLUE); doc.text('Amount in words:', M + 6, y + 12);
      font(doc, false, 10); ink(doc, [0, 0, 0]); doc.text(w, M + 6, y + 25, { lineHeightFactor: 1.25 });
    }
    let yl = y + bh + 16;

    // Payment details (left)
    const pay = [];
    if (s.pay_bank) pay.push([['Bank: ', 0], [s.pay_bank, 0]]);
    if (s.pay_account) pay.push([['Account No.: ', 0], [s.pay_account, 1]]);
    if (s.pay_merchant) { const [mp, mb] = s.pay_merchant.split('|'); pay.push([['Merchant Code: ', 0], [mp || '', 0], [mb || '', 1]]); }
    if (s.pay_momo) pay.push([['Mobile Money: ', 0], [s.pay_momo, 1], [s.pay_momo_name ? ' (' + s.pay_momo_name + ')' : '', 0]]);
    pay.push([['or Cash', 0]]);
    if (draw) { font(doc, true, 10.5); ink(doc, BLUE); doc.text('Payment Details', M, yl); }
    let py = yl + 14;
    for (const parts of pay) {
      if (draw) {
        let x = M; ink(doc, [0, 0, 0]);
        for (const [t, b] of parts) { font(doc, !!b, 9.5); doc.text(t, x, py); x += doc.getTextWidth(t); }
      }
      py += 12;
    }

    // Terms and signature (right)
    let ry = Math.max(ty + 16, yl);
    const terms = [];
    if (inv.due_date) terms.push(isQuote ? 'This quotation is valid until ' + fmtDate(inv.due_date) + '.' : 'Payment is due by ' + fmtDate(inv.due_date) + '.');
    terms.push('All amounts are in Uganda Shillings (UGX).');
    if (draw) { font(doc, true, 10.5); ink(doc, BLUE); doc.text('Terms', TX, ry); }
    ry += 14;
    font(doc, false, 9.5);
    for (const t of terms) {
      const tl = doc.splitTextToSize(t, TW);
      if (draw) { ink(doc, [0, 0, 0]); doc.text(tl, TX, ry, { lineHeightFactor: 1.25 }); }
      ry += 12 * tl.length;
    }
    ry += 26;
    if (draw) {
      doc.setDrawColor(0x80, 0x80, 0x80); doc.setLineWidth(0.5); doc.line(TX, ry, R, ry);
      font(doc, false, 9); ink(doc, [0x40, 0x40, 0x40]);
      doc.text('Authorised signature', TX, ry + 11);
      font(doc, true, 9.5); ink(doc, BLUE); doc.text('For EL-SYS Controls & Engineering Ltd', TX, ry + 23);
    }
    ry += 23;
    let yn = Math.max(py, ry);

    // Notes (full width, optional)
    const notes = String(inv.notes || '').split(/\r?\n/).map(t => t.trim()).filter(Boolean);
    if (notes.length) {
      yn += 14;
      if (draw) { font(doc, true, 10.5); ink(doc, BLUE); doc.text('Notes', M, yn); }
      yn += 13;
      font(doc, false, 9.5);
      for (const t of notes) {
        const nl = doc.splitTextToSize(t, CW);
        if (draw) { ink(doc, [0, 0, 0]); doc.text(nl, M, yn, { lineHeightFactor: 1.25 }); }
        yn += 12 * nl.length;
      }
    }
    return yn - y0;
  }

  function footer(doc, s, page, pages) {
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(0.5); doc.line(M, FOOT_Y, R, FOOT_Y);
    font(doc, false, 9.5); ink(doc, BLUE);
    doc.text(s.footer || '', PW / 2, FOOT_Y + 15, { align: 'center' });
    font(doc, false, 8); ink(doc, [0x60, 0x60, 0x60]);
    doc.text('Page ' + page + ' of ' + pages, R, FOOT_Y + 15, { align: 'right' });
  }

  async function build(inv, lines, settings) {
    const A = await loadAssets();
    const s = settings || {};
    const isQuote = inv.type !== 'Invoice';
    const newDoc = () => {
      const d = new jspdf.jsPDF({ unit: 'pt', format: [PW, PH], compress: true });
      FONTS.forEach((f, i) => { d.addFileToVFS(f[0], A.fonts[i]); d.addFont(f[0], f[1], f[2]); });
      return d;
    };
    // Measuring pass on a scratch document: header heights, totals block height, best table text size
    const m = newDoc();
    const topFirst = drawTop(m, A, inv, isQuote, false);
    m.addPage([PW, PH]);
    const topNext = drawTop(m, A, inv, isQuote, true);
    const bottomH = drawBottom(m, inv, s, 0, false);
    const sum = a => a.reduce((t, r) => t + r.h, 0);
    const capFirst = FOOT_Y - 8 - topFirst - HEAD_H, capNext = FOOT_Y - 8 - topNext - HEAD_H;
    let fs = SIZES[0], rows = [];
    for (const size of SIZES) {
      fs = size; rows = tableRows(m, lines, fs);
      if (sum(rows) + bottomH <= capFirst) break;
    }

    // Split rows over pages (one page in almost every case); the last page also carries the totals
    const pages = [];
    for (let i = 0; ;) {
      const cap = pages.length ? capNext : capFirst;
      const rest = rows.slice(i);
      if (sum(rest) + bottomH <= cap) { pages.push(rest); break; }
      const take = []; let used = 0;
      while (i < rows.length && (used + rows[i].h <= cap || !take.length)) { used += rows[i].h; take.push(rows[i++]); }
      pages.push(take);
      if (i >= rows.length) { pages.push([]); break; }   // totals on a page of their own
    }

    const doc = newDoc();
    doc.setProperties({ title: (isQuote ? 'Quotation ' : 'Invoice ') + inv.number, author: 'EL-SYS Controls & Engineering Ltd' });
    pages.forEach((p, i) => {
      if (i) doc.addPage([PW, PH]);
      const top = drawTop(doc, A, inv, isQuote, i > 0);
      let y = top;
      if (p.length) y = drawTable(doc, p, top, fs);
      if (i === pages.length - 1) drawBottom(doc, inv, s, y, true);
      else { font(doc, false, 9); ink(doc, [0x60, 0x60, 0x60]); doc.text('Continued on next page...', M, y + 13); }
      footer(doc, s, i + 1, pages.length);
    });
    return doc;
  }

  function fileName(inv) {
    const who = (inv.client_company || inv.client_name || '').replace(/[\\/:*?"<>|]+/g, '').trim();
    return (inv.type === 'Invoice' ? 'Invoice ' : 'Quotation ') + inv.number + (who ? ' ' + who : '') + '.pdf';
  }

  return { build, fileName, words, fmtDate, money, loadAssets, FONT_FILES, reset: () => { assets = null; } };
})();
