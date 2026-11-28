import fs from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool';

const outputDir = 'C:/Life.exe/outputs/01a0afd1-930e-7332-b2c9-28af2805f220';
const catalogPath = 'C:/Life.exe/src/catalogs/us/fullTimeCareers.ts';
const outputPath = `${outputDir}/job-positions-and-workplaces.xlsx`;
const previewPath = `${outputDir}/job-positions-and-workplaces-preview.png`;

await fs.mkdir(outputDir, { recursive: true });
const source = await fs.readFile(catalogPath, 'utf8');
const javascript = stripTypeScriptTypes(source, { mode: 'transform' });
const catalog = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);
const positions = [...catalog.positions].sort((a, b) =>
  a.category.localeCompare(b.category) || a.career.localeCompare(b.career) || a.rank - b.rank,
);

function workplaceGroupsFor(position) {
  if (['Bank Teller', 'Banker', 'Lending'].includes(position.career)) return ['retail-banking'];
  if (position.career === 'Financial Advising') return ['retail-banking', 'financial-advising'];
  if (['Hotel', 'Hotel Housekeeping'].includes(position.career)) return ['hotel'];
  if (['Restaurant', 'Culinary'].includes(position.career)) return ['restaurant'];
  if (position.career === 'Bartending') return ['restaurant'];
  if (['Nursing', 'Medicine', 'Surgery'].includes(position.career)) return ['hospital'];
  if (position.career === 'School') return ['school'];
  if (position.career === 'Psychology') return ['hospital', 'school', position.careerId];
  if (position.career === 'Social Work') return ['school', position.careerId];
  if (position.career === 'Library') return ['school', position.careerId];
  if (position.career === 'Physical Therapy') return ['hospital', position.careerId];
  if (position.career === 'Pharmacy') return ['hospital', position.careerId];
  if (['Paralegal', 'Law Firm'].includes(position.career)) return ['law-firm'];
  if (['Commercial Pilot', 'Flight Attendant', 'Airport'].includes(position.career)) return ['airline'];
  if (position.career === 'Grocery') return ['grocery-store'];
  if (position.career === 'Baking') return ['grocery-store', 'bakery'];
  if (position.career === 'Butchery') return ['grocery-store'];
  if (position.career === 'Casino') return ['casino'];
  if (position.career === 'Security') return ['security-company', 'casino', 'retail-banking'];
  if (position.career === 'Janitorial') return ['facilities-services', 'hotel', 'hospital', 'corporate-office', 'school'];
  if (['Priesthood', 'Sisterhood'].includes(position.career)) return ['religious-organization'];
  if (['Corporate Finance', 'Business Analysis', 'Business Operations', 'Corporate Sales'].includes(position.career)) return ['corporate-office'];
  if (position.career === 'Human Resources') return ['corporate-office', 'retail-banking', 'city-government'];
  if (position.career === 'Accounting') return ['accounting-firm', 'corporate-office'];
  if (position.career === 'IT Support') return ['technology-services', 'corporate-office'];
  if (['Software Development', 'Cybersecurity', 'Data Analysis', 'Network Administration', 'Database Administration', 'Cloud Engineering'].includes(position.career)) return ['technology-services'];
  return [position.careerId];
}

const byCareer = new Map();
for (const position of positions) {
  const list = byCareer.get(position.careerId) ?? [];
  list.push(position);
  byCareer.set(position.careerId, list);
}

const detailRows = positions.map((position) => {
  const careerPositions = byCareer.get(position.careerId);
  const previous = careerPositions.find((candidate) => candidate.rank === position.rank - 1);
  const experience = position.experience === 0
    ? 'None'
    : `${position.experience} year${position.experience === 1 ? '' : 's'} as ${previous?.title ?? 'the previous position'}`;
  return [
    position.category,
    position.career,
    position.title,
    position.rank,
    position.education,
    experience,
    position.salaryRange[0],
    position.salaryRange[1],
    workplaceGroupsFor(position).join(', '),
    '',
    '',
  ];
});

const groupMap = new Map();
for (const position of positions) {
  for (const group of workplaceGroupsFor(position)) {
    const record = groupMap.get(group) ?? { careers: new Set(), count: 0 };
    record.careers.add(position.career);
    record.count += 1;
    groupMap.set(group, record);
  }
}
const summaryRows = [...groupMap.entries()]
  .map(([group, record]) => [group, [...record.careers].sort().join(', '), record.count, '', ''])
  .sort((a, b) => a[0].localeCompare(b[0]));

const approvedRosterRows = [
  ['Bank', 'Manager', 1, 'Generic manager'],
  ['Bank', 'Bank Teller', 3, 'Position level randomized'],
  ['Bank', 'Banker', 2, 'Position level randomized'],
  ['Bank', 'Lending', 1, 'Position level randomized'],
  ['Bank', 'Financial Advising', 2, 'Position level randomized'],
  ['Bank', 'Security', 1, 'Position level randomized'],
  ['Bank', 'Janitorial', 1, 'Position level randomized'],
  ['Hospital', 'Manager', 1, 'Generic manager'],
  ['Hospital', 'Nursing', 5, 'Position level randomized'],
  ['Hospital', 'Medicine', 3, 'Position level randomized'],
  ['Hospital', 'Surgery', 2, 'Position level randomized'],
  ['Hospital', 'Psychology', 1, 'Position level randomized'],
  ['Hospital', 'Physical Therapy', 1, 'Position level randomized'],
  ['Hospital', 'Pharmacy', 1, 'Position level randomized'],
  ['Hospital', 'Janitorial', 1, 'Position level randomized'],
  ['School', 'Manager', 1, 'Generic manager'],
  ['School', 'School', 6, 'Position level randomized'],
  ['School', 'Psychology', 1, 'Position level randomized'],
  ['School', 'Social Work', 1, 'Position level randomized'],
  ['School', 'Library', 1, 'Position level randomized'],
  ['School', 'Janitorial', 1, 'Position level randomized'],
  ['Hotel', 'Manager', 1, 'Generic manager'],
  ['Hotel', 'Hotel', 4, 'Position level randomized'],
  ['Hotel', 'Hotel Housekeeping', 3, 'Position level randomized'],
  ['Hotel', 'Restaurant', 1, 'Position level randomized'],
  ['Hotel', 'Culinary', 1, 'Position level randomized'],
  ['Hotel', 'Janitorial', 1, 'Position level randomized'],
  ['Restaurant', 'Manager', 1, 'Generic manager'],
  ['Restaurant', 'Restaurant', 4, 'Position level randomized'],
  ['Restaurant', 'Culinary', 4, 'Position level randomized'],
  ['Restaurant', 'Bartending', 2, 'Position level randomized'],
  ['Grocery Store', 'Manager', 1, 'Generic manager'],
  ['Grocery Store', 'Grocery', 4, 'Position level randomized'],
  ['Grocery Store', 'Baking', 2, 'Position level randomized'],
  ['Grocery Store', 'Butchery', 2, 'Position level randomized'],
  ['Law Firm', 'Manager', 1, 'Generic manager'],
  ['Law Firm', 'Law Firm', 7, 'Position level randomized'],
  ['Law Firm', 'Paralegal', 3, 'Position level randomized'],
  ['Corporate Office', 'Manager', 1, 'Generic manager'],
  ['Corporate Office', 'Corporate Finance', 2, 'Position level randomized'],
  ['Corporate Office', 'Business Analysis', 2, 'Position level randomized'],
  ['Corporate Office', 'Business Operations', 2, 'Position level randomized'],
  ['Corporate Office', 'Corporate Sales', 2, 'Position level randomized'],
  ['Corporate Office', 'Human Resources', 1, 'Position level randomized'],
  ['Corporate Office', 'Accounting', 2, 'Position level randomized'],
  ['Corporate Office', 'IT Support', 1, 'Position level randomized'],
  ['Technology Company', 'Manager', 1, 'Generic manager'],
  ['Technology Company', 'Software Development', 3, 'Position level randomized'],
  ['Technology Company', 'IT Support', 2, 'Position level randomized'],
  ['Technology Company', 'Cybersecurity', 1, 'Position level randomized'],
  ['Technology Company', 'Data Analysis', 2, 'Position level randomized'],
  ['Technology Company', 'Network Administration', 1, 'Position level randomized'],
  ['Technology Company', 'Database Administration', 1, 'Position level randomized'],
  ['Technology Company', 'Cloud Engineering', 1, 'Position level randomized'],
  ['Technology Company', 'Human Resources', 1, 'Position level randomized'],
  ['City Government', 'Manager', 1, 'Generic manager'],
  ['City Government', 'Government Policy', 3, 'Position level randomized'],
  ['City Government', 'Tax Administration', 3, 'Position level randomized'],
  ['City Government', 'City Planning', 3, 'Position level randomized'],
  ['City Government', 'Human Resources', 1, 'Position level randomized'],
  ['Airline', 'Manager', 1, 'Generic manager'],
  ['Airline', 'Commercial Pilot', 3, 'Position level randomized'],
  ['Airline', 'Flight Attendant', 5, 'Position level randomized'],
  ['Airline', 'Airport', 2, 'Baggage Handler'],
];

const workbook = Workbook.create();
const positionsSheet = workbook.worksheets.add('All Positions');
const groupsSheet = workbook.worksheets.add('Workplace Groups');
const rostersSheet = workbook.worksheets.add('Approved Rosters');
const navy = '#17365D';
const blue = '#D9EAF7';
const paleYellow = '#FFF2CC';
const grid = '#D9E2F3';
const font = 'Arial';

positionsSheet.showGridLines = false;
positionsSheet.mergeCells('A1:K1');
positionsSheet.getRange('A1').values = [['Job positions and shared workplaces']];
positionsSheet.getRange('A1:K1').format = {
  fill: navy,
  font: { name: font, size: 16, bold: true, color: '#FFFFFF' },
  verticalAlignment: 'center',
};
positionsSheet.getRange('A1:K1').format.rowHeight = 30;
positionsSheet.mergeCells('A2:K2');
positionsSheet.getRange('A2').values = [[`${positions.length} current positions. Filter by category or career, then use the yellow columns to plan shared workplaces.`]];
positionsSheet.getRange('A2:K2').format = { font: { name: font, size: 10, italic: true, color: '#44546A' } };
const detailHeader = ['Category', 'Career', 'Position', 'Level', 'Education', 'Experience requirement', 'Salary minimum', 'Salary maximum', 'Current workplace groups', 'Proposed shared workplace', 'Notes'];
positionsSheet.getRange('A4:K4').values = [detailHeader];
positionsSheet.getRange(`A5:K${detailRows.length + 4}`).values = detailRows;
const positionsTable = positionsSheet.tables.add(`A4:K${detailRows.length + 4}`, true, 'JobPositionsTable');
positionsTable.style = 'TableStyleMedium2';
positionsTable.showFilterButton = true;
positionsSheet.getRange(`A4:K${detailRows.length + 4}`).format.font = { name: font, size: 10 };
positionsSheet.getRange(`D5:D${detailRows.length + 4}`).format.numberFormat = '0';
positionsSheet.getRange(`G5:H${detailRows.length + 4}`).format.numberFormat = '$#,##0';
positionsSheet.getRange(`J5:K${detailRows.length + 4}`).format.fill = paleYellow;
positionsSheet.getRange(`A4:K${detailRows.length + 4}`).format.verticalAlignment = 'center';
positionsSheet.getRange(`A4:K${detailRows.length + 4}`).format.borders = { preset: 'all', style: 'thin', color: grid };
positionsSheet.freezePanes.freezeRows(4);
positionsSheet.getRange('A:A').format.columnWidth = 31;
positionsSheet.getRange('B:B').format.columnWidth = 23;
positionsSheet.getRange('C:C').format.columnWidth = 29;
positionsSheet.getRange('D:D').format.columnWidth = 8;
positionsSheet.getRange('E:E').format.columnWidth = 20;
positionsSheet.getRange('F:F').format.columnWidth = 32;
positionsSheet.getRange('G:H').format.columnWidth = 16;
positionsSheet.getRange('I:I').format.columnWidth = 31;
positionsSheet.getRange('J:J').format.columnWidth = 28;
positionsSheet.getRange('K:K').format.columnWidth = 34;

groupsSheet.showGridLines = false;
groupsSheet.mergeCells('A1:E1');
groupsSheet.getRange('A1').values = [['Current workplace groups']];
groupsSheet.getRange('A1:E1').format = {
  fill: navy,
  font: { name: font, size: 16, bold: true, color: '#FFFFFF' },
  verticalAlignment: 'center',
};
groupsSheet.getRange('A1:E1').format.rowHeight = 30;
groupsSheet.mergeCells('A2:E2');
groupsSheet.getRange('A2').values = [['Each group represents careers that may currently share an employer. Yellow columns are available for your decisions.']];
groupsSheet.getRange('A2:E2').format = { font: { name: font, size: 10, italic: true, color: '#44546A' } };
const summaryHeader = ['Current workplace group', 'Careers included', 'Position count', 'Proposed workplace name', 'Notes'];
groupsSheet.getRange('A4:E4').values = [summaryHeader];
groupsSheet.getRange(`A5:E${summaryRows.length + 4}`).values = summaryRows;
const groupsTable = groupsSheet.tables.add(`A4:E${summaryRows.length + 4}`, true, 'WorkplaceGroupsTable');
groupsTable.style = 'TableStyleMedium2';
groupsTable.showFilterButton = true;
groupsSheet.getRange(`A4:E${summaryRows.length + 4}`).format.font = { name: font, size: 10 };
groupsSheet.getRange(`C5:C${summaryRows.length + 4}`).format.numberFormat = '0';
groupsSheet.getRange(`D5:E${summaryRows.length + 4}`).format.fill = paleYellow;
groupsSheet.getRange(`A4:E${summaryRows.length + 4}`).format.verticalAlignment = 'center';
groupsSheet.getRange(`A4:E${summaryRows.length + 4}`).format.borders = { preset: 'all', style: 'thin', color: grid };
groupsSheet.freezePanes.freezeRows(4);
groupsSheet.getRange('A:A').format.columnWidth = 29;
groupsSheet.getRange('B:B').format.columnWidth = 65;
groupsSheet.getRange('C:C').format.columnWidth = 15;
groupsSheet.getRange('D:D').format.columnWidth = 29;
groupsSheet.getRange('E:E').format.columnWidth = 36;

rostersSheet.showGridLines = false;
rostersSheet.mergeCells('A1:D1');
rostersSheet.getRange('A1').values = [['Approved workplace rosters']];
rostersSheet.getRange('A1:D1').format = {
  fill: navy,
  font: { name: font, size: 16, bold: true, color: '#FFFFFF' },
  verticalAlignment: 'center',
};
rostersSheet.getRange('A1:D1').format.rowHeight = 30;
rostersSheet.mergeCells('A2:D2');
rostersSheet.getRange('A2').values = [['Approved coworker composition. One randomly selected roster member is replaced each year, including the manager.']];
rostersSheet.getRange('A2:D2').format = { font: { name: font, size: 10, italic: true, color: '#44546A' } };
rostersSheet.getRange('A4:D4').values = [['Workplace', 'Career or role', 'Count', 'Notes']];
rostersSheet.getRange(`A5:D${approvedRosterRows.length + 4}`).values = approvedRosterRows;
const rostersTable = rostersSheet.tables.add(`A4:D${approvedRosterRows.length + 4}`, true, 'ApprovedRostersTable');
rostersTable.style = 'TableStyleMedium2';
rostersTable.showFilterButton = true;
rostersSheet.getRange(`A4:D${approvedRosterRows.length + 4}`).format.font = { name: font, size: 10 };
rostersSheet.getRange(`C5:C${approvedRosterRows.length + 4}`).format.numberFormat = '0';
rostersSheet.getRange(`A4:D${approvedRosterRows.length + 4}`).format.verticalAlignment = 'center';
rostersSheet.getRange(`A4:D${approvedRosterRows.length + 4}`).format.borders = { preset: 'all', style: 'thin', color: grid };
rostersSheet.freezePanes.freezeRows(4);
rostersSheet.getRange('A:A').format.columnWidth = 22;
rostersSheet.getRange('B:B').format.columnWidth = 28;
rostersSheet.getRange('C:C').format.columnWidth = 11;
rostersSheet.getRange('D:D').format.columnWidth = 30;

workbook.recalculate();
const inspect = await workbook.inspect({
  kind: 'table',
  range: 'All Positions!A1:K12',
  include: 'values,formulas',
  tableMaxRows: 12,
  tableMaxCols: 11,
});
console.log(inspect.ndjson);
const errors = await workbook.inspect({
  kind: 'match',
  searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',
  options: { useRegex: true, maxResults: 50 },
  summary: 'final formula error scan',
});
console.log(errors.ndjson);
const preview = await workbook.render({ sheetName: 'All Positions', range: 'A1:K16', scale: 1, format: 'png' });
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));
const rosterPreview = await workbook.render({ sheetName: 'Approved Rosters', range: 'A1:D20', scale: 1, format: 'png' });
await fs.writeFile(`${outputDir}/job-positions-and-workplaces-rosters-preview.png`, new Uint8Array(await rosterPreview.arrayBuffer()));
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(JSON.stringify({ outputPath, previewPath, positionCount: positions.length, workplaceGroupCount: summaryRows.length }));
