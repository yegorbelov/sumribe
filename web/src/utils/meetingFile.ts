function decodeText(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe)
    return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff)
    return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1251').decode(bytes);
  }
}

function detectDelimiter(text: string) {
  const counts = new Map<string, number>([
    [',', 0],
    [';', 0],
    ['\t', 0],
  ]);
  let quoted = false;
  let records = 0;
  for (let i = 0; i < text.length && records < 5; i++) {
    const char = text[i]!;
    if (char === '"') {
      if (quoted && text[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted) {
      if (char === '\n' || char === '\r') {
        records++;
        if ([...counts.values()].some((count) => count > 0)) break;
        if (char === '\r' && text[i + 1] === '\n') i++;
      } else if (counts.has(char)) {
        counts.set(char, counts.get(char)! + 1);
      }
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]![0];
}

export function parseCsv(text: string) {
  const delimiter = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const finishRow = () => {
    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
    row = [];
    cell = '';
  };
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;
    if (char === '"' && (quoted || !cell.trim())) {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        if (!quoted) cell = '';
        quoted = !quoted;
      }
    } else if (!quoted && char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (!quoted && (char === '\n' || char === '\r')) {
      finishRow();
      if (char === '\r' && text[i + 1] === '\n') i++;
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error('В CSV не закрыта кавычка.');
  if (cell || row.length) finishRow();
  return rows
    .map((cells) => cells.map((value) => value.trim()).join(' | '))
    .join('\n');
}

export async function readMeetingFile(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension !== 'txt' && extension !== 'csv')
    throw new Error('Выберите файл TXT или CSV.');
  const text = decodeText(await file.arrayBuffer()).replace(/^\uFEFF/, '');
  const result = extension === 'csv' ? parseCsv(text) : text;
  if (!result.trim()) throw new Error('Файл не содержит текста.');
  return result.trim();
}
