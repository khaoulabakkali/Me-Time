export interface RendezVous {
  id?: string;
  numeroTelephone: string;
  nomClient: string;
  services: RendezVousService[];
  dateRendezVous: Date;
  heureDebut: string;
  heureFin: string;
  statut: 'confirme' | 'en_attente' | 'annule' | 'termine';
  notes?: string;
  prixTotal: number;
  dureeTotal: number; // en minutes
  dateCreation?: Date;
  dateModification?: Date;
}

export interface RendezVousService {
  typeServiceId: string;
  personnelId: string;
  prix: number;
  duree: number; // en minutes
  notes?: string;
}

export interface RendezVousFormData {
  numeroTelephone: string;
  nomClient: string;
  services: RendezVousService[];
  dateRendezVous: string; // Format ISO string pour les formulaires
  heureDebut: string;
  heureFin: string;
  notes?: string;
}

export interface RendezVousWithDetails extends RendezVous {
  servicesDetails?: {
    id: string;
    typeService: {
      id: string;
      nom: string;
      couleur?: string;
    };
    personnel: {
      id: string;
      nom: string;
      prenom: string;
    };
    prix: number;
    duree: number;
    notes?: string;
  }[];
}

export interface CreneauDisponible {
  date: Date;
  heureDebut: string;
  heureFin: string;
  personnelDisponible: string[];
}

export interface StatistiquesRendezVous {
  totalRendezVous: number;
  rendezVousAujourdhui: number;
  rendezVousSemaine: number;
  chiffresAffairesMois: number;
  tauxOccupation: number;
  servicesPopulaires: {
    serviceId: string;
    nom: string;
    count: number;
    couleur?: string;
  }[];
}
