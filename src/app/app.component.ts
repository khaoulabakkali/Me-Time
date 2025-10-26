import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MenuService } from './services/menu.service';
import { SocieteService } from './services/societe.service';
import { TypeServiceService } from './services/type-service.service';
import { Societe } from './models/societe.model';
import { TypeService } from './models/type-service.model';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [IonicModule, CommonModule],
})
export class AppComponent implements OnInit, OnDestroy {
  showMenu = true;
  societe: Societe | null = null;
  typesService: TypeService[] = [];
  private destroy$ = new Subject<void>();
  
  constructor(
    private menuService: MenuService,
    private router: Router,
    private societeService: SocieteService,
    private typeServiceService: TypeServiceService
  ) {}

  ngOnInit() {
    // Le menu est automatiquement initialisé par le service
    this.checkCurrentRoute();
    
    // Écouter les changements de route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      this.checkCurrentRoute();
    });

    // Écouter les changements de la société pour mettre à jour le logo
    this.societeService.societe$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(societe => {
      this.societe = societe;
    });

    // Charger les données initiales de la société
    this.societe = this.societeService.getSociete();

    // Écouter les changements des types de service
    this.typeServiceService.getAllTypesService().pipe(
      takeUntil(this.destroy$)
    ).subscribe(typesService => {
      this.typesService = typesService.filter(ts => ts.actif);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private checkCurrentRoute() {
    const currentUrl = this.router.url;
    // Masquer le menu sur la page de login
    this.showMenu = !currentUrl.includes('/login');
    
    // Désactiver le menu si on est sur la page de login
    if (!this.showMenu) {
      this.menuService.enableMenu(false);
    } else {
      this.menuService.enableMenu(true);
    }
  }

  // Méthodes de navigation du menu
  navigateToPersonnel() {
    this.router.navigate(['/personnel']);
    this.menuService.closeMenu();
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
    this.menuService.closeMenu();
  }

  navigateToTypeService(typeService: TypeService) {
    // Pour l'instant, naviguer vers la liste des rendez-vous avec un filtre par type de service
    // Dans le futur, on pourrait créer une page dédiée par type de service
    console.log(`Navigation vers le service: ${typeService.nom}`);
    this.router.navigate(['/rendez-vous'], { queryParams: { typeService: typeService.id } });
    this.menuService.closeMenu();
  }

  logout() {
    // Logique de déconnexion
    console.log('Déconnexion...');
    this.router.navigate(['/login']);
    this.menuService.closeMenu();
  }
}
