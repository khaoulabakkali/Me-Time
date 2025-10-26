import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Societe, SocieteFormData, Telephone, Adresse } from '../models/societe.model';

@Injectable({
  providedIn: 'root'
})
export class SocieteService {
  private societe: Societe | null = null;
  private societeSubject = new BehaviorSubject<Societe | null>(null);
  public societe$ = this.societeSubject.asObservable();

  constructor() {
    this.loadSocieteFromStorage();
  }

  // Charger les données depuis le localStorage
  private loadSocieteFromStorage() {
    const savedSociete = localStorage.getItem('mkBoutique_societe');
    if (savedSociete) {
      try {
        this.societe = JSON.parse(savedSociete);
        // Convertir les dates string en objets Date
        if (this.societe?.dateCreation) {
          this.societe.dateCreation = new Date(this.societe.dateCreation);
        }
        if (this.societe?.dateModification) {
          this.societe.dateModification = new Date(this.societe.dateModification);
        }
        this.societeSubject.next(this.societe);
      } catch (error) {
        console.error('Erreur lors du chargement des données société:', error);
        this.initializeDefaultSociete();
      }
    } else {
      this.initializeDefaultSociete();
    }
  }

  // Initialiser une société par défaut
  private initializeDefaultSociete() {
    this.societe = {
      id: this.generateId(),
      nom: 'Me Time',
      raisonSociale: 'Me Time SARL',
      secteurActivite: 'Beauté et Bien-être',
      formeJuridique: 'SARL',
      telephones: [
        {
          id: this.generateId(),
          numero: '0522123456',
          type: 'fixe',
          principal: true,
          actif: true
        }
      ],
      adresses: [
        {
          id: this.generateId(),
          type: 'siege',
          adresse: '123 Avenue Mohammed V',
          ville: 'Casablanca',
          codePostal: '20000',
          pays: 'Maroc',
          principale: true,
          actif: true
        }
      ],
      email: 'contact@metime.ma',
      dateCreation: new Date(),
      dateModification: new Date(),
      actif: true
    };
    
    this.saveSocieteToStorage();
    this.societeSubject.next(this.societe);
  }

  // Sauvegarder dans le localStorage
  private saveSocieteToStorage() {
    if (this.societe) {
      localStorage.setItem('mkBoutique_societe', JSON.stringify(this.societe));
    }
  }

  // Générer un ID unique
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Obtenir les informations de la société
  getSociete(): Societe | null {
    return this.societe;
  }

  // Mettre à jour les informations de la société
  updateSociete(societeData: SocieteFormData): Observable<Societe> {
    return new Observable(observer => {
      try {
        if (!this.societe) {
          this.initializeDefaultSociete();
        }

        const updatedSociete: Societe = {
          ...this.societe!,
          nom: societeData.nom,
          raisonSociale: societeData.raisonSociale,
          secteurActivite: societeData.secteurActivite,
          formeJuridique: societeData.formeJuridique,
          numeroRegistreCommerce: societeData.numeroRegistreCommerce,
          numeroTVA: societeData.numeroTVA,
          numeroPatente: societeData.numeroPatente,
          capital: societeData.capital,
          email: societeData.email,
          siteWeb: societeData.siteWeb,
          logo: typeof societeData.logo === 'string' ? societeData.logo : this.societe?.logo,
          description: societeData.description,
          telephones: societeData.telephones.map(tel => ({
            ...tel,
            id: tel.id || this.generateId(),
            actif: true
          })),
          adresses: societeData.adresses.map(addr => ({
            ...addr,
            id: addr.id || this.generateId(),
            actif: true
          })),
          dateModification: new Date()
        };

        this.societe = updatedSociete;
        this.saveSocieteToStorage();
        this.societeSubject.next(this.societe);

        observer.next(this.societe);
        observer.complete();
      } catch (error) {
        observer.error(error);
      }
    });
  }

  // Validation des données
  validateSocieteData(societeData: SocieteFormData): string[] {
    const errors: string[] = [];

    if (!societeData.nom || societeData.nom.trim().length < 2) {
      errors.push('Le nom de la société doit contenir au moins 2 caractères');
    }

    if (societeData.email && !this.isValidEmail(societeData.email)) {
      errors.push('Format d\'email invalide');
    }

    if (societeData.siteWeb && !this.isValidUrl(societeData.siteWeb)) {
      errors.push('Format d\'URL invalide pour le site web');
    }

    // Validation des téléphones
    if (societeData.telephones.length === 0) {
      errors.push('Au moins un numéro de téléphone est requis');
    } else {
      societeData.telephones.forEach((tel, index) => {
        if (!tel.numero || tel.numero.trim().length < 8) {
          errors.push(`Téléphone ${index + 1}: numéro invalide`);
        }
      });
    }

    // Validation des adresses
    if (societeData.adresses.length === 0) {
      errors.push('Au moins une adresse est requise');
    } else {
      societeData.adresses.forEach((addr, index) => {
        if (!addr.adresse || addr.adresse.trim().length < 5) {
          errors.push(`Adresse ${index + 1}: adresse trop courte`);
        }
        if (!addr.ville || addr.ville.trim().length < 2) {
          errors.push(`Adresse ${index + 1}: ville requise`);
        }
        if (!addr.pays || addr.pays.trim().length < 2) {
          errors.push(`Adresse ${index + 1}: pays requis`);
        }
      });
    }

    return errors;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}
