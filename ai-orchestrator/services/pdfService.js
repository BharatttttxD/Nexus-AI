const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const REPORTS_DIR = path.join(__dirname, '..', 'reports');

// Ensure reports directory exists
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

/**
 * Generates a styled, publication-ready PDF report using PDFKit
 * @param {Object} options
 * @param {string} options.reportId
 * @param {string} options.title
 * @param {string} options.topic
 * @param {string} options.summary
 * @param {Array<{heading: string, content: string}>} options.sections
 * @returns {Promise<string>} File path to generated PDF
 */
function generatePdfReport({ reportId, title, topic, summary, sections = [] }) {
  return new Promise((resolve, reject) => {
    try {
      const filePath = path.join(REPORTS_DIR, `${reportId}.pdf`);
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: title,
          Author: 'NexusAI Media Agent',
          Subject: topic
        }
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      // --- Header Banner ---
      doc
        .rect(0, 0, doc.page.width, 90)
        .fill('#0B0F19');

      doc
        .fontSize(22)
        .fillColor('#10B981')
        .text('NEXUS AI', 50, 25, { characterSpacing: 2 });

      doc
        .fontSize(11)
        .fillColor('#94A3B8')
        .text('Autonomous Multi-Agent Intelligence Platform — Research Brief', 50, 52);

      doc.moveDown(4);

      // --- Report Title & Metadata ---
      doc
        .fontSize(20)
        .fillColor('#0F172A')
        .text(title || 'Deep Research & Analysis Dossier', 50, 120);

      doc.moveDown(0.4);

      // Divider Line
      doc
        .strokeColor('#E2E8F0')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(doc.page.width - 50, doc.y)
        .stroke();

      doc.moveDown(0.8);

      // Metadata Table
      doc.fontSize(9).fillColor('#64748B');
      const dateStr = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      doc.text(`Generated: ${dateStr}  |  Agent: Media & Research Specialist  |  Doc ID: ${reportId}`);
      doc.moveDown(1.5);

      // --- Executive Summary Box ---
      if (summary) {
        doc.fontSize(14).fillColor('#0F172A').text('1. Executive Summary', { underline: false });
        doc.moveDown(0.5);

        const summaryY = doc.y;
        doc
          .roundedRect(50, summaryY, doc.page.width - 100, 75, 4)
          .fill('#F8FAFC');

        doc
          .fontSize(10)
          .fillColor('#334155')
          .text(summary, 65, summaryY + 12, {
            width: doc.page.width - 130,
            lineGap: 4
          });

        doc.y = summaryY + 90;
      }

      // --- Body Sections ---
      if (sections && sections.length > 0) {
        sections.forEach((sec, idx) => {
          doc.moveDown(1);
          doc
            .fontSize(13)
            .fillColor('#0F172A')
            .text(`${idx + 2}. ${sec.heading}`);
          
          doc.moveDown(0.4);
          doc
            .fontSize(10)
            .fillColor('#334155')
            .text(sec.content, {
              lineGap: 4,
              align: 'justify'
            });
        });
      }

      // --- Footer ---
      const pageHeight = doc.page.height;
      doc
        .fontSize(8)
        .fillColor('#94A3B8')
        .text(
          'NexusAI Platform • Multi-Agent Autonomous Research Engine • Confidential & Automated',
          50,
          pageHeight - 40,
          { align: 'center', width: doc.page.width - 100 }
        );

      doc.end();

      writeStream.on('finish', () => resolve(filePath));
      writeStream.on('error', (err) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generatePdfReport, REPORTS_DIR };
