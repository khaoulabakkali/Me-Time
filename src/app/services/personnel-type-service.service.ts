import { Injectable } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';
import { PersonnelService } from './personnel.service';
import { TypeServiceService } from './type-service.service';
import { Personnel, PersonnelWithServices, PersonnelCompetence } from '../models/personnel.model';
import { TypeService } from '../models/type-service.model';

@Injectable({
  providedIn: 'root'
})
export class PersonnelTypeServiceService {

  constructor(
    private personnelService: PersonnelService,
    private typeServiceService: TypeServiceService
  ) {}

  // Obtenir le personnel avec les détails des services
  getPersonnelWithServices(): Observable<PersonnelWithServices[]> {
    return combineLatest([
      this.personnelService.getAllPersonnels(),
      this.typeServiceService.getAllTypesService()
    ]).pipe(
      map(([personnels, typesService]) => {
        return personnels.map(personnel => this.enrichPersonnelWithServices(personnel, typesService));
      })
    );
  }

  // Obtenir un personnel spécifique avec ses services
  getPersonnelWithServicesById(id: string): Observable<PersonnelWithServices | null> {
    return combineLatest([
      this.personnelService.getAllPersonnels(),
      this.typeServiceService.getAllTypesService()
    ]).pipe(
      map(([personnels, typesService]) => {
        const personnel = personnels.find(p => p.id === id);
        return personnel ? this.enrichPersonnelWithServices(personnel, typesService) : null;
      })
    );
  }

  // Enrichir un personnel avec les détails de ses services
  private enrichPersonnelWithServices(personnel: Personnel, typesService: TypeService[]): PersonnelWithServices {
    const servicesDetails = personnel.typesService?.map(serviceId => {
      const typeService = typesService.find(ts => ts.id === serviceId);
      const competence = personnel.competences?.find(c => c.typeServiceId === serviceId);
      
      return {
        id: serviceId,
        nom: typeService?.nom || 'Service inconnu',
        couleur: typeService?.couleur || '#e8b4b8',
        niveau: competence?.niveau
      };
    }).filter(service => service.nom !== 'Service inconnu') || [];

    return {
      ...personnel,
      servicesDetails
    };
  }

  // Assigner des types de service à un personnel
  assignServicesToPersonnel(personnelId: string, serviceIds: string[]): Observable<Personnel> {
    const personnel = this.personnelService.getPersonnelById(personnelId);
    if (!personnel) {
      throw new Error('Personnel non trouvé');
    }

    const updatedData = {
      ...personnel,
      typesService: serviceIds,
      // Créer des compétences par défaut pour les nouveaux services
      competences: this.createDefaultCompetences(serviceIds, personnel.competences || [])
    };

    return this.personnelService.updatePersonnel(personnelId, updatedData);
  }

  // Créer des compétences par défaut pour les nouveaux services
  private createDefaultCompetences(serviceIds: string[], existingCompetences: PersonnelCompetence[]): PersonnelCompetence[] {
    const competences = [...existingCompetences];
    
    serviceIds.forEach(serviceId => {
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
    return competences.filter(c => serviceIds.includes(c.typeServiceId));
  }

  // Mettre à jour le niveau de compétence d'un personnel pour un service
  updatePersonnelCompetence(personnelId: string, serviceId: string, niveau: 'debutant' | 'intermediaire' | 'expert', certifie?: boolean): Observable<Personnel> {
    const personnel = this.personnelService.getPersonnelById(personnelId);
    if (!personnel) {
      throw new Error('Personnel non trouvé');
    }

    const competences = personnel.competences || [];
    const competenceIndex = competences.findIndex(c => c.typeServiceId === serviceId);

    if (competenceIndex !== -1) {
      competences[competenceIndex] = {
        ...competences[competenceIndex],
        niveau,
        certifie: certifie !== undefined ? certifie : competences[competenceIndex].certifie,
        dateObtention: new Date()
      };
    } else {
      competences.push({
        typeServiceId: serviceId,
        niveau,
        certifie: certifie || false,
        dateObtention: new Date()
      });
    }

    const updatedData = {
      ...personnel,
      competences
    };

    return this.personnelService.updatePersonnel(personnelId, updatedData);
  }

  // Obtenir les statistiques des compétences
  getCompetenceStats(): Observable<{
    totalPersonnelAvecServices: number;
    servicesLesPlusAssignes: { serviceId: string; nom: string; count: number; couleur?: string }[];
    niveauxCompetences: { niveau: string; count: number }[];
  }> {
    return combineLatest([
      this.personnelService.getAllPersonnels(),
      this.typeServiceService.getAllTypesService()
    ]).pipe(
      map(([personnels, typesService]) => {
        const totalPersonnelAvecServices = personnels.filter(p => p.typesService && p.typesService.length > 0).length;
        
        // Compter les assignations par service
        const serviceAssignments: { [key: string]: number } = {};
        personnels.forEach(personnel => {
          personnel.typesService?.forEach(serviceId => {
            serviceAssignments[serviceId] = (serviceAssignments[serviceId] || 0) + 1;
          });
        });

        const servicesLesPlusAssignes = Object.entries(serviceAssignments)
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

        // Compter les niveaux de compétences
        const niveauxCount: { [key: string]: number } = {};
        personnels.forEach(personnel => {
          personnel.competences?.forEach(competence => {
            niveauxCount[competence.niveau] = (niveauxCount[competence.niveau] || 0) + 1;
          });
        });

        const niveauxCompetences = Object.entries(niveauxCount).map(([niveau, count]) => ({
          niveau,
          count
        }));

        return {
          totalPersonnelAvecServices,
          servicesLesPlusAssignes,
          niveauxCompetences
        };
      })
    );
  }

  // Obtenir les types de service disponibles (actifs)
  getAvailableServices(): Observable<TypeService[]> {
    return this.typeServiceService.getAllTypesService().pipe(
      map(services => services.filter(service => service.actif))
    );
  }

  // Rechercher du personnel par type de service
  searchPersonnelByService(serviceId: string): Observable<PersonnelWithServices[]> {
    return this.getPersonnelWithServices().pipe(
      map(personnels => personnels.filter(personnel => 
        personnel.typesService?.includes(serviceId)
      ))
    );
  }

  // Obtenir les recommandations de personnel pour un service
  getPersonnelRecommendationsForService(serviceId: string): Observable<{
    experts: PersonnelWithServices[];
    intermediaires: PersonnelWithServices[];
    debutants: PersonnelWithServices[];
  }> {
    return this.getPersonnelWithServices().pipe(
      map(personnels => {
        const personnelForService = personnels.filter(personnel => 
          personnel.typesService?.includes(serviceId)
        );

        const experts = personnelForService.filter(personnel => {
          const competence = personnel.competences?.find(c => c.typeServiceId === serviceId);
          return competence?.niveau === 'expert';
        });

        const intermediaires = personnelForService.filter(personnel => {
          const competence = personnel.competences?.find(c => c.typeServiceId === serviceId);
          return competence?.niveau === 'intermediaire';
        });

        const debutants = personnelForService.filter(personnel => {
          const competence = personnel.competences?.find(c => c.typeServiceId === serviceId);
          return competence?.niveau === 'debutant';
        });

        return { experts, intermediaires, debutants };
      })
    );
  }
}
