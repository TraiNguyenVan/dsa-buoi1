#!/usr/bin/env node
/*
 * tools/make_reports_docx.js
 * ---------------------------------------------------------------------------
 * Sinh 5 file .docx tu 4 file Markdown "phieu bao cao" (nguon suy nhat - KHONG
 * sua file .md):
 *
 *     PHIEU_BAO_CAO_Lab1A.docx
 *     PHIEU_BAO_CAO_Lab1B.docx
 *     PHIEU_BAO_CAO_Lab2A.docx
 *     PHIEU_BAO_CAO_Lab2B.docx
 *     PHIEU_BAO_CAO_BUOI1.docx   (gop 4 lab, thu tu 1A, 2A, 1B, 2B)
 *
 * YEU CAU: canh goi `docx` >= 9:            npm install docx
 *           node_modules phai nam NGOAI repo (khong commit node_modules):
 *               export NODE_PATH=/path/to/node_modules
 *               node tools/make_reports_docx.js
 *           (trong repo nay dung: NODE_PATH=/tmp/opencode/docxbuild/node_modules)
 *
 * DINH DANG (theo yeu cau cua giao vien):
 *   - chu den toan bo; khong mau, khong shading, khong font trang tri
 *   - Times New Roman 12pt cho body, heading plain (H1 14pt, H2 13pt, H3 12pt,
 *     deu bold den, khong gach chan, khong vien)
 *   - bang: vien den muong, khong tô màu; dong tieu de in bold
 *   - doan code: Courier New 10.5pt trong khung vien muong, khong shading
 *   - `<br>` -> xuong dong that (w:br), khong con chu "<br>" trong file
 *   - `$...$` -> chu thuong, bo dau `$` (khong typeset cong thuc)
 *   - danh sach "- " -> numbering config (LevelFormat.BULLET), khong nhet ky tu bullet
 * ---------------------------------------------------------------------------
 */

'use strict';

const fs = require('fs');
const path = require('path');
const {
  AlignmentType,
  Border,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  PageBreak,
  PageNumber,
  Packer,
  Paragraph,
  Tab,
  Table,
  TableCell,
  TableLayoutType,
  TableOfContents,
  TableRow,
  TabStopType,
  TextRun,
  VerticalAlign,
  WidthType,
  LeaderType,
} = require('docx');

/* ------------------------------------------------------------------ hằng số */

const ROOT = path.resolve(__dirname, '..');
const FONT = 'Times New Roman';
const MONO = 'Courier New';

const SZ_BODY = 24; // 12pt (half-point)
const SZ_H1 = 28; // 14pt
const SZ_H2 = 26; // 13pt
const SZ_H3 = 24; // 12pt
const SZ_CODE = 21; // 10.5pt
const SZ_FOOTER = 18; // 9pt

const PAGE_W = 11906; // A4
const PAGE_H = 16838;
const MARGIN = 1417; // 2.5 cm
const TEXT_W = PAGE_W - 2 * MARGIN; // 9072 twips

const FOOTER_TEXT = 'Nguyễn Văn Trãi - N25DECE085 - E25CQCE02-N';

const LABS = [
  { file: 'PHIEU_BAO_CAO_Lab1A.md', out: 'PHIEU_BAO_CAO_Lab1A.docx' },
  { file: 'PHIEU_BAO_CAO_Lab1B.md', out: 'PHIEU_BAO_CAO_Lab1B.docx' },
  { file: 'PHIEU_BAO_CAO_Lab2A.md', out: 'PHIEU_BAO_CAO_Lab2A.docx' },
  { file: 'PHIEU_BAO_CAO_Lab2B.md', out: 'PHIEU_BAO_CAO_Lab2B.docx' },
];

/* --------------------------------------------------------- tiện ích chữ văn */

/** Bỏ escape kiểu LaTeX/Markdown: \| -> |, \_ -> _, \{ -> { ... */
function unescapeChar(ch) {
  return ch;
}

/** Độ dài "hiển thị" của một đoạn text (bỏ markup, để tính bề rộng cột). */
function plainLength(text) {
  if (!text) return 0;
  let t = String(text);
  t = t.replace(/`[^`]*`/g, (m) => m.slice(1, -1));
  t = t.replace(/\$[^$]*\$/g, (m) => m.slice(1, -1));
  t = t.replace(/\*\*|\*/g, '');
  t = t.replace(/<br\s*\/?>/gi, ' ');
  t = t.replace(/\|/g, '');
  return t.trim().length;
}

/**
 * Bề rộng tối thiểu của một ô: đo bằng số ký tự "không nên bẻ".
 * - số (có dấu cách phân tách nghìn) không nên bẻ: giữ nguyên cả số
 * - tiêu đề nhiều từ: đo bằng tổng hai từ dài nhất (cho phép xuống 2 dòng)
 */
function minChunk(text, isHeader) {
  if (!text) return 1;
  const plain = String(text).replace(/[`*$]/g, '').trim();
  if (/^[0-9][0-9 .,]*$/.test(plain)) return plain.length;
  const words = plain.split(/\s+/).filter(Boolean);
  let chunk = 1;
  if (words.length <= 1) {
    chunk = Math.max(1, plain.length);
  } else {
    const sorted = words.slice().sort((a, b) => b.length - a.length);
    chunk = sorted[0].length + sorted[1].length;
  }
  // tiêu đề: ưu tiên không xuống dòng (giới hạn 12 ký tự)
  if (isHeader) chunk = Math.max(chunk, Math.min(plain.length, 12));
  return chunk;
}

/* ------------------------------------------------- chuyển LaTeX -> chữ thường */

/**
 * Chuyển nội dung toán "$...$" thành chữ thuần (không typeset công thức):
 * bỏ dấu $ ở ngoài, thay các lệnh LaTeX thông dụng bằng ký tự Unicode.
 */
function latexToText(src) {
  let i = 0;
  const s = String(src);

  function readArg() {
    // đọc một tham số: {nhóm} hoặc một ký tự đơn (theo quy ước LaTeX)
    while (i < s.length && /\s/.test(s[i])) i++;
    // bỏ qua chỉ số trên/dưới đi kèm (ví dụ \sum_{i=0}^{n-1})
    while (i < s.length && (s[i] === '_' || s[i] === '^')) i++;
    if (i < s.length && s[i] === '{') {
      const start = ++i;
      let depth = 1;
      while (i < s.length && depth > 0) {
        if (s[i] === '{') depth++;
        else if (s[i] === '}') depth--;
        i++;
      }
      return latexToText(s.slice(start, i - 1));
    }
    if (i < s.length) {
      if (s[i] === '\\') {
        // tham số là một lệnh LaTeX (ví dụ \varphi)
        const cm = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
        if (cm) {
          i += cm[0].length;
          return latexToText(cm[0]);
        }
      }
      const ch = s[i];
      i++;
      return latexToText(ch);
    }
    return '';
  }

  function readGroupRaw() {
    const start = ++i;
    let depth = 1;
    while (i < s.length && depth > 0) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}') depth--;
      i++;
    }
    return s.slice(start, i - 1);
  }

  /** đọc chỉ số trên/dưới ( _{...} hoặc ^{...} ), nếu không có thì trả '' */
  function readScript() {
    const save = i;
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i < s.length && (s[i] === '_' || s[i] === '^')) {
      i++;
      if (i < s.length && s[i] === '{') {
        const start = ++i;
        let depth = 1;
        while (i < s.length && depth > 0) {
          if (s[i] === '{') depth++;
          else if (s[i] === '}') depth--;
          i++;
        }
        return latexToText(s.slice(start, i - 1));
      }
      if (i < s.length) {
        const ch = s[i];
        i++;
        return latexToText(ch);
      }
    }
    i = save;
    return '';
  }

  let out = '';
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
      if (!m) {
        out += c;
        i++;
        continue;
      }
      const cmd = m[1];
      i += m[0].length;
      switch (cmd) {
        case 'frac':
        case 'dfrac':
        case 'tfrac': {
          const a = readArg();
          const b = readArg();
          out += '(' + a + ')/(' + b + ')';
          break;
        }
        case 'sqrt': {
          const a = readArg();
          out += '√(' + a + ')';
          break;
        }
        case 'overline': {
          const a = readArg();
          out += a;
          break;
        }
        case 'text':
        case 'textbf':
        case 'textit':
        case 'mathrm':
        case 'operatorname':
        case 'mathbf': {
          out += readArg();
          break;
        }
        case 'sum': {
          const lo = readScript();
          const hi = readScript();
          out += 'Σ' + (lo || hi ? ' (' + [lo, hi].filter(Boolean).join('..') + ')' : '');
          break;
        }
        case 'left':
        case 'right':
        case 'big':
        case 'Big':
        case 'bigg':
        case 'Bigg':
        case 'bigl':
        case 'bigr':
        case 'Bigl':
        case 'Bigr':
          out += '';
          break;
        case 'quad':
        case 'qquad':
        case ',':
        case ';':
        case ':':
          out += ' ';
          break;
        case '!':
          out += ''; // khoang am bang mau: khong de lai
          break;
        case 'cdot':
          out += '·';
          break;
        case 'times':
          out += '×';
          break;
        case 'le':
          out += '≤';
          break;
        case 'ge':
          out += '≥';
          break;
        case 'neq':
          out += '≠';
          break;
        case 'approx':
          out += '≈';
          break;
        case 'equiv':
          out += '≡';
          break;
        case 'Rightarrow':
          out += '⇒';
          break;
        case 'rightarrow':
        case 'to':
          out += '→';
          break;
        case 'in':
          out += '∈';
          break;
        case 'dots':
        case 'ldots':
          out += '…';
          break;
        case 'lceil':
          out += '⌈';
          break;
        case 'rceil':
          out += '⌉';
          break;
        case 'lfloor':
          out += '⌊';
          break;
        case 'rfloor':
          out += '⌋';
          break;
        case 'varphi':
        case 'phi':
          out += 'φ';
          break;
        case 'alpha':
          out += 'α';
          break;
        case 'beta':
          out += 'β';
          break;
        case 'theta':
          out += 'θ';
          break;
        case 'lambda':
          out += 'λ';
          break;
        case 'mu':
          out += 'μ';
          break;
        case 'pi':
          out += 'π';
          break;
        case 'sigma':
          out += 'σ';
          break;
        case 'Omega':
          out += 'Ω';
          break;
        case 'Theta':
          out += 'Θ';
          break;
        case 'log':
          out += 'log';
          break;
        case 'ln':
          out += 'ln';
          break;
        case 'bmod':
          out += ' mod ';
          break;
        case 'gcd':
          out += 'gcd';
          break;
        case 'iff':
          out += '⟺';
          break;
        case '%':
          out += '%';
          break;
        case '$':
          out += '$';
          break;
        case '&':
          out += '&';
          break;
        case '#':
          out += '#';
          break;
        case '_':
          out += '_';
          break;
        case '{':
        case '}':
          out += cmd;
          break;
        case ' ':
          out += ' ';
          break;
        default:
          out += cmd;
          break;
      }
    } else if (c === '{') {
      out += latexToText(readGroupRaw());
    } else if (c === '}') {
      i++;
    } else if (c === '_' || c === '^') {
      out += c;
      i++;
      if (i < s.length && s[i] === '{') {
        const g = readGroupRaw();
        const txt = latexToText(g);
        out += txt.length > 3 ? '(' + txt + ')' : txt;
      }
    } else {
      out += c;
      i++;
    }
  }
  // "0{,}857" -> "0,857"
  out = out.replace(/\{,\}/g, ',');
  return out;
}

/* ------------------------------------------------------- phân tích inline */

/**
 * Tách một đoạn text Markdown thành các "run" mô tả.
 * Kết quả: [{text, bold, italics, code} | {br:true} | {display:true,text}]
 */
function parseInline(text, st) {
  const base = st || {};
  const out = [];
  const s = String(text);
  let i = 0;

  const push = (desc) => {
    if (desc.br || desc.display) {
      out.push(desc);
      return;
    }
    const last = out[out.length - 1];
    if (
      last &&
      !last.br &&
      !last.display &&
      last.bold === !!desc.bold &&
      last.italics === !!desc.italics &&
      last.code === !!desc.code
    ) {
      last.text += desc.text;
    } else {
      out.push(desc);
    }
  };

  const lit = (t) => push({ text: t, bold: !!base.bold, italics: !!base.italics, code: !!base.code });

  const findBold = (from) => s.indexOf('**', from);

  const findItalic = (from) => {
    for (let k = from; k < s.length; k++) {
      if (s[k] !== '*') continue;
      if (s[k + 1] === '*') continue; // phần của '**'
      if (s[k - 1] === '*') continue;
      return k;
    }
    return -1;
  };

  while (i < s.length) {
    const c = s[i];

    if (c === '\\') {
      const nx = s[i + 1];
      if (nx === undefined) {
        lit('\\');
        i++;
      } else if (nx === ' ') {
        lit(' ');
        i += 2;
      } else {
        lit(unescapeChar(nx));
        i += 2;
      }
      continue;
    }

    if (c === '`') {
      const end = s.indexOf('`', i + 1);
      if (end === -1) {
        lit('`');
        i++;
        continue;
      }
      const code = s.slice(i + 1, end).replace(/\\([`|\\])/g, '$1');
      push({ text: code, bold: !!base.bold, italics: !!base.italics, code: true });
      i = end + 1;
      continue;
    }

    if (c === '*') {
      if (s[i + 1] === '*') {
        const end = findBold(i + 2);
        if (end !== -1) {
          for (const r of parseInline(s.slice(i + 2, end), { ...base, bold: true })) out.push(r);
          i = end + 2;
          continue;
        }
        lit('**');
        i += 2;
        continue;
      }
      const end = findItalic(i + 1);
      if (end !== -1) {
        for (const r of parseInline(s.slice(i + 1, end), { ...base, italics: true })) out.push(r);
        i = end + 1;
        continue;
      }
      lit('*');
      i++;
      continue;
    }

    if (c === '$') {
      if (s[i + 1] === '$') {
        const end = s.indexOf('$$', i + 2);
        if (end !== -1) {
          push({ display: true, text: latexToText(s.slice(i + 2, end)) });
          i = end + 2;
          if (s[i] === '$') i++; // bỏ dấu $ thừa do lỗi gõ "$$$"
          continue;
        }
        // "$$" mở nhưng không đóng (lỗi gõ trong nguồn): coi phần cho tới '$'
        // kế tiếp là công thức, bỏ hết dấu $ thừa
        const e2 = s.indexOf('$', i + 2);
        if (e2 !== -1) {
          push({ text: latexToText(s.slice(i + 2, e2)), bold: !!base.bold, italics: !!base.italics, code: false });
          i = e2 + 1;
          continue;
        }
        push({ text: latexToText(s.slice(i + 2)), bold: !!base.bold, italics: !!base.italics, code: false });
        i = s.length;
        continue;
      }
      const end = s.indexOf('$', i + 1);
      if (end !== -1) {
        push({ text: latexToText(s.slice(i + 1, end)), bold: !!base.bold, italics: !!base.italics, code: false });
        i = end + 1;
        continue;
      }
      lit('$');
      i++;
      continue;
    }

    if (c === '\n') {
      out.push({ br: true });
      i++;
      continue;
    }

    if (c === '<' && /^\s*<br\s*\/?>/i.test(s.slice(i))) {
      const m = /^\s*<br\s*\/?>/i.exec(s.slice(i));
      out.push({ br: true });
      i += m[0].length;
      continue;
    }

    let j = i;
    while (j < s.length && '\\`*$<>\n'.indexOf(s[j]) === -1) j++;
    if (j === i) j = i + 1;
    lit(s.slice(i, j));
    i = j;
  }
  return out;
}

/* --------------------------------------------------------- phân tích block */

function isBlockStart(line) {
  return (
    /^```/.test(line) ||
    /^#{1,6}\s/.test(line) ||
    /^\s*(---+|\*\*\*+|___+)\s*$/.test(line) ||
    /^\s*>\s?/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    line.trim().startsWith('|')
  );
}

/** Tách một dòng bảng thành các ô (bỏ qua dấu | đã escape). */
function splitPipe(line) {
  const parts = [];
  let cur = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '\\' && line[i + 1] === '|') {
      cur += '|';
      i++;
      continue;
    }
    if (c === '|') {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  parts.push(cur);
  // bỏ ô rỗng đầu/cuối do dấu | bao ngoài
  if (parts.length && parts[0].trim() === '') parts.shift();
  if (parts.length && parts[parts.length - 1].trim() === '') parts.pop();
  return parts.map((p) => p.trim());
}

function isSeparatorRow(cells) {
  if (!cells.length) return false;
  return cells.every((c) => /^:?-{2,}:?$/.test(c.trim()));
}

/**
 * Một "nhóm dòng" của bảng = 1 hoặc nhiều dòng vật lý (dòng nối tiếp bắt đầu
 * bằng '>' là phần tiếp của cùng một dòng bảng).
 */
function parseTable(lines, start) {
  const groups = [];
  let i = start;
  while (i < lines.length) {
    const l = lines[i];
    if (l.trim().startsWith('|')) {
      groups.push([l]);
      i++;
    } else if (groups.length && /^\s*>\s?\|/.test(l)) {
      groups[groups.length - 1].push(l.replace(/^\s*>\s?/, ''));
      i++;
    } else {
      break;
    }
  }

  const headerCells = splitPipe(groups[0][0]);
  const sepCells = groups[1] ? splitPipe(groups[1][0]) : [];
  const cols = sepCells.length || headerCells.length;

  const rows = [];
  for (let g = 2; g < groups.length; g++) {
    const row = parseRowGroup(groups[g], cols);
    if (row) rows.push(row);
  }
  return { block: { type: 'table', header: headerCells, rows }, next: i };
}

/**
 * Phân tích một nhóm dòng bảng. Nếu dòng chứa bảng lồng nhau (số ô > số cột
 * của bảng ngoài) thì phần bảng lồng được tách riêng.
 */
function parseRowGroup(group, cols) {
  const phys = group.map((l) => l.replace(/\s+$/, ''));
  // dấu '|' cuối cùng của dòng vật lý cuối đóng cả dòng bảng ngoài -> bỏ đi
  // (chỉ khi phần sau <br> là văn bản của ô ngoài)
  const lastIdx = phys.length - 1;
  for (let k = 0; k < phys.length; k++) {
    if (!/<br\s*\/?>/i.test(phys[k])) continue;
    const parts = phys[k].split(/<br\s*\/?>/i);
    const tail = parts[parts.length - 1];
    if (tail.trim().endsWith('|')) {
      parts[parts.length - 1] = tail.replace(/\|\s*$/, '');
      phys[k] = parts.join('<br>');
    }
  }

  const firstPieces = splitPipe(phys[0]);

  if (firstPieces.length <= cols && phys.length === 1) {
    return { cells: firstPieces };
  }

  if (firstPieces.length <= cols) {
    // dòng nối tiếp: nối thêm vào ô cuối
    const cells = firstPieces.slice();
    cells[cells.length - 1] =
      cells[cells.length - 1] + '\n' + phys.slice(1).join('\n');
    while (cells.length < cols) cells.push('');
    return { cells };
  }

  // ---- có bảng lồng bên trong ô ----
  // Bảng lồng chỉ được coi là bảng lồng khi có bằng chứng: có dòng nối tiếp
  // (bắt đầu bằng '>') hoặc có hàng phân cách "|---|". Nếu không, đó chỉ là
  // dấu '|' chưa escape bên trong nội dung (ví dụ $O(|w|)$) -> gộp lại.
  const hasSep = firstPieces
    .slice(cols)
    .some((p) => p.split(/<br\s*\/?>/i).some((q) => isSeparatorRow(splitPipe(q))));
  const isNested = phys.length > 1 || hasSep;

  if (!isNested) {
    const cells = firstPieces.slice(0, cols - 1);
    cells.push(firstPieces.slice(cols - 1).join('|'));
    while (cells.length < cols) cells.push('');
    return { cells };
  }

  const outer = firstPieces.slice(0, cols - 1);
  const prefix = firstPieces[cols - 1];
  const nestedParts = firstPieces.slice(cols);
  const nestedText = nestedParts.join('|');
  const chunks = nestedText.split(/<br\s*\/?>/i);

  const nestedHeader = splitPipe(chunks[0] || '');
  let trailing = chunks.slice(1).join('<br>');
  // bỏ hàng phân cách của bảng lồng khỏi phần văn bản còn lại
  const trailingChunks = trailing.split(/<br\s*\/?>/i).filter((q) => !isSeparatorRow(splitPipe(q)));
  trailing = trailingChunks.join('<br>');

  const nestedRows = [];
  for (let k = 1; k < phys.length; k++) {
    const parts = phys[k].split(/<br\s*\/?>/i);
    const rowCells = splitPipe(parts[0]);
    nestedRows.push({ cells: rowCells });
    if (parts.length > 1) trailing += (trailing ? '<br>' : '') + parts.slice(1).join('<br>');
  }

  const segments = [];
  if (prefix.trim()) segments.push({ type: 'text', text: prefix });
  segments.push({ type: 'table', header: nestedHeader, rows: nestedRows });
  if (trailing.trim()) segments.push({ type: 'text', text: trailing });

  const cells = outer.slice();
  cells[cols - 1] = { segments };
  return { cells };
}

function parseBlocks(md) {
  const lines = String(md).split(/\r?\n/);
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^```(.*)$/.exec(line);
    if (fence) {
      const lang = fence[1].trim();
      const body = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        body.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', lang, lines: body });
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      blocks.push({ type: 'heading', level: h[1].length, text: h[2].trim() });
      i++;
      continue;
    }
    if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        body.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: body.join(' ').trim() });
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'list', items });
      continue;
    }
    if (line.trim().startsWith('|')) {
      const { block, next } = parseTable(lines, i);
      blocks.push(block);
      i = next;
      continue;
    }
    const body = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      body.push(lines[i]);
      i++;
    }
    // giữ nguyên cấu trúc dòng của file nguồn: các dòng liên tiếp trong cùng
    // một đoạn được nối bằng xuống dòng (mềm) chứ không bị gộp thành 1 dòng
    blocks.push({ type: 'para', text: body.join('\n').trim() });
  }
  return blocks;
}

/* --------------------------------------------------------------- dựng runs */

function toRun(desc, size) {
  const opts = {
    font: desc.code ? MONO : FONT,
    size: desc.code ? SZ_CODE : size || SZ_BODY,
  };
  // chỉ ghi rõ khi đang BẬT, để không ghi đè định dạng của style (ví dụ bold của Heading)
  if (desc.bold) opts.bold = true;
  if (desc.italics) opts.italics = true;
  if (desc.br) {
    return new TextRun({ ...opts, break: 1 });
  }
  return new TextRun({ ...opts, text: desc.text });
}

/** Chuyển danh sách run thành các phần tử con hợp lệ của một Paragraph. */
function inlineChildren(text, size, forceBold) {
  const descs = parseInline(text, {});
  const children = [];
  let pendingBreak = false;
  for (const d of descs) {
    if (d.display) {
      if (pendingBreak) {
        children.push(new TextRun({ font: FONT, size: size || SZ_BODY, break: 1 }));
        pendingBreak = false;
      }
      children.push(new TextRun({ font: FONT, size: size || SZ_BODY, text: d.text }));
      continue;
    }
    if (d.br) {
      pendingBreak = true;
      continue;
    }
    if (pendingBreak) {
      children.push(
        new TextRun({ font: d.code ? MONO : FONT, size: d.code ? SZ_CODE : size || SZ_BODY, break: 1 })
      );
      pendingBreak = false;
    }
    children.push(toRun(forceBold ? { ...d, bold: true } : d, size));
  }
  return children;
}

/* ------------------------------------------------------------- dựng đoạn văn */

function paraFromInline(text, opts) {
  const o = opts || {};
  return new Paragraph({
    alignment: o.alignment || AlignmentType.LEFT,
    spacing: o.spacing,
    indent: o.indent,
    children: inlineChildren(text, o.size, o.bold),
  });
}

/* ------------------------------------------------------------------ bảng */

const THIN = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const TABLE_BORDERS = {
  top: THIN,
  bottom: THIN,
  left: THIN,
  right: THIN,
  insideHorizontal: THIN,
  insideVertical: THIN,
};

function allocWidths(minW, weights, total) {
  const n = minW.length;
  let mins = minW.slice();
  let sumMin = mins.reduce((a, b) => a + b, 0);
  if (sumMin > total) {
    const k = total / sumMin;
    mins = mins.map((w) => Math.max(400, Math.floor(w * k)));
    sumMin = mins.reduce((a, b) => a + b, 0);
  }
  let w = weights.map((x, j) => Math.max(mins[j], Math.round((x * total) / weights.reduce((a, b) => a + b, 0))));
  let sum = w.reduce((a, b) => a + b, 0);
  if (sum > total) {
    // thu nhỏ phần dư, giữ tối thiểu
    let over = sum - total;
    for (let j = 0; j < n && over > 0; j++) {
      const extra = w[j] - mins[j];
      if (extra <= 0) continue;
      const take = Math.min(extra, over);
      w[j] -= take;
      over -= take;
    }
    sum = w.reduce((a, b) => a + b, 0);
  }
  // phân lại phần dư cho cột rộng nhất
  let diff = total - sum;
  if (diff !== 0) {
    let best = 0;
    for (let j = 1; j < n; j++) if (w[j] > w[best]) best = j;
    w[best] += diff;
  }
  return w;
}

/** Tính bề rộng cột cho một bảng. */
function computeColumnWidths(header, rows, total) {
  const cols = header.length;
  const fixed = (() => {
    const h0 = (header[0] || '').trim();
    if (h0 === 'Câu hỏi' && cols === 2) return [0.22, 0.78];
    if (h0 === 'Thông tin' && cols === 2) return [0.26, 0.74];
    return null;
  })();
  if (fixed) return fixed.map((f) => Math.floor(total * f));

  const minW = [];
  const weights = [];
  for (let j = 0; j < cols; j++) {
    let chunk = minChunk(header[j], true);
    let maxLen = plainLength(header[j]);
    for (const row of rows) {
      const cell = row.cells[j];
      const text = typeof cell === 'string' ? cell : '';
      chunk = Math.max(chunk, minChunk(text, false));
      maxLen = Math.max(maxLen, plainLength(text));
    }
    // bề rộng tối thiểu để chữ không bị bẻ vỡ
    minW.push(Math.min(Math.max(chunk * 125 + 240, 900), Math.floor(total * 0.45)));
    weights.push(Math.min(Math.max(maxLen, 8), 42));
  }
  return allocWidths(minW, weights, total);
}

/** Dựng nội dung một ô (một hoặc nhiều đoạn, có thể chứa bảng lồng). */
function cellChildren(cell, width) {
  const segments = typeof cell === 'string' ? [{ type: 'text', text: cell }] : cell.segments;
  const children = [];
  for (const seg of segments) {
    if (seg.type === 'table') {
      children.push(buildTable(seg.header, seg.rows, width, { compact: true }));
      continue;
    }
    children.push(...cellParagraphs(seg.text));
  }
  if (!children.length) children.push(new Paragraph({ children: [] }));
  return children;
}

/** Tách nội dung ô thành các đoạn (dòng <br>, gạch đầu dòng -> numbering). */
function cellParagraphs(text, opts) {
  const o = opts || {};
  const lines = String(text).split(/<br\s*\/?>|\n/i);
  const paragraphs = [];
  let buf = [];
  let kind = 'normal';

  const flush = () => {
    if (!buf.length) return;
    const children = [];
    for (let k = 0; k < buf.length; k++) {
      children.push(...inlineChildren(buf[k], o.size, o.bold));
      if (k < buf.length - 1) {
        children.push(new TextRun({ font: FONT, size: o.size || SZ_BODY, break: 1 }));
      }
    }
    paragraphs.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { after: o.after === undefined ? 40 : o.after },
        numbering: kind === 'bullet' ? { reference: 'bullets', level: 0 } : undefined,
        children,
      })
    );
    buf = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      kind = 'normal';
      continue;
    }
    const m = /^•\s+(.*)$/.exec(line);
    if (m) {
      flush();
      kind = 'bullet';
      buf.push(m[1]);
      flush();
      kind = 'bullet';
      continue;
    }
    if (kind === 'bullet') {
      flush();
      kind = 'normal';
    }
    buf.push(raw.trim());
  }
  flush();
  return paragraphs;
}

function buildTable(header, rows, totalWidth, opts) {
  const o = opts || {};
  const widths = computeColumnWidths(header, rows, totalWidth);
  const tableRows = [];

  const headerRow = new TableRow({
    tableHeader: true,
    children: header.map((text, j) => {
      const cell = typeof text === 'string' ? text : '';
      return new TableCell({
        width: { size: widths[j], type: WidthType.DXA },
        verticalAlign: VerticalAlign.TOP,
        margins: { top: 40, bottom: 40, left: 90, right: 90 },
        borders: TABLE_BORDERS,
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { after: 0 },
            children: inlineChildren(cell, SZ_BODY, true),
          }),
        ],
      });
    }),
  });
  tableRows.push(headerRow);

  for (const row of rows) {
    const cells = [];
    for (let j = 0; j < header.length; j++) {
      const cell = row.cells[j];
      const w = widths[j] !== undefined ? widths[j] : widths[widths.length - 1];
      cells.push(
        new TableCell({
          width: { size: w, type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          margins: { top: 40, bottom: 40, left: 90, right: 90 },
          borders: TABLE_BORDERS,
          children: cellChildren(cell, w),
        })
      );
    }
    tableRows.push(new TableRow({ children: cells }));
  }

  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    borders: TABLE_BORDERS,
    rows: tableRows,
  });
}

/* --------------------------------------------------------------- styles */

function buildStyles() {
  const head = (id, name, size, level) => ({
    id,
    name,
    basedOn: 'Normal',
    next: 'Normal',
    quickFormat: true,
    run: { bold: true, size, color: '000000', font: FONT },
    paragraph: { outlineLevel: level, spacing: { before: 240 - level * 40, after: 120 }, keepNext: true },
  });
  return {
    default: {
      document: {
        run: { font: FONT, size: SZ_BODY, color: '000000' },
        paragraph: { spacing: { after: 120, line: 276 } },
      },
      heading1: head('Heading1', 'Heading 1', SZ_H1, 0),
      heading2: head('Heading2', 'Heading 2', SZ_H2, 1),
      heading3: head('Heading3', 'Heading 3', SZ_H3, 2),
    },
    paragraphStyles: [
      head('Heading1', 'Heading 1', SZ_H1, 0),
      head('Heading2', 'Heading 2', SZ_H2, 1),
      head('Heading3', 'Heading 3', SZ_H3, 2),
      {
        id: 'CodeBlock',
        name: 'Code Block',
        basedOn: 'Normal',
        run: { font: MONO, size: SZ_CODE, color: '000000' },
        paragraph: { spacing: { before: 0, after: 0, line: 240 } },
      },
      // style cho muc luc (TOC): so trang can phai luon o le phai
      tocStyle('TOC1', 'toc 1', 0),
      tocStyle('TOC2', 'toc 2', 1),
      tocStyle('TOC3', 'toc 3', 2),
    ],
  };
}

/** Style muc luc: can phai phai, cham diem dan, thuong theo cap do */
function tocStyle(id, name, level) {
  return {
    id,
    name,
    basedOn: 'Normal',
    next: 'Normal',
    run: { font: FONT, size: SZ_BODY, color: '000000' },
    paragraph: {
      spacing: { after: 40 },
      indent: { left: level * 340 },
      // tab stop do chinh: bo phan thut lep de so trang luon nam trong vung chu
      tabStops: [{ type: TabStopType.RIGHT, position: TEXT_W - level * 340, leader: LeaderType.DOT }],
    },
  };
}

function numberingConfig() {
  return {
    config: [
      {
        reference: 'bullets',
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: '•',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 567, hanging: 283 } } },
          },
          {
            level: 1,
            format: LevelFormat.BULLET,
            text: '◦',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1021, hanging: 283 } } },
          },
        ],
      },
    ],
  };
}

/* -------------------------------------------------------------- dựng block */

function blocksToChildren(blocks) {
  const children = [];
  for (const b of blocks) {
    switch (b.type) {
      case 'heading': {
        const level = Math.min(3, b.level);
        const heading =
          level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
        children.push(
          new Paragraph({
            heading,
            children: inlineChildren(b.text, level === 1 ? SZ_H1 : level === 2 ? SZ_H2 : SZ_H3),
          })
        );
        break;
      }
      case 'para':
        children.push(paraFromInline(b.text, {}));
        break;
      case 'quote':
        children.push(paraFromInline(b.text, { indent: { left: 567 } }));
        break;
      case 'list':
        for (const item of b.items) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.LEFT,
              spacing: { after: 60 },
              numbering: { reference: 'bullets', level: 0 },
              children: inlineChildren(item, SZ_BODY),
            })
          );
        }
        break;
      case 'hr':
        children.push(
          new Paragraph({
            spacing: { before: 120, after: 120 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000', space: 1 } },
            children: [],
          })
        );
        break;
      case 'code': {
        const paras = b.lines.map(
          (line) =>
            new Paragraph({
              style: 'CodeBlock',
              children: [new TextRun({ font: MONO, size: SZ_CODE, text: line.replace(/\t/g, '    ') })],
            })
        );
        children.push(
          new Table({
            width: { size: TEXT_W, type: WidthType.DXA },
            columnWidths: [TEXT_W],
            layout: TableLayoutType.FIXED,
            borders: TABLE_BORDERS,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: TEXT_W, type: WidthType.DXA },
                    margins: { top: 80, bottom: 80, left: 120, right: 120 },
                    borders: TABLE_BORDERS,
                    children: paras,
                  }),
                ],
              }),
            ],
          })
        );
        children.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
        break;
      }
      case 'table':
        children.push(buildTable(b.header, b.rows, TEXT_W, {}));
        children.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
        break;
      default:
        break;
    }
  }
  return children;
}

/* ------------------------------------------------------------------ footer */

function buildFooter() {
  return new Footer({
    children: [
      new Paragraph({
        spacing: { before: 60, after: 0 },
        tabStops: [{ type: TabStopType.RIGHT, position: TEXT_W, leader: LeaderType.DOT }],
        children: [
          new TextRun({ font: FONT, size: SZ_FOOTER, text: FOOTER_TEXT }),
          new TextRun({ children: [new Tab()] }),
          new TextRun({ font: FONT, size: SZ_FOOTER, children: [PageNumber.CURRENT] }),
        ],
      }),
    ],
  });
}

function buildSection(children) {
  return {
    properties: {
      page: {
        size: { width: PAGE_W, height: PAGE_H },
        margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN },
      },
    },
    footers: { default: buildFooter() },
    children,
  };
}

/* ------------------------------------------------------------------- main */

function readLab(file) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8');
}

function buildLabDocument(md) {
  const blocks = parseBlocks(md);
  return new Document({
    creator: 'Nguyễn Văn Trãi',
    title: (blocks.find((b) => b.type === 'heading' && b.level === 1) || {}).text || 'Phiếu báo cáo',
    description: 'INT1306_CLC - Cấu trúc dữ liệu và Giải thuật',
    styles: buildStyles(),
    numbering: numberingConfig(),
    sections: [buildSection(blocksToChildren(blocks))],
  });
}

function titlePageChildren() {
  const line = (text, size, bold, spacingAfter) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: spacingAfter === undefined ? 120 : spacingAfter },
      children: [new TextRun({ font: FONT, size, bold: !!bold, color: '000000', text })],
    });
  return [
    line('HỌC VIỆN CÔNG NGHỆ BƯU CHÍNH VIỄN THÔNG', SZ_H3, true, 60),
    line('Cơ sở TP. Hồ Chí Minh', SZ_BODY, false, 600),
    line('PHIẾU BÁO CÁO BÀI THỰC HÀNH', 32, true, 120),
    line('Buổi 1 — Chương 1 & 2', SZ_H2, false, 60),
    line('Cấu trúc dữ liệu và Giải thuật (INT1306_CLC)', SZ_BODY, false, 600),
    line('Nguyễn Văn Trãi', SZ_H2, true, 60),
    line('MSSV: N25DECE085', SZ_BODY, false, 40),
    line('Lớp: E25CQCE02-N', SZ_BODY, false, 600),
    line('Gồm 4 lab: Lab 1A, Lab 2A, Lab 1B, Lab 2B', SZ_BODY, false, 0),
  ];
}

async function buildCombinedDocument(order) {
  const children = [];
  children.push(...titlePageChildren());
  children.push(new Paragraph({ children: [new PageBreak()] }));

  // tieu de "Muc luc" - dung danh paragrap thuong de khong xuat hien trong TOC
  children.push(
    new Paragraph({
      spacing: { after: 240 },
      children: [new TextRun({ font: FONT, size: SZ_H1, bold: true, color: '000000', text: 'Mục lục' })],
    })
  );
  // TOC phai nam truc tiep trong body (khong bo trong Paragraph)
  children.push(new TableOfContents('Mục lục', { hyperlink: true, headingStyleRange: '1-3' }));
  children.push(new Paragraph({ spacing: { after: 240 }, children: [] }));
  children.push(new Paragraph({ children: [new PageBreak()] }));

  for (let k = 0; k < order.length; k++) {
    const md = readLab(order[k].file);
    const blocks = parseBlocks(md);
    const labChildren = blocksToChildren(blocks);
    if (k > 0) labChildren.unshift(new Paragraph({ children: [new PageBreak()] }));
    children.push(...labChildren);
  }

  return new Document({
    creator: 'Nguyễn Văn Trãi',
    title: 'Phiếu báo cáo — Buổi 1 (INT1306_CLC)',
    description: 'Tổng hợp 4 lab: 1A, 2A, 1B, 2B',
    // để Word tự cập nhật mục lục (TOC) khi mở file
    features: { updateFields: true },
    styles: buildStyles(),
    numbering: numberingConfig(),
    sections: [buildSection(children)],
  });
}

async function writeDoc(doc, outFile) {
  const buffer = await Packer.toBuffer(doc);
  const out = path.join(ROOT, outFile);
  fs.writeFileSync(out, buffer);
  console.log('  -> ' + outFile + '  (' + Math.round(buffer.length / 1024) + ' KB)');
}

async function main() {
  console.log('Sinh file .docx tu file .md:');
  for (const lab of LABS) {
    const md = readLab(lab.file);
    await writeDoc(buildLabDocument(md), lab.out);
  }
  const order = [
    LABS[0], // 1A
    LABS[2], // 2A
    LABS[1], // 1B
    LABS[3], // 2B
  ];
  await writeDoc(await buildCombinedDocument(order), 'PHIEU_BAO_CAO_BUOI1.docx');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
