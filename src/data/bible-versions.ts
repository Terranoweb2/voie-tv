
export interface BibleVersion {
  id: string;
  name: string;
  fullName: string;
  language: string;
  year: number;
  description: string;
  isDefault: boolean;
}

export const bibleVersions: BibleVersion[] = [
  {
    id: 'martin_1744',
    name: 'Martin 1744',
    fullName: 'Bible Martin 1744',
    language: 'Français',
    year: 1744,
    description: 'Traduction française protestante de David Martin, révision de 1744. Version par défaut de VOIE TV.',
    isDefault: true,
  },
  {
    id: 'louis_segond',
    name: 'Louis Segond',
    fullName: 'Bible Louis Segond',
    language: 'Français',
    year: 1910,
    description: 'Traduction française protestante classique, largement utilisée dans le monde francophone.',
    isDefault: false,
  },
  {
    id: 'tob',
    name: 'TOB',
    fullName: 'Traduction Œcuménique de la Bible',
    language: 'Français',
    year: 1975,
    description: 'Traduction œcuménique réalisée par des catholiques et des protestants.',
    isDefault: false,
  },
  {
    id: 'semeur',
    name: 'Semeur',
    fullName: 'Bible du Semeur',
    language: 'Français',
    year: 1992,
    description: 'Traduction française moderne en langage courant.',
    isDefault: false,
  },
  {
    id: 'darby',
    name: 'Darby',
    fullName: 'Bible Darby',
    language: 'Français',
    year: 1885,
    description: 'Traduction littérale de John Nelson Darby.',
    isDefault: false,
  },
  {
    id: 'king_james',
    name: 'King James',
    fullName: 'King James Version (KJV)',
    language: 'Anglais',
    year: 1611,
    description: 'Traduction anglaise classique, très influente dans le monde protestant anglophone.',
    isDefault: false,
  },
];

export function getDefaultBibleVersion(): BibleVersion {
  return bibleVersions.find(v => v.isDefault) || bibleVersions[0];
}

export function getBibleVersionById(id: string): BibleVersion | undefined {
  return bibleVersions.find(v => v.id === id);
}

export function getBibleVersionsByLanguage(language: string): BibleVersion[] {
  return bibleVersions.filter(v => v.language === language);
}

export function formatBibleReference(book: string, chapter: number, verse: number, versionId?: string): string {
  const version = versionId ? getBibleVersionById(versionId) : getDefaultBibleVersion();
  return `${book} ${chapter}:${verse} (${version?.name || 'Bible Martin 1744'})`;
}
