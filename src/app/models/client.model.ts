export interface Client {
  id?: string;
  nom: string;
  prenom: string;
  numero: string; // Numéro client unique
  telephone: string;
  identite: string; // Numéro de carte d'identité
  email?: string;
  adresse?: string;
  dateNaissance?: Date;
  notes?: string;
  dateCreation?: Date;
  dateModification?: Date;
}

export interface ClientFormData {
  nom: string;
  prenom: string;
  numero: string;
  telephone: string;
  identite: string;
  email?: string;
  adresse?: string;
  dateNaissance?: Date;
  notes?: string;
}

export interface ClientSearchResult extends Client {
  matchedFields?: string[]; // Champs qui correspondent à la recherche
}
