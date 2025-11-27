import * as SQLite from 'expo-sqlite';
import { Medication } from '../constants/types';

// Nome do arquivo do banco
const DB_NAME = 'atom_app.db';

// Função para abrir o banco
const getDB = async () => {
  return await SQLite.openDatabaseAsync(DB_NAME);
};

// 1. Inicializar o Banco (Criar Tabela)
export const initDatabase = async () => {
  const db = await getDB();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS medications (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      active INTEGER NOT NULL, -- SQLite não tem Boolean, usamos 0 ou 1
      icon TEXT,
      variant TEXT,
      compartment INTEGER
    );
  `);

  // Migration for existing users who might not have the compartment column
  const columns: any[] = await db.getAllAsync('PRAGMA table_info(medications)');
  if (!columns.find(c => c.name === 'compartment')) {
    await db.execAsync('ALTER TABLE medications ADD COLUMN compartment INTEGER;');
  }
};

// 2. Adicionar Medicamento
export const addMedicationToDB = async (med: Medication) => {
  const db = await getDB();
  // active deve ser convertido para 1 (true) ou 0 (false)
  const activeInt = med.active ? 1 : 0;
  
  await db.runAsync(
    'INSERT INTO medications (id, name, time, active, icon, variant, compartment) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [med.id, med.name || '', med.time || '', activeInt, med.icon || 'medication', med.variant || 'default', med.compartment || 1]
  );
};

export const updateMedicationDataInDB = async (med: Medication) => {
  const db = await getDB();
  // Mantemos o active como está, atualizamos o resto
  await db.runAsync(
    'UPDATE medications SET name = ?, time = ?, compartment = ? WHERE id = ?',
    [med.name || '', med.time || '', med.compartment || 1, med.id]
  );
};

// 3. Buscar Todos os Medicamentos
export const getMedicationsFromDB = async (): Promise<Medication[]> => {
  const db = await getDB();
  const allRows = await db.getAllAsync('SELECT * FROM medications');
  
  // Converter de volta do formato do banco para o formato do App
  return allRows.map((row: any) => ({
    id: row.id,
    name: row.name,
    time: row.time,
    active: row.active === 1, // Converte 1 para true
    icon: row.icon,
    variant: row.variant as 'default' | 'empty',
    compartment: row.compartment
  }));
};

// 4. Atualizar Status (Toggle Active)
export const updateMedicationStatusInDB = async (id: string, newStatus: boolean) => {
  const db = await getDB();
  const activeInt = newStatus ? 1 : 0;
  await db.runAsync('UPDATE medications SET active = ? WHERE id = ?', [activeInt, id]);
};

// 5. Deletar Medicamento (Opcional, mas útil ter)
export const deleteMedicationFromDB = async (id: string) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM medications WHERE id = ?', [id]);
};

export const deleteMedicationsFromDB = async (ids: string[]) => {
  const db = await getDB();
  
  // Cria uma string de placeholders "?, ?, ?" baseado na quantidade de IDs
  const placeholders = ids.map(() => '?').join(',');
  
  await db.runAsync(
    `DELETE FROM medications WHERE id IN (${placeholders})`,
    ids
  );
};