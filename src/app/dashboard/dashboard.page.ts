import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Services
import { TypeServiceService } from '../services/type-service.service';
import { PersonnelService } from '../services/personnel.service';
import { SocieteService } from '../services/societe.service';

// Models
import { TypeService } from '../models/type-service.model';
import { Personnel } from '../models/personnel.model';
import { Societe } from '../models/societe.model';

interface DashboardStats {
  totalServices: number;
  servicesActifs: number;
  totalPersonnel: number;
  personnelActif: number;
  revenuMensuel: number;
  rendezVousAujourdhui: number;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class DashboardPage implements OnInit, OnDestroy {
  stats: DashboardStats = {
    totalServices: 0,
    servicesActifs: 0,
    totalPersonnel: 0,
    personnelActif: 0,
    revenuMensuel: 0,
    rendezVousAujourdhui: 0
  };

  quickActions: QuickAction[] = [
    {
      id: 'nouveau-rdv',
      title: 'Nouveau RDV',
      description: 'Planifier un rendez-vous',
      icon: '📅',
      route: '/rendez-vous/add',
      color: '#ff6b8a'
    },
    {
      id: 'nouveau-personnel',
      title: 'Ajouter Personnel',
      description: 'Nouveau membre d\'équipe',
      icon: '👤',
      route: '/personnel/add',
      color: '#4CAF50'
    },
    {
      id: 'nouveau-service',
      title: 'Nouveau Service',
      description: 'Créer un service',
      icon: '🎯',
      route: '/settings/types-service/add',
      color: '#2196F3'
    },
    {
      id: 'parametres',
      title: 'Paramètres',
      description: 'Configuration',
      icon: '⚙️',
      route: '/settings',
      color: '#9C27B0'
    }
  ];

  societe: Societe | null = null;
  isLoading = true;
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private typeServiceService: TypeServiceService,
    private personnelService: PersonnelService,
    private societeService: SocieteService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
    this.loadSocieteInfo();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData() {
    this.isLoading = true;

    // Charger les services
    this.typeServiceService.getAllTypesService().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (services: TypeService[]) => {
        this.stats.totalServices = services.length;
        this.stats.servicesActifs = services.filter(s => s.actif).length;
        this.checkLoadingComplete();
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des services:', error);
        this.checkLoadingComplete();
      }
    });

    // Charger le personnel
    this.personnelService.getAllPersonnels().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (personnel: Personnel[]) => {
        this.stats.totalPersonnel = personnel.length;
        this.stats.personnelActif = personnel.length; // Tous actifs par défaut
        this.checkLoadingComplete();
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement du personnel:', error);
        this.checkLoadingComplete();
      }
    });

    // Simuler d'autres données (à remplacer par de vraies données)
    this.stats.revenuMensuel = 15750; // MAD
    this.stats.rendezVousAujourdhui = 8;
  }

  private loadSocieteInfo() {
    this.societeService.societe$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(societe => {
      this.societe = societe;
    });

    // Charger les données initiales
    this.societe = this.societeService.getSociete();
  }

  private checkLoadingComplete() {
    // Simple check - dans une vraie app, vous pourriez avoir une logique plus sophistiquée
    setTimeout(() => {
      this.isLoading = false;
    }, 500);
  }

  navigateToAction(action: QuickAction) {
    this.router.navigate([action.route]);
  }

  navigateToServices() {
    this.router.navigate(['/settings/types-service']);
  }

  navigateToPersonnel() {
    this.router.navigate(['/personnel']);
  }

  navigateToRendezVous() {
    this.router.navigate(['/rendez-vous']);
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 0
    }).format(amount);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  }

  getCurrentDate(): string {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date());
  }
}
