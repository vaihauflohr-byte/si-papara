// Parcours d'entraînement BTS 2 : ce que partagent les documents Word (étape 1 : entrainement.js ; étape 2 : etape2.js) :
// typographie, paragraphes, tableaux, figures, en-tête et pied de page.
//   const { W, C, t, para, table, … } = require("./commun-word.js")({ logo: fs.readFileSync("logo.png"), images: "dossier des figures" });
const fs = require("fs");
const path = require("path");
const docx = require("docx");
const {
  Document, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, Header, Footer,
  AlignmentType, WidthType, ShadingType, BorderStyle, VerticalAlign, LevelFormat, PageNumber,
  PositionalTab, PositionalTabAlignment, PositionalTabRelativeTo, PositionalTabLeader,
  TableLayoutType, HeadingLevel, LineRuleType,
} = docx;

module.exports = ({ logo: LOGO, images: DIR_IMG }) => {
const W = 9864;
const C = { bleu: "1F3864", bleu2: "2E5597", gris: "595959", clair: "DCE6F1", tresclair: "F2F5FA", bord: "8EA9C8", ligne: "B4C6E7", fond: "EEF3FA",
  rouge: "C00000", rougeClair: "FDE4E1", orange: "8A5A00", orangeClair: "FFF2D2", vert: "146C43", vertClair: "DFF2E7" };
const NB = " ";

// ---------- typographie française ----------
function fr(s) {
  if (s == null) return "";
  return String(s)
    .replace(/'/g, "’")
    .replace(/ ([:;!?»])/g, NB + "$1")
    .replace(/« /g, "«" + NB)
    .replace(/(\d) (?=\d{3}(?!\d))/g, "$1" + NB)
    .replace(/(\d) (?=(%|[A-Za-zµΩ°][A-Za-z³²/·]{0,5})(?![A-Za-z]))/g, "$1" + NB)
    .replace(/ (—|–) /g, NB + "$1 ")
    .replace(/ ([=<>≤≥×±≈]) /g, NB + "$1" + NB)
    .replace(/(^|[\s(])([≤≥<>≈]) (?=\d)/g, "$1$2" + NB);
}
const maj1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const min1 = (s) => (/^.[a-zàâçéèêëîïôûùüÿœ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);   // « TGBT » reste en capitales

// ---------- briques ----------
const t = (text, o = {}) => new TextRun(Object.assign({ text: fr(text) }, o));
function para(content, o = {}) {
  const children = Array.isArray(content) ? content : [typeof content === "string" ? t(content, o.run || {}) : content];
  return new Paragraph({ children, alignment: o.align, spacing: o.spacing, keepNext: o.keepNext, indent: o.indent });
}
const h1 = (text, saut = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: saut, children: [t(text)] });
const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t(text)] });
const h3 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [t(text)] });
function puce(content, niveau = 0, o = {}) {
  const children = Array.isArray(content) ? content : [t(content, o.run || {})];
  return new Paragraph({ numbering: { reference: "puces", level: niveau }, children, spacing: { after: niveau ? 20 : 40 }, keepNext: o.keepNext });
}
const numero = (content, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: Array.isArray(content) ? content : [t(content)], spacing: { after: 50 } });
function cp(content, o = {}) {
  const children = Array.isArray(content) ? content : [t(content, { bold: o.bold, italics: o.italics, color: o.color, size: o.size })];
  return new Paragraph({ style: "Cellule", alignment: o.align, children, keepNext: o.keepNext, spacing: o.spacing });
}
const cpuce = (text, o = {}) => new Paragraph({ style: "Cellule", numbering: { reference: "puces-t", level: 0 }, children: [t(text, { size: o.size, italics: o.italics, color: o.color, bold: o.bold })] });
const B = (sz = 4, col = C.bord) => ({ style: BorderStyle.SINGLE, size: sz, color: col });
const SANS = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const bordures = () => ({ top: B(6), bottom: B(6), left: B(6), right: B(6), insideHorizontal: B(4, C.ligne), insideVertical: B(4, C.ligne) });
function cell(content, o = {}) {
  const children = (Array.isArray(content) ? content : [content]).filter(Boolean).map((c) => (typeof c === "string" ? cp(c, o) : c));
  const opts = {
    width: { size: o.w, type: WidthType.DXA },
    verticalAlign: o.v || VerticalAlign.TOP,
    margins: { top: o.mt != null ? o.mt : 45, bottom: o.mb != null ? o.mb : 45, left: 90, right: 90 },
    children: children.length ? children : [cp("")],
  };
  if (o.span) opts.columnSpan = o.span;
  if (o.fill) opts.shading = { fill: o.fill, type: ShadingType.CLEAR, color: "auto" };
  if (o.borders) opts.borders = o.borders;
  return new TableCell(opts);
}
const row = (cells, o = {}) => new TableRow({ children: cells, tableHeader: !!o.entete, cantSplit: o.cantSplit !== false, height: o.h ? { value: o.h, rule: "atLeast" } : undefined });
function table(widths, rows, o = {}) {
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, borders: o.borders || bordures(), rows });
}
const entete = (titres, widths, aligns = []) =>
  row(titres.map((x, i) => cell(cp(x, { bold: true, size: 17, color: C.bleu, align: aligns[i] }), { w: widths[i], fill: C.clair, v: VerticalAlign.CENTER })), { entete: true });
const apres = (sz = 120) => new Paragraph({ spacing: { before: 0, after: sz }, children: [] });
const encadre = (content, o = {}) => new Paragraph({
  children: Array.isArray(content) ? content : [t(content, { italics: o.italics !== false, color: o.color || C.bleu })],
  spacing: { before: 60, after: 160, line: 276 }, indent: { left: 160, right: 160 },
  border: { left: { style: BorderStyle.SINGLE, size: 24, color: o.trait || C.bleu2, space: 10 } },
  shading: { type: ShadingType.CLEAR, fill: o.fond || C.fond, color: "auto" },
  keepNext: o.keepNext,
});
function largeurs(cols, lignes, total = W) {
  const n = cols.length;
  const m = cols.map((c, j) => {
    const L = [String(c).length + 2].concat(lignes.map((l) => Math.min(String(l[j] == null ? "" : l[j]).length, 90)));
    const moy = L.reduce((a, b) => a + b, 0) / L.length;
    return Math.max(Math.max(...L) * 0.5 + moy * 0.5, 7);
  });
  const p = m.map((x) => Math.pow(x, 0.85));
  const s = p.reduce((a, b) => a + b, 0);
  const w = p.map((x, j) => Math.max(Math.round((x / s) * total), n > 3 ? 850 : 1200, String(cols[j]).length * 105 + 200));
  w[w.indexOf(Math.max(...w))] += total - w.reduce((a, b) => a + b, 0);
  return w;
}
function tableDonnees(tb) {
  const w = largeurs(tb.cols, tb.lignes);
  return table(w, [entete(tb.cols, w)].concat(tb.lignes.map((l) => row(l.map((x, i) => cell(cp(x, { bold: i === 0 }), { w: w[i] }))))));
}
const CASE = () => new TextRun({ text: "☐", font: "Segoe UI Symbol", size: 18 });
function dimPng(buf) { return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }; }
function figure(fichier, legende) {
  const f = path.join(DIR_IMG, fichier);
  if (!fs.existsSync(f)) return [];
  const img = fs.readFileSync(f), d = dimPng(img), largeur = 640;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 80, after: 40 }, children: [new ImageRun({ type: "png", data: img, transformation: { width: largeur, height: Math.round((largeur * d.h) / d.w) } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [t(legende, { italics: true, size: 17, color: C.gris })] }),
  ];
}
const nomFichier = (s) => s.replace(/[\\/:*?"<>|]/g, "") + ".docx";

// ---------- en-tête et pied de page ----------
function enTete(droite) {
  const logo = new ImageRun({ type: "png", data: LOGO, transformation: { width: 64, height: 51 } });
  const sb = { top: SANS, left: SANS, right: SANS, bottom: B(8, C.bleu) };
  const w = [1250, 5414, 3200];
  return new Header({ children: [
    table(w, [row([
      cell(new Paragraph({ children: [logo], spacing: { before: 0, after: 0, line: 240, lineRule: LineRuleType.AUTO } }), { w: w[0], v: VerticalAlign.CENTER, borders: sb, mt: 0, mb: 60 }),
      cell([
        cp("Ministère de l'Éducation nationale", { size: 15, color: C.gris }),
        cp("Ministère de l'Enseignement supérieur et de la Recherche", { size: 15, color: C.gris }),
        cp("Vice-rectorat de Polynésie française", { size: 15, bold: true, color: C.bleu }),
      ], { w: w[1], v: VerticalAlign.CENTER, borders: sb, mb: 60 }),
      cell([
        cp("BTS Électrotechnique", { size: 15, bold: true, color: C.bleu, align: AlignmentType.RIGHT }),
        cp("Entraînement aux projets U61-U62", { size: 15, color: C.gris, align: AlignmentType.RIGHT }),
        cp(droite, { size: 15, bold: true, color: C.bleu2, align: AlignmentType.RIGHT }),
      ], { w: w[2], v: VerticalAlign.CENTER, borders: sb, mb: 60 }),
    ])], { borders: { top: SANS, bottom: SANS, left: SANS, right: SANS, insideHorizontal: SANS, insideVertical: SANS } }),
    new Paragraph({ spacing: { before: 0, after: 0, line: 120 }, children: [new TextRun({ text: "", size: 4 })] }),
  ] });
}
function piedDePage(texte) {
  return new Footer({ children: [new Paragraph({
    style: "Pied",
    border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.bord, space: 4 } },
    children: [
      t(`Lycée Tuianu Le Gayic — BTS Électrotechnique — ${texte}`),
      new TextRun({ children: [new PositionalTab({ alignment: PositionalTabAlignment.RIGHT, relativeTo: PositionalTabRelativeTo.MARGIN, leader: PositionalTabLeader.NONE }), "Page ", PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES] }),
    ],
  })] });
}
function titre(sur, grand, sous) {
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 40 }, children: [t(sur, { bold: true, size: 20, color: C.bleu2, characterSpacing: 40 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [t(grand, { bold: true, size: 36, color: C.bleu })] }),
    sous ? new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 220 }, children: [t(sous, { size: 22, color: C.gris })] }) : apres(160),
  ];
}
function document(enTeteDroite, pied, titreDoc, children) {
  return new Document({
    title: titreDoc,
    subject: "BTS Électrotechnique — parcours d'entraînement aux projets U61-U62",
    creator: "Équipe pédagogique BTS Électrotechnique — Lycée Tuianu Le Gayic",
    styles: {
      default: { document: { run: { font: "Arial", size: 20, language: { value: "fr-FR" } }, paragraph: { spacing: { after: 80, line: 264, lineRule: LineRuleType.AUTO } } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 27, bold: true, color: C.bleu, font: "Arial" },
          paragraph: { spacing: { before: 0, after: 200 }, outlineLevel: 0, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.bleu, space: 4 } } } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 23, bold: true, color: C.bleu2, font: "Arial" },
          paragraph: { spacing: { before: 220, after: 100 }, outlineLevel: 1, keepNext: true } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 20, bold: true, color: C.bleu, font: "Arial" },
          paragraph: { spacing: { before: 160, after: 60 }, outlineLevel: 2, keepNext: true } },
        { id: "Cellule", name: "Cellule", basedOn: "Normal", quickFormat: true, run: { size: 18 }, paragraph: { spacing: { before: 0, after: 20, line: 240, lineRule: LineRuleType.AUTO } } },
        { id: "Pied", name: "Pied de page dossier", basedOn: "Normal", quickFormat: true, run: { size: 15, color: C.gris }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: LineRuleType.AUTO } } },
      ],
    },
    numbering: { config: [
      { reference: "puces", levels: [
        { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } },
        { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 820, hanging: 260 } } } },
      ] },
      { reference: "puces-t", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 200, hanging: 170 } } } }] },
      { reference: "num-releve", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
      { reference: "num-cdc", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
    ] },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1500, bottom: 1100, left: 1021, right: 1021, header: 500, footer: 500 } } },
      headers: { default: enTete(enTeteDroite) },
      footers: { default: piedDePage(pied) },
      children,
    }],
  });
}

return { docx, W, C, NB, fr, maj1, min1, t, para, h1, h2, h3, puce, numero, cp, cpuce, B, SANS, bordures, cell, row, table, entete, apres, encadre, largeurs, tableDonnees, CASE, dimPng, figure, nomFichier, enTete, piedDePage, titre, document };
};
