import { readFile, writeFile } from "node:fs/promises";

const resume = JSON.parse(
  await readFile(new URL("../src/data/resume.json", import.meta.url), "utf8"),
);
const outputUrl = new URL("../public/Benedict-Ian-D-Branda-CV.pdf", import.meta.url);
const pageWidth = 595.28;
const pageHeight = 841.89;
const margin = 44;
const contentWidth = pageWidth - margin * 2;
const colors = {
  accent: [0.79, 0.39, 0.25],
  dark: [0.08, 0.13, 0.19],
  ink: [0.12, 0.17, 0.22],
  muted: [0.36, 0.41, 0.45],
  rule: [0.83, 0.85, 0.86],
  white: [0.98, 0.98, 0.97],
};

function ascii(value) {
  return String(value)
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "-");
}

function escapePdfText(value) {
  return ascii(value).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

function formatColor(color) {
  return color.map((component) => component.toFixed(3)).join(" ");
}

function wrapText(value, width, size) {
  const maxCharacters = Math.max(12, Math.floor(width / (size * 0.51)));
  const words = ascii(value).split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxCharacters && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function makePage() {
  const commands = [];
  let cursor = pageHeight - 124;

  function drawText(value, x, y, size, font = "F1", color = colors.ink) {
    commands.push(
      `${formatColor(color)} rg BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(value)}) Tj ET`,
    );
  }

  function drawRule(y, color = colors.rule) {
    commands.push(
      `${formatColor(color)} RG 0.7 w ${margin} ${y.toFixed(2)} m ${(pageWidth - margin).toFixed(2)} ${y.toFixed(2)} l S`,
    );
  }

  function ensureSpace(height) {
    if (cursor - height < 52) {
      throw new Error("CV content exceeded the planned page layout.");
    }
  }

  function drawSection(title) {
    ensureSpace(28);
    drawText(title.toUpperCase(), margin, cursor, 9.2, "F2", colors.accent);
    drawRule(cursor - 5);
    cursor -= 20;
  }

  function drawParagraph(value) {
    const lines = wrapText(value, contentWidth, 9);
    ensureSpace(lines.length * 12);
    for (const line of lines) {
      drawText(line, margin, cursor, 9, "F1", colors.muted);
      cursor -= 12;
    }
    cursor -= 2;
  }

  function drawSkills() {
    const columnGap = 24;
    const columnWidth = (contentWidth - columnGap) / 2;

    for (let index = 0; index < resume.skills.length; index += 2) {
      const groups = resume.skills.slice(index, index + 2);
      const rowHeight = Math.max(
        ...groups.map((group) => {
          const valueLines = wrapText(group.items.join(" | "), columnWidth, 8);
          return 12 + valueLines.length * 10;
        }),
      );
      ensureSpace(rowHeight + 10);

      groups.forEach((group, columnIndex) => {
        const x = margin + columnIndex * (columnWidth + columnGap);
        drawText(group.name, x, cursor, 8.4, "F2", colors.ink);
        const lines = wrapText(group.items.join(" | "), columnWidth, 8);
        lines.forEach((line, lineIndex) => {
          drawText(line, x, cursor - 12 - lineIndex * 10, 8, "F1", colors.muted);
        });
      });

      cursor -= rowHeight + 10;
    }
  }

  function drawRole(role) {
    const subtitle = `${role.employer} | ${role.tenure}`;
    const subtitleLines = wrapText(subtitle, contentWidth, 8.2);
    const bullets = role.responsibilities.map((item) =>
      wrapText(item, contentWidth - 14, 8.4),
    );
    const roleHeight =
      27 +
      subtitleLines.length * 10 +
      bullets.reduce((height, lines) => height + lines.length * 11 + 3, 0);
    ensureSpace(roleHeight);

    drawText(role.title, margin, cursor, 10.2, "F2", colors.ink);
    cursor -= 13;
    subtitleLines.forEach((line) => {
      drawText(line, margin, cursor, 8.2, "F3", colors.muted);
      cursor -= 10;
    });
    cursor -= 4;

    for (const lines of bullets) {
      commands.push(
        `${formatColor(colors.accent)} rg ${margin + 1} ${(cursor + 2).toFixed(2)} 3 3 re f`,
      );
      lines.forEach((line, lineIndex) => {
        drawText(line, margin + 10, cursor - lineIndex * 11, 8.4, "F1", colors.muted);
      });
      cursor -= lines.length * 11 + 3;
    }
    cursor -= 8;
  }

  commands.push(
    `${formatColor(colors.dark)} rg 0 ${(pageHeight - 102).toFixed(2)} ${pageWidth} 102 re f`,
  );
  commands.push(
    `${formatColor(colors.accent)} rg 0 ${(pageHeight - 102).toFixed(2)} ${pageWidth} 3 re f`,
  );
  drawText(resume.name, margin, pageHeight - 48, 24, "F2", colors.white);
  drawText(resume.title.toUpperCase(), margin, pageHeight - 69, 10, "F2", colors.accent);
  drawText(
    `${resume.contact.email}  |  ${resume.contact.phone}  |  ${resume.contact.location}`,
    margin,
    pageHeight - 88,
    8.5,
    "F1",
    colors.white,
  );

  return {
    commands,
    drawParagraph,
    drawRole,
    drawSection,
    drawSkills,
    drawRule,
    drawText,
    get cursor() {
      return cursor;
    },
    set cursor(value) {
      cursor = value;
    },
  };
}

const pages = [];
const firstPage = makePage();
firstPage.drawSection("Professional Summary");
firstPage.drawParagraph(resume.summary);
firstPage.drawSection("Technical Skills");
firstPage.drawSkills();
firstPage.drawSection("Professional Experience");
resume.experience.slice(0, 2).forEach(firstPage.drawRole);
pages.push(firstPage);

const secondPage = makePage();
secondPage.drawSection("Professional Experience - Continued");
resume.experience.slice(2).forEach(secondPage.drawRole);
secondPage.drawSection("Education");
secondPage.drawText(
  resume.education.degree,
  margin,
  secondPage.cursor,
  10,
  "F2",
  colors.ink,
);
secondPage.cursor -= 14;
secondPage.drawText(
  resume.education.school,
  margin,
  secondPage.cursor,
  8.5,
  "F1",
  colors.muted,
);
secondPage.cursor -= 12;
secondPage.drawText(
  resume.education.years,
  margin,
  secondPage.cursor,
  8.5,
  "F3",
  colors.muted,
);
pages.push(secondPage);

for (const [index, page] of pages.entries()) {
  page.drawRule(40);
  page.drawText(
    `${resume.name}  |  CURRICULUM VITAE`,
    margin,
    26,
    7,
    "F1",
    colors.muted,
  );
  page.drawText(`PAGE ${index + 1} OF ${pages.length}`, pageWidth - 100, 26, 7, "F1", colors.muted);
}

const objects = [];
objects[1] = Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "ascii");
objects[3] = Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "ascii");
objects[4] = Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>", "ascii");
objects[5] = Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>", "ascii");

const pageObjectIds = pages.map((_, index) => 6 + index * 2);
objects[2] = Buffer.from(
  `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`,
  "ascii",
);

pages.forEach((page, index) => {
  const pageObjectId = 6 + index * 2;
  const contentObjectId = pageObjectId + 1;
  const stream = Buffer.from(page.commands.join("\n"), "ascii");
  objects[pageObjectId] = Buffer.from(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjectId} 0 R >>`,
    "ascii",
  );
  objects[contentObjectId] = Buffer.concat([
    Buffer.from(`<< /Length ${stream.length} >>\nstream\n`, "ascii"),
    stream,
    Buffer.from("\nendstream", "ascii"),
  ]);
});

const infoObjectId = 6 + pages.length * 2;
objects[infoObjectId] = Buffer.from(
  `<< /Title (${escapePdfText(`${resume.name} - CV`)}) /Author (${escapePdfText(resume.name)}) /Subject (Software Development Engineer in Test) >>`,
  "ascii",
);

const chunks = [Buffer.from("%PDF-1.4\n%CVGEN\n", "ascii")];
const offsets = [0];
let offset = chunks[0].length;

for (let objectId = 1; objectId < objects.length; objectId += 1) {
  const header = Buffer.from(`${objectId} 0 obj\n`, "ascii");
  const footer = Buffer.from("\nendobj\n", "ascii");
  offsets[objectId] = offset;
  chunks.push(header, objects[objectId], footer);
  offset += header.length + objects[objectId].length + footer.length;
}

const xrefOffset = offset;
const xref = [
  `xref\n0 ${objects.length}\n`,
  "0000000000 65535 f \n",
  ...offsets.slice(1).map((entry) => `${String(entry).padStart(10, "0")} 00000 n \n`),
].join("");
chunks.push(
  Buffer.from(
    `${xref}trailer\n<< /Size ${objects.length} /Root 1 0 R /Info ${infoObjectId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
    "ascii",
  ),
);

await writeFile(outputUrl, Buffer.concat(chunks));
console.log(`Generated ${outputUrl.pathname} (${pages.length} pages).`);
