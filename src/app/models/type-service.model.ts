export interface TypeService {
  id?: string;
  nom: string;
  description?: string;
  prix: number;
  duree: number; // en minutes
  couleur?: string;
  actif: boolean;
  dateCreation?: Date;
  dateModification?: Date;
}

export interface TypeServiceFormData {
  nom: string;
  description?: string;
  prix: number;
  duree: number;
  couleur?: string;
  actif: boolean;
}

export interface TypeServiceStats {
  total: number;
  actifs: number;
  inactifs: number;
  prixMoyen: number;
}
