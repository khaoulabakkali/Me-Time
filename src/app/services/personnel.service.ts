import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Personnel, PersonnelFormData, PersonnelCompetence } from '../models/personnel.model';

@Injectable({
  providedIn: 'root'
})
export class PersonnelService {
  private personnels: Personnel[] = [];
  private personnelsSubject = new BehaviorSubject<Personnel[]>([]);
  public personnels$ = this.personnelsSubject.asObservable();

  constructor() {
    // Données de démonstration
    this.initializeDemoData();
  }

  private initializeDemoData() {
    const demoData: Personnel[] = [
      {
        id: '1',
        nom: 'Martin',
        prenom: 'Sophie',
        telephone: '0612345678',
        cne: 'AB123456',
        salaire: 3500,
        image: 'https://via.placeholder.com/150/f4d2d7/5d4e75?text=SM',
        typesService: ['1', '2'], // Soin du visage et Manucure
        competences: [
          {
            typeServiceId: '1',
            niveau: 'expert',
            certifie: true,
            dateObtention: new Date('2023-06-15')
          },
          {
            typeServiceId: '2',
            niveau: 'intermediaire',
            certifie: false,
            dateObtention: new Date('2023-09-20')
          }
        ],
        dateCreation: new Date('2024-01-15'),
        dateModification: new Date('2024-01-15')
      },
      {
        id: '2',
        nom: 'Dubois',
        prenom: 'Emma',
        telephone: '0687654321',
        cne: 'CD789012',
        salaire: 4200,
        image: 'https://via.placeholder.com/150/e8b4b8/5d4e75?text=ED',
        typesService: ['2', '3'], // Manucure et Massage
        competences: [
          {
            typeServiceId: '2',
            niveau: 'expert',
            certifie: true,
            dateObtention: new Date('2023-03-10')
          },
          {
            typeServiceId: '3',
            niveau: 'debutant',
            certifie: false,
            dateObtention: new Date('2024-01-05')
          }
        ],
        dateCreation: new Date('2024-02-10'),
        dateModification: new Date('2024-02-10')
      }
    ];
    
    this.personnels = demoData;
    this.personnelsSubject.next(this.personnels);
  }

  // Obtenir tous les personnels
  getAllPersonnels(): Observable<Personnel[]> {
    return this.personnels$;
  }

  // Obtenir un personnel par ID
  getPersonnelById(id: string): Personnel | undefined {
    return this.personnels.find(p => p.id === id);
  }

  // Ajouter un nouveau personnel
  addPersonnel(personnelData: PersonnelFormData): Observable<Personnel> {
    return new Observable(observer => {
      const newPersonnel: Personnel = {
        id: this.generateId(),
        nom: personnelData.nom,
        prenom: personnelData.prenom,
        telephone: personnelData.telephone,
        cne: personnelData.cne,
        salaire: personnelData.salaire,
        image: typeof personnelData.image === 'string' ? personnelData.image : undefined,
        typesService: personnelData.typesService ? [...personnelData.typesService] : [],
        competences: this.createDefaultCompetences(personnelData.typesService || []),
        piecesJointes: personnelData.piecesJointes ? [...personnelData.piecesJointes] : [],
        dateCreation: new Date(),
        dateModification: new Date()
      };

      // Simuler un délai d'API
      setTimeout(() => {
        this.personnels.push(newPersonnel);
        this.personnelsSubject.next([...this.personnels]);
        observer.next(newPersonnel);
        observer.complete();
      }, 500);
    });
  }

  // Mettre à jour un personnel
  updatePersonnel(id: string, personnelData: PersonnelFormData): Observable<Personnel> {
    return new Observable(observer => {
      const index = this.personnels.findIndex(p => p.id === id);
      
      if (index !== -1) {
        const updatedPersonnel: Personnel = {
          ...this.personnels[index],
          nom: personnelData.nom,
          prenom: personnelData.prenom,
          telephone: personnelData.telephone,
          cne: personnelData.cne,
          salaire: personnelData.salaire,
          image: typeof personnelData.image === 'string' ? personnelData.image : this.personnels[index].image,
          typesService: personnelData.typesService ? [...personnelData.typesService] : [],
          competences: this.updateCompetences(this.personnels[index].competences || [], personnelData.typesService || []),
          piecesJointes: personnelData.piecesJointes ? [...personnelData.piecesJointes] : this.personnels[index].piecesJointes,
          dateModification: new Date()
        };

        // Simuler un délai d'API
        setTimeout(() => {
          this.personnels[index] = updatedPersonnel;
          this.personnelsSubject.next([...this.personnels]);
          observer.next(updatedPersonnel);
          observer.complete();
        }, 500);
      } else {
        observer.error('Personnel non trouvé');
      }
    });
  }

  // Supprimer un personnel
  deletePersonnel(id: string): Observable<boolean> {
    return new Observable(observer => {
      const index = this.personnels.findIndex(p => p.id === id);
      
      if (index !== -1) {
        // Simuler un délai d'API
        setTimeout(() => {
          this.personnels.splice(index, 1);
          this.personnelsSubject.next([...this.personnels]);
          observer.next(true);
          observer.complete();
        }, 300);
      } else {
        observer.error('Personnel non trouvé');
      }
    });
  }

  // Rechercher des personnels
  searchPersonnels(query: string): Personnel[] {
    if (!query.trim()) {
      return this.personnels;
    }
    
    const searchTerm = query.toLowerCase();
    return this.personnels.filter(personnel => 
      personnel.nom.toLowerCase().includes(searchTerm) ||
      personnel.prenom.toLowerCase().includes(searchTerm) ||
      personnel.telephone.includes(searchTerm) ||
      personnel.cne.toLowerCase().includes(searchTerm)
    );
  }

  // Générer un ID unique
  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Valider les données du personnel
  validatePersonnelData(data: PersonnelFormData): string[] {
    const errors: string[] = [];

    if (!data.nom?.trim()) {
      errors.push('Le nom est requis');
    }

    if (!data.prenom?.trim()) {
      errors.push('Le prénom est requis');
    }

    if (!data.telephone?.trim()) {
      errors.push('Le téléphone est requis');
    } else if (!/^0[1-9]\d{8}$/.test(data.telephone)) {
      errors.push('Le format du téléphone est invalide (ex: 0612345678)');
    }

    if (!data.cne?.trim()) {
      errors.push('Le CNE est requis');
    } else if (!/^[A-Z]{2}\d{6}$/.test(data.cne)) {
      errors.push('Le format du CNE est invalide (ex: AB123456)');
    }

    if (!data.salaire || data.salaire <= 0) {
      errors.push('Le salaire doit être supérieur à 0');
    }

    return errors;
  }

  // Créer des compétences par défaut pour les nouveaux services
  private createDefaultCompetences(serviceIds: string[]): PersonnelCompetence[] {
    return serviceIds.map(serviceId => ({
      typeServiceId: serviceId,
      niveau: 'debutant' as const,
      certifie: false,
      dateObtention: new Date()
    }));
  }

  // Mettre à jour les compétences lors de la modification des services
  private updateCompetences(existingCompetences: PersonnelCompetence[], newServiceIds: string[]): PersonnelCompetence[] {
    const competences = [...existingCompetences];
    
    // Ajouter des compétences pour les nouveaux services
    newServiceIds.forEach(serviceId => {
      const existingCompetence = competences.find(c => c.typeServiceId === serviceId);
      if (!existingCompetence) {
        competences.push({
          typeServiceId: serviceId,
          niveau: 'debutant',
          certifie: false,
          dateObtention: new Date()
        });
      }
    });

    // Supprimer les compétences pour les services non assignés
    return competences.filter(c => newServiceIds.includes(c.typeServiceId));
  }
}
