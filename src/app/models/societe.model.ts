export interface Telephone {
  id?: string;
  numero: string;
  type: 'fixe' | 'mobile' | 'fax' | 'whatsapp';
  principal: boolean;
  actif: boolean;
}

export interface Adresse {
  id?: string;
  type: 'siege' | 'succursale' | 'depot' | 'autre';
  nom?: string; // Nom de la succursale/dépôt
  adresse: string;
  ville: string;
  codePostal?: string;
  pays: string;
  principale: boolean;
  actif: boolean;
}

export interface Societe {
  id?: string;
  nom: string;
  raisonSociale?: string;
  secteurActivite?: string;
  formeJuridique?: string;
  numeroRegistreCommerce?: string;
  numeroTVA?: string;
  numeroPatente?: string;
  capital?: number;
  dateCreation?: Date;
  
  // Contacts multiples
  telephones: Telephone[];
  adresses: Adresse[];
  
  // Contact principal (email, site web)
  email?: string;
  siteWeb?: string;
  
  // Informations complémentaires
  logo?: string;
  description?: string;
  
  // Métadonnées
  dateModification?: Date;
  actif: boolean;
}

export interface SocieteFormData {
  nom: string;
  raisonSociale?: string;
  secteurActivite?: string;
  formeJuridique?: string;
  numeroRegistreCommerce?: string;
  numeroTVA?: string;
  numeroPatente?: string;
  capital?: number;
  email?: string;
  siteWeb?: string;
  logo?: string | File;
  description?: string;
  telephones: Telephone[];
  adresses: Adresse[];
}

// Types pour les formulaires dynamiques
export interface TelephoneFormData {
  numero: string;
  type: 'fixe' | 'mobile' | 'fax' | 'whatsapp';
  principal: boolean;
}

export interface AdresseFormData {
  type: 'siege' | 'succursale' | 'depot' | 'autre';
  nom?: string;
  adresse: string;
  ville: string;
  codePostal?: string;
  pays: string;
  principale: boolean;
}
