
export interface ReligiousKnowledge {
  id: string;
  religion: 'christianity' | 'islam' | 'judaism' | 'hinduism' | 'buddhism' | 'general';
  category: 'theology' | 'practice' | 'history' | 'scripture' | 'ethics' | 'spirituality';
  topic: string;
  content: string;
  references?: string[];
}

export const religiousKnowledge: ReligiousKnowledge[] = [
  // Christianisme
  {
    id: 'chr_001',
    religion: 'christianity',
    category: 'theology',
    topic: 'La Trinité',
    content: 'La doctrine de la Trinité enseigne que Dieu existe en trois personnes : le Père, le Fils (Jésus-Christ) et le Saint-Esprit. Ces trois personnes sont distinctes mais forment un seul Dieu. Cette doctrine est centrale dans le christianisme et se base sur les Écritures.',
    references: ['Matthieu 28:19 (Bible Martin 1744)', '2 Corinthiens 13:14 (Bible Martin 1744)', 'Jean 1:1-14 (Bible Martin 1744)']
  },
  {
    id: 'chr_002',
    religion: 'christianity',
    category: 'scripture',
    topic: 'La Bible',
    content: 'La Bible chrétienne se compose de l\'Ancien Testament (39 livres dans la tradition protestante, 46 dans la tradition catholique) et du Nouveau Testament (27 livres). Elle est considérée comme la Parole de Dieu inspirée. VOIE TV utilise la Bible Martin 1744 comme version de référence par défaut.',
    references: ['2 Timothée 3:16 (Bible Martin 1744)', '2 Pierre 1:20-21 (Bible Martin 1744)']
  },
  {
    id: 'chr_003',
    religion: 'christianity',
    category: 'practice',
    topic: 'Les Sacrements',
    content: 'Les sacrements sont des actes sacrés institués par Jésus-Christ. Les catholiques reconnaissent 7 sacrements (baptême, confirmation, eucharistie, pénitence, onction des malades, ordre, mariage), tandis que les protestants en reconnaissent généralement 2 (baptême et sainte cène).',
    references: ['Matthieu 28:19 (Bible Martin 1744)', '1 Corinthiens 11:23-26 (Bible Martin 1744)']
  },
  {
    id: 'chr_004',
    religion: 'christianity',
    category: 'theology',
    topic: 'Le Salut',
    content: 'Le salut dans le christianisme est obtenu par la foi en Jésus-Christ et sa mort expiatoire sur la croix. Les chrétiens croient que Jésus est mort pour les péchés de l\'humanité et est ressuscité, offrant ainsi le salut éternel à ceux qui croient en lui.',
    references: ['Jean 3:16 (Bible Martin 1744)', 'Éphésiens 2:8-9 (Bible Martin 1744)', 'Romains 10:9-10 (Bible Martin 1744)']
  },

  // Islam
  {
    id: 'isl_001',
    religion: 'islam',
    category: 'theology',
    topic: 'Le Tawhid (Unicité de Dieu)',
    content: 'Le Tawhid est le concept fondamental de l\'unicité absolue de Dieu (Allah) dans l\'Islam. Il affirme qu\'Allah est unique, sans associé, sans égal et sans partenaire. C\'est le pilier central de la foi islamique.',
    references: ['Sourate Al-Ikhlas (112)', 'Sourate Al-Baqarah (2:163)']
  },
  {
    id: 'isl_002',
    religion: 'islam',
    category: 'practice',
    topic: 'Les Cinq Piliers de l\'Islam',
    content: 'Les cinq piliers sont : 1) La Shahada (profession de foi), 2) La Salat (prière quotidienne 5 fois), 3) La Zakat (aumône obligatoire), 4) Le Sawm (jeûne du Ramadan), 5) Le Hajj (pèlerinage à La Mecque au moins une fois dans sa vie si possible).',
    references: ['Hadith de Jibril', 'Coran 2:177']
  },
  {
    id: 'isl_003',
    religion: 'islam',
    category: 'scripture',
    topic: 'Le Coran',
    content: 'Le Coran est le livre saint de l\'Islam, révélé au prophète Muhammad (paix et bénédictions sur lui) par l\'ange Gabriel sur une période de 23 ans. Il contient 114 sourates (chapitres) et est considéré comme la parole littérale de Dieu en arabe.',
    references: ['Sourate Al-Baqarah (2:2)', 'Sourate Al-Qamar (54:17)']
  },
  {
    id: 'isl_004',
    religion: 'islam',
    category: 'theology',
    topic: 'Les Prophètes',
    content: 'L\'Islam reconnaît de nombreux prophètes, dont Adam, Noé, Abraham, Moïse, Jésus et Muhammad (paix sur eux tous). Muhammad est considéré comme le dernier prophète (Sceau des Prophètes). Les musulmans croient en tous les prophètes envoyés par Dieu.',
    references: ['Sourate Al-Ahzab (33:40)', 'Sourate Ash-Shura (42:13)']
  },
  {
    id: 'isl_005',
    religion: 'islam',
    category: 'practice',
    topic: 'La Prière (Salat)',
    content: 'La prière est le deuxième pilier de l\'Islam. Les musulmans prient cinq fois par jour : Fajr (aube), Dhuhr (midi), Asr (après-midi), Maghrib (coucher du soleil) et Isha (nuit). La prière se fait en direction de La Mecque (Qibla).',
    references: ['Sourate Al-Baqarah (2:238)', 'Sourate An-Nisa (4:103)']
  },

  // Comparaisons et points communs
  {
    id: 'gen_001',
    religion: 'general',
    category: 'theology',
    topic: 'Monothéisme Abrahamique',
    content: 'Le christianisme et l\'Islam sont tous deux des religions monothéistes abrahamiques. Ils partagent la croyance en un Dieu unique, créateur de l\'univers, et reconnaissent Abraham comme un patriarche important. Les deux religions croient au Jour du Jugement et à la vie après la mort.',
    references: ['Genèse 12:1-3 (Bible Martin 1744)', 'Sourate Al-Baqarah (2:130-133)']
  },
  {
    id: 'gen_002',
    religion: 'general',
    category: 'ethics',
    topic: 'Valeurs Morales Communes',
    content: 'Le christianisme et l\'Islam partagent de nombreuses valeurs morales : l\'importance de la charité, la justice, l\'honnêteté, le respect des parents, la protection des faibles, et l\'interdiction du meurtre, du vol et de l\'adultère.',
    references: ['Les Dix Commandements (Bible Martin 1744)', 'Sourate Al-Isra (17:23-39)']
  },
  {
    id: 'gen_003',
    religion: 'general',
    category: 'scripture',
    topic: 'Jésus dans le Christianisme et l\'Islam',
    content: 'Jésus (Issa en arabe) est vénéré dans les deux religions mais de manière différente. Les chrétiens le considèrent comme le Fils de Dieu et le Sauveur. Les musulmans le reconnaissent comme un grand prophète et messager de Dieu, né miraculeusement de la Vierge Marie, mais pas comme le Fils de Dieu.',
    references: ['Jean 1:14 (Bible Martin 1744)', 'Sourate Maryam (19:16-35)']
  },
  {
    id: 'gen_004',
    religion: 'general',
    category: 'practice',
    topic: 'La Prière et la Méditation',
    content: 'Les deux religions accordent une grande importance à la prière. Les chrétiens prient souvent de manière spontanée et utilisent le Notre Père enseigné par Jésus. Les musulmans suivent des prières rituelles structurées (Salat) cinq fois par jour. Les deux traditions encouragent la prière personnelle et la méditation.',
    references: ['Matthieu 6:9-13 (Bible Martin 1744)', 'Sourate Al-Ankabut (29:45)']
  },

  // Judaïsme
  {
    id: 'jud_001',
    religion: 'judaism',
    category: 'theology',
    topic: 'Le Shema',
    content: 'Le Shema est la déclaration centrale de la foi juive : "Écoute, Israël, l\'Éternel notre Dieu, l\'Éternel est un." Il affirme le monothéisme strict du judaïsme.',
    references: ['Deutéronome 6:4-9']
  },
  {
    id: 'jud_002',
    religion: 'judaism',
    category: 'scripture',
    topic: 'La Torah',
    content: 'La Torah (les cinq premiers livres de la Bible hébraïque) est le texte le plus sacré du judaïsme. Elle contient la loi divine donnée à Moïse sur le mont Sinaï.',
    references: ['Exode 20', 'Deutéronome 5']
  },

  // Hindouisme
  {
    id: 'hin_001',
    religion: 'hinduism',
    category: 'theology',
    topic: 'Brahman',
    content: 'Brahman est la réalité ultime dans l\'hindouisme, l\'essence divine qui imprègne tout l\'univers. C\'est le principe absolu, éternel et immuable.',
    references: ['Upanishads', 'Bhagavad Gita']
  },

  // Bouddhisme
  {
    id: 'bud_001',
    religion: 'buddhism',
    category: 'theology',
    topic: 'Les Quatre Nobles Vérités',
    content: 'Les Quatre Nobles Vérités sont : 1) La vie implique la souffrance (dukkha), 2) La souffrance a une cause (le désir), 3) Il est possible de mettre fin à la souffrance, 4) Le chemin vers la fin de la souffrance est le Noble Sentier Octuple.',
    references: ['Dhammacakkappavattana Sutta']
  }
];

export function searchReligiousKnowledge(query: string): ReligiousKnowledge[] {
  const lowerQuery = query.toLowerCase();
  return religiousKnowledge.filter(item =>
    item.topic.toLowerCase().includes(lowerQuery) ||
    item.content.toLowerCase().includes(lowerQuery) ||
    item.category.toLowerCase().includes(lowerQuery)
  );
}

export function getKnowledgeByReligion(religion: ReligiousKnowledge['religion']): ReligiousKnowledge[] {
  return religiousKnowledge.filter(item => item.religion === religion || item.religion === 'general');
}

export function getKnowledgeByCategory(category: ReligiousKnowledge['category']): ReligiousKnowledge[] {
  return religiousKnowledge.filter(item => item.category === category);
}
