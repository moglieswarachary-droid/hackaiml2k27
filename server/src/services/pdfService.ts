import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { env } from '../config/env.js';

export interface IndividualCardPayload {
  cardNumber: string;
  participantCode: string;
  fullName: string;
  collegeName: string;
  department: string;
  teamName: string | null;
  teamCode: string | null;
  role: string;
  photoUrl: string | null;
  verifyToken: string;
  hackathonName: string;
  edition: string;
  institutionName: string;
  departmentName: string;
  venue: string;
  officialEmail: string;
  emergencyContact: string;
}

export interface TeamPassPayload {
  cardNumber: string;
  teamCode: string;
  teamName: string;
  collegeName: string;
  trackName: string;
  leaderName: string;
  members: Array<{ fullName: string; participantCode: string; role: string }>;
  verifyToken: string;
  hackathonName: string;
  edition: string;
  institutionName: string;
}

async function generateQRPngBuffer(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: 'png',
    width: 240,
    margin: 1,
    color: { dark: '#07080D', light: '#FFFFFF' },
  });
}

function drawBadgeFront(
  doc: PDFKit.PDFDocument,
  card: IndividualCardPayload,
  qrBuffer: Buffer,
  x: number,
  y: number,
  w: number,
  h: number
) {
  // Deep Midnight Charcoal card background
  doc.save();
  doc.roundedRect(x, y, w, h, 10).fill('#0B0D14');
  doc.roundedRect(x, y, w, h, 10).lineWidth(1.2).stroke('#7C3AED');

  // Top accent bar
  doc.rect(x, y + 8, w, 4).fill('#22D3EE');

  // Header: Institution & Event
  doc
    .fillColor('#22D3EE')
    .font('Helvetica-Bold')
    .fontSize(7)
    .text(card.institutionName.toUpperCase(), x + 14, y + 18, { width: w - 28 });

  doc
    .fillColor('#94A3B8')
    .font('Helvetica')
    .fontSize(6)
    .text('CSE (AI & ML) • NATIONAL HACKATHON', x + 14, y + 27, { width: w - 28 });

  doc
    .fillColor('#F8FAFC')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(`${card.hackathonName} ${card.edition}`, x + 14, y + 39, { width: w - 28 });

  // Photo or Avatar box
  const photoSize = 54;
  const photoX = x + 14;
  const photoY = y + 66;
  doc.roundedRect(photoX, photoY, photoSize, photoSize, 6).fill('#141722');
  doc.roundedRect(photoX, photoY, photoSize, photoSize, 6).lineWidth(1).stroke('#334155');

  let photoDrawn = false;
  if (card.photoUrl && card.photoUrl.startsWith('/uploads/')) {
    const localPath = path.join(env.uploadsDir, path.basename(card.photoUrl));
    if (fs.existsSync(localPath)) {
      try {
        doc.image(localPath, photoX + 2, photoY + 2, {
          fit: [photoSize - 4, photoSize - 4],
          align: 'center',
          valign: 'center',
        });
        photoDrawn = true;
      } catch {
        photoDrawn = false;
      }
    }
  }
  if (!photoDrawn) {
    const initials = card.fullName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    doc
      .fillColor('#8B5CF6')
      .font('Helvetica-Bold')
      .fontSize(18)
      .text(initials, photoX, photoY + 18, { width: photoSize, align: 'center' });
  }

  // Participant Identity
  const infoX = photoX + photoSize + 10;
  const infoW = w - (photoSize + 38);
  doc
    .fillColor('#F8FAFC')
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(card.fullName, infoX, photoY, { width: infoW, ellipsis: true });

  doc
    .fillColor('#F59E0B')
    .font('Courier-Bold')
    .fontSize(8.5)
    .text(card.participantCode, infoX, photoY + 18, { width: infoW });

  doc
    .fillColor('#22D3EE')
    .font('Helvetica-Bold')
    .fontSize(7)
    .text(card.role.toUpperCase(), infoX, photoY + 32, { width: infoW });

  if (card.teamName) {
    doc
      .fillColor('#CBD5E1')
      .font('Helvetica')
      .fontSize(7.5)
      .text(`Team: ${card.teamName}`, infoX, photoY + 44, { width: infoW, ellipsis: true });
  }

  // College & Dept
  doc
    .fillColor('#94A3B8')
    .font('Helvetica')
    .fontSize(7)
    .text(`College: ${card.collegeName}`, x + 14, y + 132, { width: w - 28, ellipsis: true });
  doc
    .fillColor('#94A3B8')
    .font('Helvetica')
    .fontSize(7)
    .text(`Dept: ${card.department}`, x + 14, y + 143, { width: w - 28, ellipsis: true });

  // QR Box
  const qrSize = 72;
  const qrX = x + w - qrSize - 14;
  const qrY = y + h - qrSize - 16;
  doc.roundedRect(qrX - 4, qrY - 4, qrSize + 8, qrSize + 8, 4).fill('#FFFFFF');
  doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });

  // Validity & Card Number
  doc
    .fillColor('#64748B')
    .font('Courier')
    .fontSize(6.5)
    .text(`CARD: ${card.cardNumber}`, x + 14, y + h - 38, { width: w - qrSize - 36 });
  doc
    .fillColor('#10B981')
    .font('Helvetica-Bold')
    .fontSize(7)
    .text(`VALID • ${card.edition}`, x + 14, y + h - 26, { width: w - qrSize - 36 });

  doc.restore();
}

function drawBadgeBack(
  doc: PDFKit.PDFDocument,
  card: IndividualCardPayload,
  qrBuffer: Buffer,
  x: number,
  y: number,
  w: number,
  h: number
) {
  doc.save();
  doc.roundedRect(x, y, w, h, 10).fill('#0E1017');
  doc.roundedRect(x, y, w, h, 10).lineWidth(1).stroke('#334155');

  doc
    .fillColor('#8B5CF6')
    .font('Helvetica-Bold')
    .fontSize(8)
    .text('ORGANIZER & VERIFICATION', x + 14, y + 18, { width: w - 28 });

  doc
    .fillColor('#E2E8F0')
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .text(card.institutionName, x + 14, y + 34, { width: w - 28 });
  doc
    .fillColor('#94A3B8')
    .font('Helvetica')
    .fontSize(7)
    .text(card.departmentName, x + 14, y + 45, { width: w - 28 });

  doc
    .fillColor('#CBD5E1')
    .font('Helvetica')
    .fontSize(7)
    .text(`Venue: ${card.venue}`, x + 14, y + 68, { width: w - 28 });
  doc
    .fillColor('#CBD5E1')
    .font('Helvetica')
    .fontSize(7)
    .text(`Official Email: ${card.officialEmail}`, x + 14, y + 90, { width: w - 28 });
  doc
    .fillColor('#F59E0B')
    .font('Helvetica-Bold')
    .fontSize(7)
    .text(`Emergency Contact: ${card.emergencyContact}`, x + 14, y + 103, { width: w - 28 });

  doc
    .fillColor('#94A3B8')
    .font('Helvetica-Bold')
    .fontSize(7)
    .text('IMPORTANT INSTRUCTIONS:', x + 14, y + 124, { width: w - 28 });
  doc
    .fillColor('#94A3B8')
    .font('Helvetica')
    .fontSize(6.5)
    .text(
      '• Carry this badge (digital or printed) at all times inside the venue.\n• Present QR code at check-in desks.\n• Non-transferable. Revoked passes are rejected on scan.',
      x + 14,
      y + 135,
      { width: w - 28 }
    );

  const qrSize = 54;
  doc.roundedRect(x + 14, y + h - qrSize - 16, qrSize + 6, qrSize + 6, 4).fill('#FFFFFF');
  doc.image(qrBuffer, x + 17, y + h - qrSize - 13, { width: qrSize, height: qrSize });

  doc
    .fillColor('#64748B')
    .font('Courier')
    .fontSize(6.5)
    .text(`REF: ${card.cardNumber}\nPID: ${card.participantCode}`, x + 82, y + h - 54, {
      width: w - 96,
    });

  doc.restore();
}

export async function buildIndividualIDCardPdf(card: IndividualCardPayload): Promise<Buffer> {
  const verifyUrl = `${env.clientUrl}/verify/${card.verifyToken}`;
  const qrBuffer = await generateQRPngBuffer(verifyUrl);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 36 });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#07080D');
    doc
      .fillColor('#F8FAFC')
      .font('Helvetica-Bold')
      .fontSize(14)
      .text(`${card.hackathonName} — Official Digital Participant ID Card`, 36, 36);
    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(9)
      .text('Print-ready Front & Back Conference Badge', 36, 56);

    const cardW = 240;
    const cardH = 260;
    drawBadgeFront(doc, card, qrBuffer, 42, 95, cardW, cardH);
    drawBadgeBack(doc, card, qrBuffer, 310, 95, cardW, cardH);

    doc.end();
  });
}

export async function buildTeamPassPdf(pass: TeamPassPayload): Promise<Buffer> {
  const verifyUrl = `${env.clientUrl}/verify/${pass.verifyToken}`;
  const qrBuffer = await generateQRPngBuffer(verifyUrl);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 36 });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#07080D');

    const x = 42;
    const y = 60;
    const w = doc.page.width - 84;
    const h = 360;

    doc.roundedRect(x, y, w, h, 12).fill('#0E1017');
    doc.roundedRect(x, y, w, h, 12).lineWidth(1.5).stroke('#22D3EE');

    doc
      .fillColor('#22D3EE')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text(`${pass.institutionName.toUpperCase()} • OFFICIAL TEAM IDENTITY PASS`, x + 24, y + 24);

    doc
      .fillColor('#F8FAFC')
      .font('Helvetica-Bold')
      .fontSize(20)
      .text(pass.teamName, x + 24, y + 44);

    doc
      .fillColor('#F59E0B')
      .font('Courier-Bold')
      .fontSize(12)
      .text(`TEAM ID: ${pass.teamCode}   |   PASS: ${pass.cardNumber}`, x + 24, y + 74);

    doc
      .fillColor('#CBD5E1')
      .font('Helvetica')
      .fontSize(10)
      .text(`Track: ${pass.trackName}   •   College: ${pass.collegeName}`, x + 24, y + 98);

    doc
      .fillColor('#8B5CF6')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text('TEAM ROSTER', x + 24, y + 132);

    let rowY = y + 152;
    for (const m of pass.members) {
      doc
        .fillColor('#F8FAFC')
        .font('Helvetica-Bold')
        .fontSize(10)
        .text(`${m.fullName} (${m.role})`, x + 24, rowY);
      doc
        .fillColor('#22D3EE')
        .font('Courier')
        .fontSize(10)
        .text(m.participantCode, x + 260, rowY);
      rowY += 22;
    }

    const qrSize = 110;
    doc.roundedRect(x + w - qrSize - 28, y + 130, qrSize + 10, qrSize + 10, 6).fill('#FFFFFF');
    doc.image(qrBuffer, x + w - qrSize - 23, y + 135, { width: qrSize, height: qrSize });

    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(8)
      .text(`${pass.hackathonName} ${pass.edition} • Scan QR to verify team roster`, x + 24, y + h - 30);

    doc.end();
  });
}

export async function buildBulkIDCardsPdf(cards: IndividualCardPayload[]): Promise<Buffer> {
  const qrBuffers = await Promise.all(
    cards.map((c) => generateQRPngBuffer(`${env.clientUrl}/verify/${c.verifyToken}`))
  );

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 24 });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const cardW = 240;
    const cardH = 260;
    const positions = [
      { x: 42, y: 60 },
      { x: 310, y: 60 },
      { x: 42, y: 350 },
      { x: 310, y: 350 },
    ];

    for (let i = 0; i < cards.length; i++) {
      const slot = i % 4;
      if (slot === 0) {
        if (i > 0) doc.addPage();
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#07080D');
        doc
          .fillColor('#94A3B8')
          .font('Helvetica-Bold')
          .fontSize(9)
          .text(`KEC HACKATHON — CHECK-IN DESK BATCH BADGE SHEET (Page ${Math.floor(i / 4) + 1})`, 42, 28);
      }
      const pos = positions[slot];
      drawBadgeFront(doc, cards[i], qrBuffers[i], pos.x, pos.y, cardW, cardH);
    }

    doc.end();
  });
}
