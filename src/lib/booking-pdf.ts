/**
 * The appointment slip as a one-page PDF, built in the browser.
 * Canvas renders any script (Latin, Gujarati, Hindi) with no embedded font files.
 */

export interface BookingSlip {
  hospitalName: string;
  hospitalAddress: string;
  phone: string;
  heading: string;
  status: string;
  token: string;
  reference: string;
  rows: Array<{ label: string; value: string; sub?: string }>;
  notes: string[];
  accent: string;
  onAccent: string;
}

const W = 420;
const H = 595;
const SCALE = 3;
const INK = "#0C2A35";
const MUTED = "#56717C";
const LINE = "#D6E6EC";
const TINT = "#F2F8FA";
const FONT = `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif`;

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let line = "";
  for (let word of String(text || "").split(/\s+/).filter(Boolean)) {
    while (ctx.measureText(word).width > maxWidth) {
      let cut = word.length - 1;
      while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > maxWidth) {
        cut--;
      }
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawSlip(doc: Document, s: BookingSlip): HTMLCanvasElement {
  const canvas = doc.createElement("canvas");
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "top";
  const font = (size: number, weight = 600) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
  };
  const M = 28;
  const inner = W - M * 2;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  // Header band
  font(17, 800);
  const nameLines = wrap(ctx, s.hospitalName, inner).slice(0, 2);
  font(10.5, 500);
  const addrLines = wrap(ctx, s.hospitalAddress, inner).slice(0, 2);
  const bandH =
    22 +
    nameLines.length * 21 +
    addrLines.length * 14 +
    (s.phone ? 14 : 0) +
    16;
  ctx.fillStyle = s.accent;
  ctx.fillRect(0, 0, W, bandH);
  ctx.fillStyle = s.onAccent;
  let y = 22;
  font(17, 800);
  for (const l of nameLines) {
    ctx.fillText(l, M, y);
    y += 21;
  }
  font(10.5, 500);
  for (const l of addrLines) {
    ctx.fillText(l, M, y + 2);
    y += 14;
  }
  if (s.phone) ctx.fillText(`Phone ${s.phone}`, M, y + 2);

  // Token, reference and status
  y = bandH + 22;
  const R = 34;
  ctx.fillStyle = s.accent;
  ctx.beginPath();
  ctx.arc(M + R, y + R, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = s.onAccent;
  ctx.textAlign = "center";
  font(8.5, 800);
  ctx.fillText("TOKEN", M + R, y + 14);
  font(26, 800);
  ctx.fillText(s.token, M + R, y + 26);
  ctx.textAlign = "left";

  const tx = M + R * 2 + 16;
  ctx.fillStyle = INK;
  font(16, 800);
  ctx.fillText(s.heading, tx, y + 2);
  ctx.fillStyle = MUTED;
  font(8.5, 800);
  ctx.fillText("BOOKING REFERENCE", tx, y + 27);
  ctx.fillStyle = INK;
  font(15, 800);
  ctx.fillText(s.reference, tx, y + 38);
  ctx.fillStyle = MUTED;
  font(10.5, 700);
  ctx.fillText(s.status, tx, y + 58);

  // Details
  y += R * 2 + 22;
  const labelW = 96;
  for (const row of s.rows) {
    font(12.5, 700);
    const valueLines = wrap(ctx, row.value, inner - labelW - 24);
    font(10.5, 500);
    const subLines = row.sub ? wrap(ctx, row.sub, inner - labelW - 24) : [];
    const rowH = 14 + valueLines.length * 16 + subLines.length * 14;

    ctx.fillStyle = TINT;
    ctx.fillRect(M, y, labelW, rowH);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(M, y, inner, rowH);

    ctx.fillStyle = MUTED;
    font(8.5, 800);
    ctx.fillText(row.label.toUpperCase(), M + 10, y + 10);

    let ly = y + 7;
    ctx.fillStyle = INK;
    font(12.5, 700);
    for (const l of valueLines) {
      ctx.fillText(l, M + labelW + 12, ly);
      ly += 16;
    }
    ctx.fillStyle = MUTED;
    font(10.5, 500);
    for (const l of subLines) {
      ctx.fillText(l, M + labelW + 12, ly);
      ly += 14;
    }
    y += rowH;
  }

  // Notes
  y += 18;
  ctx.fillStyle = MUTED;
  font(10.5, 500);
  for (const note of s.notes) {
    for (const l of wrap(ctx, note, inner)) {
      ctx.fillText(l, M, y);
      y += 14.5;
    }
    y += 5;
  }
  return canvas;
}

function pdfFromJpeg(jpeg: Uint8Array, pxW: number, pxH: number): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  const push = (chunk: string | Uint8Array) => {
    const bytes = typeof chunk === "string" ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    pos += bytes.length;
  };
  const obj = (n: number, body: string, stream?: Uint8Array) => {
    offsets[n] = pos;
    push(`${n} 0 obj\n${body}\n`);
    if (stream) {
      push("stream\n");
      push(stream);
      push("\nendstream\n");
    }
    push("endobj\n");
  };

  const content = enc.encode(`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`);
  push("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`
  );
  obj(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
    jpeg
  );
  obj(5, `<< /Length ${content.length} >>`, content);

  const xref = pos;
  push("xref\n0 6\n0000000000 65535 f \n");
  for (let n = 1; n <= 5; n++) {
    push(`${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
  }
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

export async function bookingSlipPdf(
  doc: Document,
  slip: BookingSlip
): Promise<Blob> {
  await (doc as Document & { fonts?: { ready: Promise<unknown> } }).fonts
    ?.ready;
  const canvas = drawSlip(doc, slip);
  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not render the slip"))),
      "image/jpeg",
      0.92
    )
  );
  return pdfFromJpeg(
    new Uint8Array(await blob.arrayBuffer()),
    canvas.width,
    canvas.height
  );
}
