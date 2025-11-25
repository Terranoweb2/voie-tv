
import { ProjectPlan, ProjectPhase, Task } from '@/types/chat';

export interface PlanGenerationOptions {
  title: string;
  description?: string;
  duration?: string;
  complexity?: 'simple' | 'medium' | 'complex';
  type?: 'project' | 'event' | 'learning' | 'business' | 'personal';
}

export function generateProjectPlan(options: PlanGenerationOptions): ProjectPlan {
  const { title, description, duration, complexity = 'medium', type = 'project' } = options;
  
  const planId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const phases = generatePhases(type, complexity);
  
  return {
    id: planId,
    title,
    description,
    phases,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: [type, complexity],
  };
}

function generatePhases(type: string, complexity: string): ProjectPhase[] {
  const phaseTemplates: Record<string, ProjectPhase[]> = {
    project: [
      {
        id: 'phase_1',
        title: 'Phase 1 : Planification et Analyse',
        description: 'Définir les objectifs, analyser les besoins et planifier les ressources',
        status: 'not-started',
        tasks: [
          createTask('Définir les objectifs du projet', 'high', 'Clarifier les buts et résultats attendus'),
          createTask('Analyser les besoins et contraintes', 'high', 'Identifier les ressources nécessaires'),
          createTask('Établir le budget prévisionnel', 'medium', 'Calculer les coûts estimés'),
          createTask('Créer le calendrier du projet', 'medium', 'Définir les jalons et échéances'),
        ],
      },
      {
        id: 'phase_2',
        title: 'Phase 2 : Conception et Design',
        description: 'Concevoir la solution et créer les spécifications',
        status: 'not-started',
        tasks: [
          createTask('Créer les maquettes et prototypes', 'high', 'Visualiser la solution finale'),
          createTask('Rédiger les spécifications techniques', 'high', 'Documenter les détails techniques'),
          createTask('Valider le design avec les parties prenantes', 'medium', 'Obtenir les approbations nécessaires'),
        ],
      },
      {
        id: 'phase_3',
        title: 'Phase 3 : Développement et Mise en Œuvre',
        description: 'Réaliser le projet selon les spécifications',
        status: 'not-started',
        tasks: [
          createTask('Développer les fonctionnalités principales', 'high', 'Implémenter les features prioritaires'),
          createTask('Effectuer les tests unitaires', 'high', 'Vérifier la qualité du code'),
          createTask('Intégrer les différents composants', 'medium', 'Assembler les parties du projet'),
          createTask('Optimiser les performances', 'medium', 'Améliorer la vitesse et l\'efficacité'),
        ],
      },
      {
        id: 'phase_4',
        title: 'Phase 4 : Tests et Validation',
        description: 'Tester et valider la solution complète',
        status: 'not-started',
        tasks: [
          createTask('Effectuer les tests d\'intégration', 'high', 'Vérifier le fonctionnement global'),
          createTask('Réaliser les tests utilisateurs', 'high', 'Valider l\'expérience utilisateur'),
          createTask('Corriger les bugs identifiés', 'high', 'Résoudre les problèmes détectés'),
          createTask('Préparer la documentation', 'medium', 'Créer les guides utilisateur'),
        ],
      },
      {
        id: 'phase_5',
        title: 'Phase 5 : Déploiement et Suivi',
        description: 'Lancer le projet et assurer le suivi',
        status: 'not-started',
        tasks: [
          createTask('Déployer en production', 'high', 'Mettre en ligne la solution'),
          createTask('Former les utilisateurs', 'medium', 'Organiser des sessions de formation'),
          createTask('Monitorer les performances', 'medium', 'Suivre les indicateurs clés'),
          createTask('Recueillir les retours utilisateurs', 'low', 'Collecter les feedbacks'),
        ],
      },
    ],
    event: [
      {
        id: 'phase_1',
        title: 'Phase 1 : Préparation',
        description: 'Planifier et organiser l\'événement',
        status: 'not-started',
        tasks: [
          createTask('Définir le concept de l\'événement', 'high', 'Clarifier le thème et les objectifs'),
          createTask('Établir le budget', 'high', 'Calculer les coûts prévus'),
          createTask('Choisir la date et le lieu', 'high', 'Réserver le venue'),
          createTask('Créer la liste des invités', 'medium', 'Identifier les participants'),
        ],
      },
      {
        id: 'phase_2',
        title: 'Phase 2 : Organisation',
        description: 'Coordonner les aspects logistiques',
        status: 'not-started',
        tasks: [
          createTask('Réserver les prestataires', 'high', 'Traiteur, DJ, photographe, etc.'),
          createTask('Préparer les invitations', 'medium', 'Créer et envoyer les invitations'),
          createTask('Organiser la décoration', 'medium', 'Planifier l\'ambiance visuelle'),
          createTask('Prévoir le matériel nécessaire', 'medium', 'Lister et réserver l\'équipement'),
        ],
      },
      {
        id: 'phase_3',
        title: 'Phase 3 : Réalisation',
        description: 'Exécuter l\'événement',
        status: 'not-started',
        tasks: [
          createTask('Installer la décoration', 'high', 'Mettre en place le décor'),
          createTask('Accueillir les invités', 'high', 'Gérer l\'arrivée des participants'),
          createTask('Coordonner le déroulement', 'high', 'Suivre le programme'),
          createTask('Gérer les imprévus', 'medium', 'Résoudre les problèmes en temps réel'),
        ],
      },
      {
        id: 'phase_4',
        title: 'Phase 4 : Clôture',
        description: 'Finaliser et évaluer l\'événement',
        status: 'not-started',
        tasks: [
          createTask('Ranger et nettoyer', 'medium', 'Remettre le lieu en état'),
          createTask('Remercier les participants', 'low', 'Envoyer des messages de remerciement'),
          createTask('Évaluer le succès', 'low', 'Analyser les retours et résultats'),
        ],
      },
    ],
    learning: [
      {
        id: 'phase_1',
        title: 'Phase 1 : Fondations',
        description: 'Acquérir les bases essentielles',
        status: 'not-started',
        tasks: [
          createTask('Comprendre les concepts de base', 'high', 'Étudier les fondamentaux'),
          createTask('Suivre un cours d\'introduction', 'high', 'Compléter une formation initiale'),
          createTask('Pratiquer les exercices simples', 'medium', 'Faire des exercices pratiques'),
        ],
      },
      {
        id: 'phase_2',
        title: 'Phase 2 : Approfondissement',
        description: 'Développer les compétences intermédiaires',
        status: 'not-started',
        tasks: [
          createTask('Étudier les concepts avancés', 'high', 'Approfondir les connaissances'),
          createTask('Réaliser des projets pratiques', 'high', 'Appliquer les compétences'),
          createTask('Participer à des discussions', 'medium', 'Échanger avec d\'autres apprenants'),
        ],
      },
      {
        id: 'phase_3',
        title: 'Phase 3 : Maîtrise',
        description: 'Atteindre un niveau expert',
        status: 'not-started',
        tasks: [
          createTask('Créer un projet personnel', 'high', 'Développer un projet complet'),
          createTask('Partager ses connaissances', 'medium', 'Enseigner ou créer du contenu'),
          createTask('Continuer la veille', 'low', 'Rester à jour sur le sujet'),
        ],
      },
    ],
    business: [
      {
        id: 'phase_1',
        title: 'Phase 1 : Étude de Marché',
        description: 'Analyser le marché et la concurrence',
        status: 'not-started',
        tasks: [
          createTask('Analyser le marché cible', 'high', 'Identifier les opportunités'),
          createTask('Étudier la concurrence', 'high', 'Analyser les concurrents'),
          createTask('Définir la proposition de valeur', 'high', 'Clarifier l\'offre unique'),
        ],
      },
      {
        id: 'phase_2',
        title: 'Phase 2 : Business Plan',
        description: 'Créer le plan d\'affaires',
        status: 'not-started',
        tasks: [
          createTask('Rédiger le business plan', 'high', 'Documenter la stratégie'),
          createTask('Établir les projections financières', 'high', 'Prévoir les revenus et coûts'),
          createTask('Définir la stratégie marketing', 'medium', 'Planifier l\'acquisition clients'),
        ],
      },
      {
        id: 'phase_3',
        title: 'Phase 3 : Lancement',
        description: 'Lancer l\'activité',
        status: 'not-started',
        tasks: [
          createTask('Créer l\'entité juridique', 'high', 'Enregistrer l\'entreprise'),
          createTask('Développer le produit/service', 'high', 'Créer l\'offre'),
          createTask('Lancer la campagne marketing', 'medium', 'Promouvoir l\'offre'),
          createTask('Acquérir les premiers clients', 'high', 'Générer les premières ventes'),
        ],
      },
      {
        id: 'phase_4',
        title: 'Phase 4 : Croissance',
        description: 'Développer l\'activité',
        status: 'not-started',
        tasks: [
          createTask('Optimiser les processus', 'medium', 'Améliorer l\'efficacité'),
          createTask('Élargir l\'offre', 'medium', 'Développer de nouveaux produits'),
          createTask('Recruter une équipe', 'low', 'Embaucher des collaborateurs'),
        ],
      },
    ],
    personal: [
      {
        id: 'phase_1',
        title: 'Phase 1 : Définition',
        description: 'Clarifier l\'objectif personnel',
        status: 'not-started',
        tasks: [
          createTask('Définir l\'objectif précis', 'high', 'Clarifier ce que vous voulez atteindre'),
          createTask('Identifier les motivations', 'medium', 'Comprendre pourquoi c\'est important'),
          createTask('Évaluer la situation actuelle', 'medium', 'Faire le point sur où vous en êtes'),
        ],
      },
      {
        id: 'phase_2',
        title: 'Phase 2 : Planification',
        description: 'Créer un plan d\'action',
        status: 'not-started',
        tasks: [
          createTask('Décomposer en étapes', 'high', 'Diviser l\'objectif en actions'),
          createTask('Définir un calendrier', 'medium', 'Fixer des échéances réalistes'),
          createTask('Identifier les ressources nécessaires', 'medium', 'Lister ce dont vous avez besoin'),
        ],
      },
      {
        id: 'phase_3',
        title: 'Phase 3 : Action',
        description: 'Passer à l\'action',
        status: 'not-started',
        tasks: [
          createTask('Commencer par la première étape', 'high', 'Faire le premier pas'),
          createTask('Maintenir la régularité', 'high', 'Créer une routine'),
          createTask('Suivre les progrès', 'medium', 'Mesurer l\'avancement'),
        ],
      },
      {
        id: 'phase_4',
        title: 'Phase 4 : Ajustement',
        description: 'Adapter et optimiser',
        status: 'not-started',
        tasks: [
          createTask('Évaluer les résultats', 'medium', 'Analyser ce qui fonctionne'),
          createTask('Ajuster la stratégie', 'medium', 'Modifier l\'approche si nécessaire'),
          createTask('Célébrer les victoires', 'low', 'Reconnaître les progrès'),
        ],
      },
    ],
  };

  return phaseTemplates[type] || phaseTemplates.project;
}

function createTask(
  title: string,
  priority: 'low' | 'medium' | 'high',
  description?: string
): Task {
  return {
    id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title,
    description,
    status: 'todo',
    priority,
    createdAt: Date.now(),
    subtasks: [],
  };
}

export function detectPlanIntent(message: string): PlanGenerationOptions | null {
  const lowerMessage = message.toLowerCase();
  
  const planKeywords = ['plan', 'planifier', 'organiser', 'projet', 'tâche', 'étapes'];
  const hasPlanIntent = planKeywords.some(keyword => lowerMessage.includes(keyword));
  
  if (!hasPlanIntent) return null;

  let type: PlanGenerationOptions['type'] = 'project';
  if (lowerMessage.includes('événement') || lowerMessage.includes('fête') || lowerMessage.includes('célébration')) {
    type = 'event';
  } else if (lowerMessage.includes('apprendre') || lowerMessage.includes('formation') || lowerMessage.includes('étudier')) {
    type = 'learning';
  } else if (lowerMessage.includes('entreprise') || lowerMessage.includes('business') || lowerMessage.includes('startup')) {
    type = 'business';
  } else if (lowerMessage.includes('personnel') || lowerMessage.includes('objectif') || lowerMessage.includes('habitude')) {
    type = 'personal';
  }

  let complexity: PlanGenerationOptions['complexity'] = 'medium';
  if (lowerMessage.includes('simple') || lowerMessage.includes('basique')) {
    complexity = 'simple';
  } else if (lowerMessage.includes('complexe') || lowerMessage.includes('détaillé') || lowerMessage.includes('complet')) {
    complexity = 'complex';
  }

  const titleMatch = message.match(/(?:plan|projet|organiser)\s+(?:pour|de|d')\s+(.+?)(?:\.|$|,)/i);
  const title = titleMatch ? titleMatch[1].trim() : 'Nouveau Projet';

  return {
    title,
    type,
    complexity,
  };
}
