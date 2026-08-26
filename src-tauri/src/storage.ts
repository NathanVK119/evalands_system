import { 
  writeTextFile, 
  readTextFile, 
  writeFile, 
  mkdir, 
  BaseDirectory 
} from '@tauri-apps/plugin-fs';

const FOLDER_NAME = 'MySystemData';

// 1. Gagawa ng folder sa Documents pagka-open ng app
export async function initStorage() {
  try {
    await mkdir(`${FOLDER_NAME}/uploads`, { 
      baseDir: BaseDirectory.Document, 
      recursive: true 
    });
    console.log('Storage folder ready!');
  } catch (err) {
    console.log('Folder ready or created.');
  }
}

// 2. Mag-save ng JSON (Notes & Data)
export async function saveNotesData(data: object) {
  await writeTextFile(`${FOLDER_NAME}/data.json`, JSON.stringify(data, null, 2), {
    baseDir: BaseDirectory.Document,
  });
}

// 3. Mag-load ng JSON (Notes & Data)
export async function loadNotesData() {
  try {
    const content = await readTextFile(`${FOLDER_NAME}/data.json`, {
      baseDir: BaseDirectory.Document,
    });
    return JSON.parse(content);
  } catch (err) {
    return null;
  }
}

// 4. Mag-save ng Images/PDFs sa uploads folder
export async function saveUploadedFile(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);

  await writeFile(`${FOLDER_NAME}/uploads/${file.name}`, uint8Array, {
    baseDir: BaseDirectory.Document,
  });

  return `${FOLDER_NAME}/uploads/${file.name}`;
}