import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TypeService, TypeServiceFormData, TypeServiceStats } from '../models/type-service.model';

@Injectable({
  providedIn: 'root'
})
export class TypeServiceService {
  private typesService: TypeService[] = [];
  private typesServiceSubject = new BehaviorSubject<TypeService[]>([]);
  public typesService$ = this.typesServiceSubject.asObservable();

  constructor() {
    this.initializeDemoData();
  }

  private initializeDemoData() {
    const demoData: TypeService[] = [
      {
        id: '1',
        nom: 'Soin du visage',
        description: 'Soin complet du visage avec nettoyage et hydratation',
        prix: 250,
        duree: 60,
        couleur: '#ff6b8a',
        actif: true,
        dateCreation: new Date('2024-01-15'),
        dateModification: new Date('2024-01-15')
      },
      {
        id: '2',
        nom: 'Manucure',
        description: 'Soin des ongles avec pose de vernis',
        prix: 150,
        duree: 45,
        couleur: '#e8b4b8',
        actif: true,
        dateCreation: new Date('2024-02-10'),
        dateModification: new Date('2024-02-10')
      },
      {
        id: '3',
        nom: 'Massage relaxant',
        description: 'Massage de détente pour le corps',
        prix: 300,
        duree: 90,
        couleur: '#f4d2d7',
        actif: false,
        dateCreation: new Date('2024-03-05'),
        dateModification: new Date('2024-03-05')
      }
    ];
    
    this.typesService = demoData;
    this.typesServiceSubject.next(this.typesService);
  }

  // Obtenir tous les types de service
  getAllTypesService(): Observable<TypeService[]> {
    return this.typesService$;
  }

  // Obtenir les types de service actifs
  getActiveTypesService(): TypeService[] {
    return this.typesService.filter(ts => ts.actif);
  }

  // Obtenir un type de service par ID
  getTypeServiceById(id: string): TypeService | undefined {
    return this.typesService.find(ts => ts.id === id);
  }

  // Ajouter un nouveau type de service
  addTypeService(typeServiceData: TypeServiceFormData): Observable<TypeService> {
    return new Observable(observer => {
      const newTypeService: TypeService = {
        id: this.generateId(),
        ...typeServiceData,
        dateCreation: new Date(),
        dateModification: new Date()
      };

      setTimeout(() => {
        this.typesService.push(newTypeService);
        this.typesServiceSubject.next([...this.typesService]);
        observer.next(newTypeService);
        observer.complete();
      }, 500);
    });
  }

  // Mettre à jour un type de service
  updateTypeService(id: string, typeServiceData: TypeServiceFormData): Observable<TypeService> {
    return new Observable(observer => {
      const index = this.typesService.findIndex(ts => ts.id === id);
      
      if (index !== -1) {
        const updatedTypeService: TypeService = {
          ...this.typesService[index],
          ...typeServiceData,
          dateModification: new Date()
        };

        setTimeout(() => {
          this.typesService[index] = updatedTypeService;
          this.typesServiceSubject.next([...this.typesService]);
          observer.next(updatedTypeService);
          observer.complete();
        }, 500);
      } else {
        observer.error('Type de service non trouvé');
      }
    });
  }

  // Supprimer un type de service
  deleteTypeService(id: string): Observable<boolean> {
    return new Observable(observer => {
      const index = this.typesService.findIndex(ts => ts.id === id);
      
      if (index !== -1) {
        setTimeout(() => {
          this.typesService.splice(index, 1);
          this.typesServiceSubject.next([...this.typesService]);
          observer.next(true);
          observer.complete();
        }, 300);
      } else {
        observer.error('Type de service non trouvé');
      }
    });
  }

  // Activer/Désactiver un type de service
  toggleTypeServiceStatus(id: string): Observable<TypeService> {
    return new Observable(observer => {
      const index = this.typesService.findIndex(ts => ts.id === id);
      
      if (index !== -1) {
        const updatedTypeService = {
          ...this.typesService[index],
          actif: !this.typesService[index].actif,
          dateModification: new Date()
        };

        setTimeout(() => {
          this.typesService[index] = updatedTypeService;
          this.typesServiceSubject.next([...this.typesService]);
          observer.next(updatedTypeService);
          observer.complete();
        }, 300);
      } else {
        observer.error('Type de service non trouvé');
      }
    });
  }

  // Rechercher des types de service
  searchTypesService(query: string): TypeService[] {
    if (!query.trim()) {
      return this.typesService;
    }
    
    const searchTerm = query.toLowerCase();
    return this.typesService.filter(typeService => 
      typeService.nom.toLowerCase().includes(searchTerm) ||
      typeService.description?.toLowerCase().includes(searchTerm)
    );
  }

  // Obtenir les statistiques
  getStats(): TypeServiceStats {
    const total = this.typesService.length;
    const actifs = this.typesService.filter(ts => ts.actif).length;
    const inactifs = total - actifs;
    const prixMoyen = total > 0 ? 
      this.typesService.reduce((sum, ts) => sum + ts.prix, 0) / total : 0;

    return {
      total,
      actifs,
      inactifs,
      prixMoyen
    };
  }

  // Générer un ID unique
  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Valider les données du type de service
  validateTypeServiceData(data: TypeServiceFormData): string[] {
    const errors: string[] = [];

    if (!data.nom?.trim()) {
      errors.push('Le nom est requis');
    }

    if (!data.prix || data.prix <= 0) {
      errors.push('Le prix doit être supérieur à 0');
    }

    if (!data.duree || data.duree <= 0) {
      errors.push('La durée doit être supérieure à 0');
    }

    return errors;
  }

  // Obtenir les couleurs prédéfinies
  getPredefinedColors(): string[] {
    return [
      '#ff6b8a', '#e8b4b8', '#f4d2d7', '#d4a5aa',
      '#ff9999', '#ffb3ba', '#ffc0cb', '#dda0dd',
      '#98fb98', '#87ceeb', '#f0e68c', '#ffa07a'
    ];
  }
}
