import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { RendezVous, RendezVousFormData, RendezVousWithDetails, CreneauDisponible, StatistiquesRendezVous } from '../models/rendez-vous.model';
import { PersonnelService } from './personnel.service';
import { TypeServiceService } from './type-service.service';
import { Personnel } from '../models/personnel.model';
import { TypeService } from '../models/type-service.model';

@Injectable({
  providedIn: 'root'
})
export class RendezVousService {
  private rendezVous: RendezVous[] = [];
  private rendezVousSubject = new BehaviorSubject<RendezVous[]>([]);
  public rendezVous$ = this.rendezVousSubject.asObservable();

  constructor(
    private personnelService: PersonnelService,
    private typeServiceService: TypeServiceService
  ) {
    this.initializeDemoData();
  }

  private initializeDemoData() {
    const demoData: RendezVous[] = [
      {
        id: '1',
        numeroTelephone: '0612345678',
        nomClient: 'Amina Benali',
        services: [
          {
            typeServiceId: '1', // Soin du visage
            personnelId: '1', // Sophie Martin
            prix: 150,
            duree: 60
          },
          {
            typeServiceId: '2', // Manucure
            personnelId: '2', // Emma Dubois
            prix: 80,
            duree: 45
          }
        ],
        dateRendezVous: new Date('2025-03-25T10:00:00'),
        heureDebut: '10:00',
        heureFin: '12:30',
        statut: 'confirme',
        prixTotal: 230,
        dureeTotal: 105,
        notes: 'Cliente régulière, préfère les produits bio',
        dateCreation: new Date('2025-03-20T14:30:00'),
        dateModification: new Date('2025-03-20T14:30:00')
      },
      {
        id: '2',
        numeroTelephone: '0687654321',
        nomClient: 'Fatima Alaoui',
        services: [
          {
            typeServiceId: '3', // Massage
            personnelId: '1', // Sophie Martin
            prix: 120,
            duree: 90
          }
        ],
        dateRendezVous: new Date('2025-03-25T14:00:00'),
        heureDebut: '14:00',
        heureFin: '15:30',
        statut: 'en_attente',
        prixTotal: 120,
        dureeTotal: 90,
        dateCreation: new Date('2025-03-22T09:15:00'),
        dateModification: new Date('2025-03-22T09:15:00')
      },
      {
        id: '3',
        numeroTelephone: '0698765432',
        nomClient: 'Khadija Tazi',
        services: [
          {
            typeServiceId: '2', // Manucure
            personnelId: '2', // Emma Dubois
            prix: 80,
            duree: 45
          }
        ],
        dateRendezVous: new Date('2025-03-26T16:00:00'),
        heureDebut: '16:00',
        heureFin: '16:45',
        statut: 'confirme',
        prixTotal: 80,
        dureeTotal: 45,
        notes: 'Première visite',
        dateCreation: new Date('2025-03-23T11:20:00'),
        dateModification: new Date('2025-03-23T11:20:00')
      }
    ];
    
    this.rendezVous = demoData;
    this.rendezVousSubject.next(this.rendezVous);
  }

  // Obtenir tous les rendez-vous
  getAllRendezVous(): Observable<RendezVous[]> {
    return this.rendezVous$;
  }

  // Obtenir les rendez-vous avec détails enrichis
  getRendezVousWithDetails(): Observable<RendezVousWithDetails[]> {
    return combineLatest([
      this.rendezVous$,
      this.personnelService.getAllPersonnels(),
      this.typeServiceService.getAllTypesService()
    ]).pipe(
      map(([rendezVous, personnels, typesService]) => {
        return rendezVous.map(rdv => this.enrichRendezVousWithDetails(rdv, personnels, typesService));
      })
    );
  }

  // Enrichir un rendez-vous avec les détails
  private enrichRendezVousWithDetails(rendezVous: RendezVous, personnels: Personnel[], typesService: TypeService[]): RendezVousWithDetails {
    const servicesDetails = rendezVous.services.map(service => {
      const typeService = typesService.find(ts => ts.id === service.typeServiceId);
      const personnel = personnels.find(p => p.id === service.personnelId);
      
      return {
        id: service.typeServiceId + '_' + service.personnelId,
        typeService: {
          id: service.typeServiceId,
          nom: typeService?.nom || 'Service inconnu',
          couleur: typeService?.couleur || '#e8b4b8'
        },
        personnel: {
          id: service.personnelId,
          nom: personnel?.nom || 'Personnel',
          prenom: personnel?.prenom || 'inconnu'
        },
        prix: service.prix,
        duree: service.duree,
        notes: service.notes
      };
    });

    return {
      ...rendezVous,
      servicesDetails
    };
  }

  // Obtenir un rendez-vous par ID
  getRendezVousById(id: string): RendezVous | undefined {
    return this.rendezVous.find(rdv => rdv.id === id);
  }

  // Ajouter un nouveau rendez-vous
  addRendezVous(rendezVousData: RendezVousFormData): Observable<RendezVous> {
    return new Observable(observer => {
      const prixTotal = rendezVousData.services.reduce((total, service) => total + service.prix, 0);
      const dureeTotal = rendezVousData.services.reduce((total, service) => total + service.duree, 0);

      const newRendezVous: RendezVous = {
        id: this.generateId(),
        numeroTelephone: rendezVousData.numeroTelephone,
        nomClient: rendezVousData.nomClient,
        services: rendezVousData.services,
        dateRendezVous: new Date(rendezVousData.dateRendezVous),
        heureDebut: rendezVousData.heureDebut,
        heureFin: rendezVousData.heureFin,
        statut: 'en_attente',
        notes: rendezVousData.notes,
        prixTotal,
        dureeTotal,
        dateCreation: new Date(),
        dateModification: new Date()
      };

      // Simuler un délai d'API
      setTimeout(() => {
        this.rendezVous.push(newRendezVous);
        this.rendezVousSubject.next([...this.rendezVous]);
        observer.next(newRendezVous);
        observer.complete();
      }, 500);
    });
  }

  // Mettre à jour un rendez-vous
  updateRendezVous(id: string, rendezVousData: RendezVousFormData): Observable<RendezVous> {
    return new Observable(observer => {
      const index = this.rendezVous.findIndex(rdv => rdv.id === id);
      
      if (index !== -1) {
        const prixTotal = rendezVousData.services.reduce((total, service) => total + service.prix, 0);
        const dureeTotal = rendezVousData.services.reduce((total, service) => total + service.duree, 0);

        const updatedRendezVous: RendezVous = {
          ...this.rendezVous[index],
          numeroTelephone: rendezVousData.numeroTelephone,
          nomClient: rendezVousData.nomClient,
          services: rendezVousData.services,
          dateRendezVous: new Date(rendezVousData.dateRendezVous),
          heureDebut: rendezVousData.heureDebut,
          heureFin: rendezVousData.heureFin,
          notes: rendezVousData.notes,
          prixTotal,
          dureeTotal,
          dateModification: new Date()
        };

        // Simuler un délai d'API
        setTimeout(() => {
          this.rendezVous[index] = updatedRendezVous;
          this.rendezVousSubject.next([...this.rendezVous]);
          observer.next(updatedRendezVous);
          observer.complete();
        }, 500);
      } else {
        observer.error('Rendez-vous non trouvé');
      }
    });
  }

  // Supprimer un rendez-vous
  deleteRendezVous(id: string): Observable<boolean> {
    return new Observable(observer => {
      const index = this.rendezVous.findIndex(rdv => rdv.id === id);
      
      if (index !== -1) {
        // Simuler un délai d'API
        setTimeout(() => {
          this.rendezVous.splice(index, 1);
          this.rendezVousSubject.next([...this.rendezVous]);
          observer.next(true);
          observer.complete();
        }, 300);
      } else {
        observer.error('Rendez-vous non trouvé');
      }
    });
  }

  // Changer le statut d'un rendez-vous
  updateStatut(id: string, statut: 'confirme' | 'en_attente' | 'annule' | 'termine'): Observable<RendezVous> {
    return new Observable(observer => {
      const index = this.rendezVous.findIndex(rdv => rdv.id === id);
      
      if (index !== -1) {
        this.rendezVous[index] = {
          ...this.rendezVous[index],
          statut,
          dateModification: new Date()
        };

        setTimeout(() => {
          this.rendezVousSubject.next([...this.rendezVous]);
          observer.next(this.rendezVous[index]);
          observer.complete();
        }, 200);
      } else {
        observer.error('Rendez-vous non trouvé');
      }
    });
  }

  // Obtenir les créneaux disponibles pour une date
  getCreneauxDisponibles(date: Date): Observable<CreneauDisponible[]> {
    return new Observable(observer => {
      // Simuler la logique de disponibilité
      const creneaux: CreneauDisponible[] = [
        {
          date,
          heureDebut: '09:00',
          heureFin: '10:00',
          personnelDisponible: ['1', '2']
        },
        {
          date,
          heureDebut: '10:00',
          heureFin: '11:00',
          personnelDisponible: ['2']
        },
        {
          date,
          heureDebut: '11:00',
          heureFin: '12:00',
          personnelDisponible: ['1', '2']
        },
        {
          date,
          heureDebut: '14:00',
          heureFin: '15:00',
          personnelDisponible: ['1']
        },
        {
          date,
          heureDebut: '15:00',
          heureFin: '16:00',
          personnelDisponible: ['1', '2']
        },
        {
          date,
          heureDebut: '16:00',
          heureFin: '17:00',
          personnelDisponible: ['2']
        }
      ];

      setTimeout(() => {
        observer.next(creneaux);
        observer.complete();
      }, 300);
    });
  }

  // Obtenir les statistiques des rendez-vous
  getStatistiques(): Observable<StatistiquesRendezVous> {
    return combineLatest([
      this.rendezVous$,
      this.typeServiceService.getAllTypesService()
    ]).pipe(
      map(([rendezVous, typesService]) => {
        const aujourd = new Date();
        const debutSemaine = new Date(aujourd.setDate(aujourd.getDate() - aujourd.getDay()));
        const debutMois = new Date(aujourd.getFullYear(), aujourd.getMonth(), 1);

        const rendezVousAujourdhui = rendezVous.filter(rdv => 
          new Date(rdv.dateRendezVous).toDateString() === new Date().toDateString()
        ).length;

        const rendezVousSemaine = rendezVous.filter(rdv => 
          new Date(rdv.dateRendezVous) >= debutSemaine
        ).length;

        const chiffresAffairesMois = rendezVous
          .filter(rdv => new Date(rdv.dateRendezVous) >= debutMois && rdv.statut === 'termine')
          .reduce((total, rdv) => total + rdv.prixTotal, 0);

        // Calculer les services populaires
        const serviceCount: { [key: string]: number } = {};
        rendezVous.forEach(rdv => {
          rdv.services.forEach(service => {
            serviceCount[service.typeServiceId] = (serviceCount[service.typeServiceId] || 0) + 1;
          });
        });

        const servicesPopulaires = Object.entries(serviceCount)
          .map(([serviceId, count]) => {
            const typeService = typesService.find(ts => ts.id === serviceId);
            return {
              serviceId,
              nom: typeService?.nom || 'Service inconnu',
              count,
              couleur: typeService?.couleur
            };
          })
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        return {
          totalRendezVous: rendezVous.length,
          rendezVousAujourdhui,
          rendezVousSemaine,
          chiffresAffairesMois,
          tauxOccupation: Math.round((rendezVousSemaine / 35) * 100), // 35 créneaux par semaine
          servicesPopulaires
        };
      })
    );
  }

  // Valider les données d'un rendez-vous
  validateRendezVousData(data: RendezVousFormData): string[] {
    const errors: string[] = [];

    if (!data.numeroTelephone?.trim()) {
      errors.push('Le numéro de téléphone est requis');
    } else if (!/^0[1-9]\d{8}$/.test(data.numeroTelephone)) {
      errors.push('Le format du téléphone est invalide (ex: 0612345678)');
    }

    if (!data.nomClient?.trim()) {
      errors.push('Le nom du client est requis');
    } else if (data.nomClient.trim().length < 2) {
      errors.push('Le nom du client doit contenir au moins 2 caractères');
    }

    if (!data.services || data.services.length === 0) {
      errors.push('Au moins un service doit être sélectionné');
    }

    if (!data.dateRendezVous) {
      errors.push('La date du rendez-vous est requise');
    } else {
      const dateRdv = new Date(data.dateRendezVous);
      const aujourd = new Date();
      aujourd.setHours(0, 0, 0, 0);
      
      if (dateRdv < aujourd) {
        errors.push('La date du rendez-vous ne peut pas être dans le passé');
      }
    }

    if (!data.heureDebut) {
      errors.push('L\'heure de début est requise');
    }

    if (!data.heureFin) {
      errors.push('L\'heure de fin est requise');
    }

    if (data.heureDebut && data.heureFin && data.heureDebut >= data.heureFin) {
      errors.push('L\'heure de fin doit être après l\'heure de début');
    }

    return errors;
  }

  // Générer un ID unique
  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}
