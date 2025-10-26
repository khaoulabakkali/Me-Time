export interface Personnel {
  id?: string;
  nom: string;
  prenom: string;
  telephone: string;
  image?: string;
  cne: string;
  salaire: number;
  typesService?: string[]; // IDs des types de service assignés
  competences?: PersonnelCompetence[];
  piecesJointes?: PieceJointe[];
  dateCreation?: Date;
  dateModification?: Date;
}

export interface PersonnelFormData {
  nom: string;
  prenom: string;
  telephone: string;
  image?: File | string;
  cne: string;
  salaire: number;
  typesService?: string[];
  piecesJointes?: PieceJointe[];
}

export interface PieceJointe {
  id?: string;
  nom: string;
  type: string; // Type MIME du fichier
  taille: number; // Taille en bytes
  url?: string; // URL du fichier stocké
  dateAjout: Date;
}

export interface PersonnelCompetence {
  typeServiceId: string;
  niveau: 'debutant' | 'intermediaire' | 'expert';
  certifie?: boolean;
  dateObtention?: Date;
}

export interface PersonnelWithServices extends Personnel {
  servicesDetails?: {
    id: string;
    nom: string;
    couleur?: string;
    niveau?: 'debutant' | 'intermediaire' | 'expert';
  }[];
}
