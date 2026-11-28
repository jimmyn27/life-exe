import fs from 'node:fs/promises';
import { FileBlob, SpreadsheetFile } from '@oai/artifact-tool';

const inputPath = 'C:/Users/jimmy/Downloads/Jobs.xlsx';
const outputDir = 'C:/Life.exe/output/jobs_update';
await fs.mkdir(outputDir, { recursive: true });

const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const summary = await workbook.inspect({
  kind: 'workbook,sheet,table',
  maxChars: 20000,
  tableMaxRows: 20,
  tableMaxCols: 12,
  tableMaxCellChars: 120,
});
await fs.writeFile(`${outputDir}/inspect.ndjson`, summary.ndjson, 'utf8');

for (const sheet of workbook.worksheets.items) {
  const preview = await workbook.render({
    sheetName: sheet.name,
    autoCrop: 'all',
    scale: 1,
    format: 'png',
  });
  const safeName = sheet.name.replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
  await fs.writeFile(`${outputDir}/preview-${safeName}.png`, new Uint8Array(await preview.arrayBuffer()));
}

console.log(summary.ndjson);
