import { STARTUPS } from './data';

export interface Startup {
  id: string;
  nom: string;
  secteur: string;
  ville: string;
  score: number;
  budget: number;
  description: string;
  equipe: number;
  stade: string;
  topPick: boolean;
  scoreDetails?: {
    marche: number;
    equipe: number;
    produit: number;
    finance: number;
  };
  forces?: string[];
  faiblesses?: string[];
  recommandations?: string[];
}

export interface Investment {
  id: string; // Startup ID
  montant: number;
  rendement: number;
  statut: 'Actif' | 'En attente';
}

export interface Conversation {
  id: string;
  nom: string;
  dernier: string;
  heure: string;
  nonLu: number;
  secteur: string;
  messages: {
    id: string;
    text: string;
    sender: 'investor' | 'startup' | 'ai';
    time: string;
  }[];
}

export interface AppNotification {
  id: string;
  textFr: string;
  textEn: string;
  date: string;
  read: boolean;
}

class AppStore {
  private startups: Startup[] = [];
  private portfolio: Investment[] = [];
  private conversations: Conversation[] = [];
  private currentRole: 'investor' | 'startup' = 'investor';
  private listeners: Set<() => void> = new Set();
  private language: 'fr' | 'en' = 'fr';
  private likedStartups: Set<string> = new Set();
  private notifications: AppNotification[] = [];
  private hideCapital: boolean = false;
  private shareData: boolean = true;

  constructor() {
    // Initialisation des startups avec des détails de scores IA par défaut
    this.startups = (STARTUPS as any[]).map(s => ({
      ...s,
      scoreDetails: s.scoreDetails || {
        marche: Math.floor(s.score * 0.95 + Math.random() * 5),
        equipe: Math.floor(s.score * 0.98 - Math.random() * 3),
        produit: Math.floor(s.score * 0.92 + Math.random() * 6),
        finance: Math.floor(s.score * 0.88 + Math.random() * 10),
      },
      forces: s.forces || [
        "Forte traction sur le marché local.",
        "Équipe technique très expérimentée.",
        "Produit évolutif et prêt à l'échelle."
      ],
      faiblesses: s.faiblesses || [
        "Besoin de structurer le département commercial.",
        "Dépendance réglementaire modérée."
      ],
      recommandations: s.recommandations || [
        "Accélérer le recrutement marketing.",
        "Diversifier les canaux d'acquisition client.",
        "Renforcer les partenariats stratégiques régionaux."
      ]
    }));

    // Initialisation du portefeuille
    this.portfolio = [
      { id: '1', montant: 150000, rendement: 12.5, statut: 'Actif' },
      { id: '3', montant: 200000, rendement: 8.2, statut: 'Actif' },
      { id: '5', montant: 80000, rendement: -2.1, statut: 'En attente' },
    ];

    // Initialisation des conversations
    const initialConversations: Conversation[] = [
      {
        id: 'ai-assistant',
        nom: 'Assistant IA LinkeDeal ✨',
        dernier: 'Bonjour ! Comment puis-je vous aider à trouver votre prochain investissement ?',
        heure: 'Maintenant',
        nonLu: 0,
        secteur: 'IA Recommander',
        messages: [
          {
            id: 'm-ai-1',
            text: "Bonjour ! Je suis l'Assistant IA LinkeDeal. Partagez avec moi votre domaine de travail d'intérêt et votre budget, et je vous trouverai la meilleure startup marocaine dans laquelle investir !",
            sender: 'ai',
            time: '12:00',
          }
        ]
      },
      {
        id: '1',
        nom: 'TechMaroc',
        dernier: 'Bonjour, on aimerait discuter de votre offre...',
        heure: '10:23',
        nonLu: 2,
        secteur: 'FinTech',
        messages: [
          { id: 'm-tm-1', text: 'Bonjour ! Merci pour votre intérêt pour TechMaroc.', sender: 'startup', time: '10:20' },
          { id: 'm-tm-2', text: 'Bonjour, on aimerait discuter de votre offre et de vos prévisions financières.', sender: 'investor', time: '10:22' },
          { id: 'm-tm-3', text: 'Avec plaisir, nous sommes disponibles cette semaine pour un appel.', sender: 'startup', time: '10:23' }
        ]
      },
      {
        id: '2',
        nom: 'EduLink',
        dernier: 'Merci pour votre intérêt !',
        heure: '09:15',
        nonLu: 0,
        secteur: 'EdTech',
        messages: [
          { id: 'm-el-1', text: 'Merci pour votre intérêt ! Notre pitch deck a été mis à jour.', sender: 'startup', time: '09:15' }
        ]
      },
      {
        id: '3',
        nom: 'HealthAI',
        dernier: 'Notre pitch deck est disponible.',
        heure: 'Hier',
        nonLu: 1,
        secteur: 'HealthTech',
        messages: [
          { id: 'm-ha-1', text: 'Bonjour, notre pitch deck est disponible pour examen.', sender: 'startup', time: 'Hier' }
        ]
      },
      {
        id: '4',
        nom: 'AgriSmart',
        dernier: 'On a mis à jour nos projections.',
        heure: 'Hier',
        nonLu: 0,
        secteur: 'AgriTech',
        messages: []
      },
      {
        id: '5',
        nom: 'SolarOujda',
        dernier: 'Quand êtes-vous disponible ?',
        heure: 'Lun',
        nonLu: 0,
        secteur: 'GreenTech',
        messages: []
      }
    ];

    this.conversations = initialConversations;

    // Initialisation des notifications
    this.notifications = [
      {
        id: 'n-1',
        textFr: "TechMaroc a mis à jour ses projections financières pour le tour de table Seed.",
        textEn: "TechMaroc updated its financial projections for the Seed funding round.",
        date: "10:23",
        read: false,
      },
      {
        id: 'n-2',
        textFr: "L'IA LinkeDeal a terminé l'analyse d'EduLink avec un score exceptionnel de 91/100 !",
        textEn: "LinkeDeal AI completed the analysis of EduLink with an exceptional score of 91/100!",
        date: "Hier",
        read: true,
      },
      {
        id: 'n-3',
        textFr: "Bienvenue sur LinkeDeal ! N'hésitez pas à poser vos questions à notre Assistant IA.",
        textEn: "Welcome to LinkeDeal! Feel free to ask questions to our AI Assistant.",
        date: "2j",
        read: true,
      }
    ];
  }

  // Getters & Language
  getLanguage() {
    return this.language;
  }

  setLanguage(lang: 'fr' | 'en') {
    this.language = lang;
    this.notify();
  }

  getHideCapital() {
    return this.hideCapital;
  }

  setHideCapital(val: boolean) {
    this.hideCapital = val;
    this.notify();
  }

  getShareData() {
    return this.shareData;
  }

  setShareData(val: boolean) {
    this.shareData = val;
    this.notify();
  }

  getLikedStartups() {
    return Array.from(this.likedStartups);
  }

  isStartupLiked(id: string) {
    return this.likedStartups.has(id);
  }

  toggleLikeStartup(id: string) {
    if (this.likedStartups.has(id)) {
      this.likedStartups.delete(id);
    } else {
      this.likedStartups.add(id);
    }
    this.notify();
  }

  getNotifications() {
    return [...this.notifications];
  }

  addNotification(textFr: string, textEn: string) {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    this.notifications.unshift({
      id: `n-${Date.now()}`,
      textFr,
      textEn,
      date: timeStr,
      read: false
    });
    this.notify();
  }

  markNotificationsAsRead() {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    this.notify();
  }

  clearNotifications() {
    this.notifications = [];
    this.notify();
  }

  getStartups() {
    return [...this.startups];
  }

  getPortfolio() {
    return [...this.portfolio];
  }

  getConversations() {
    return [...this.conversations];
  }

  getCurrentRole() {
    return this.currentRole;
  }

  // Setters & Actions
  setCurrentRole(role: 'investor' | 'startup') {
    this.currentRole = role;
    this.notify();
  }

  addStartup(startup: Omit<Startup, 'id' | 'topPick'>) {
    const newId = (this.startups.length + 1).toString();
    const newStartup: Startup = {
      ...startup,
      id: newId,
      topPick: startup.score >= 85,
    };
    this.startups.push(newStartup);
    this.addNotification(
      `Nouveau projet "${startup.nom}" publié avec un score IA de ${startup.score}/100 !`,
      `New project "${startup.nom}" published with an AI score of ${startup.score}/100!`
    );
    this.notify();
    return newStartup;
  }

  investInStartup(startupId: string, amount: number) {
    const existing = this.portfolio.find(p => p.id === startupId);
    if (existing) {
      existing.montant += amount;
    } else {
      this.portfolio.push({
        id: startupId,
        montant: amount,
        rendement: 0.0, // Initialement 0%
        statut: 'Actif',
      });
    }
    const startup = this.startups.find(s => s.id === startupId);
    const nom = startup ? startup.nom : 'Startup';
    this.addNotification(
      `Votre investissement de ${amount.toLocaleString()} MAD dans ${nom} a été validé.`,
      `Your investment of ${amount.toLocaleString()} MAD in ${nom} has been approved.`
    );
    this.notify();
  }

  addMessageToConversation(convId: string, sender: 'investor' | 'startup' | 'ai', text: string) {
    const conv = this.conversations.find(c => c.id === convId);
    if (conv) {
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      conv.messages.push({
        id: `m-${Date.now()}`,
        text,
        sender,
        time: timeStr
      });
      conv.dernier = text;
      conv.heure = 'Maintenant';
      if (sender !== 'investor') {
        conv.nonLu += 1;
      }
      this.notify();
    }
  }

  createNewConversation(startupId: string, startupName: string, sector: string) {
    const existing = this.conversations.find(c => c.id === startupId);
    if (existing) {
      return existing;
    }

    const newConv: Conversation = {
      id: startupId,
      nom: startupName,
      dernier: 'Discussion ouverte.',
      heure: 'Maintenant',
      nonLu: 0,
      secteur: sector,
      messages: [
        {
          id: `m-${Date.now()}`,
          text: `Bonjour ! Vous avez ouvert une discussion avec l'équipe de ${startupName}. Posez-leur vos questions ici.`,
          sender: 'startup',
          time: 'Maintenant'
        }
      ]
    };
    this.conversations.push(newConv);
    this.notify();
    return newConv;
  }

  // Pattern d'écoute réactif
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }
}

export const store = new AppStore();
export default store;
