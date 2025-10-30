import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule, MenuController } from '@ionic/angular';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MenuService } from './services/menu.service';
import { SocieteService } from './services/societe.service';
import { Societe } from './models/societe.model';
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
  private destroy$ = new Subject<void>();
  
  constructor(
    private menuService: MenuService,
    private router: Router,
    private societeService: SocieteService,
    private menuController: MenuController
  ) {}

  ngOnInit() {
    // Le menu est automatiquement initialisé par le service
    this.checkCurrentRoute();
    
    // Écouter les changements de route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(async (event: NavigationEnd) => {
      this.checkCurrentRoute();
      // Fermer le menu automatiquement lors des changements de route
      if (await this.menuService.isMenuOpen()) {
        await this.menuService.closeMenu();
      }
    });

    // Écouter les changements de la société pour mettre à jour le logo
    this.societeService.societe$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(societe => {
      this.societe = societe;
    });

    // Charger les données initiales de la société
    this.societe = this.societeService.getSociete();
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

  // Méthode unifiée pour forcer la fermeture du menu et naviguer
  async forceCloseAndNavigate(route: string) {
    try {
      // Navigation immédiate pour éviter l'affichage du dashboard
      this.router.navigate([route]);
      
      // Fermeture du menu après navigation
      setTimeout(async () => {
        // Méthode 1: Fermeture via MenuController
        await this.menuController.close('main-menu');
        
        // Méthode 2: Fermeture via le service
        await this.menuService.closeMenu();
        
        // Méthode 3: Fermeture forcée avec DOM
        const menuElement = document.querySelector('ion-menu[menuId="main-menu"]') as any;
        if (menuElement && menuElement.close) {
          await menuElement.close();
        }
      }, 50);
      
    } catch (error) {
      console.error('Erreur lors de la fermeture du menu:', error);
      // Navigation de secours
      this.router.navigate([route]);
    }
  }

  // Méthodes de navigation du menu (conservées pour compatibilité)
  navigateToDashboard() {
    this.forceCloseAndNavigate('/dashboard');
  }

  navigateToServices() {
    this.forceCloseAndNavigate('/settings/types-service');
  }

  navigateToPersonnel() {
    this.forceCloseAndNavigate('/personnel');
  }

  navigateToClients() {
    this.forceCloseAndNavigate('/clients');
  }

  navigateToContact() {
    this.forceCloseAndNavigate('/contact');
  }

  navigateToSettings() {
    this.forceCloseAndNavigate('/settings');
  }

  async logout() {
    // Logique de déconnexion
    console.log('Déconnexion...');
    await this.menuService.closeMenu();
    this.router.navigate(['/login']);
  }
}
