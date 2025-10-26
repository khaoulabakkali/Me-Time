import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule } from '@ionic/angular';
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
    private societeService: SocieteService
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

  // Méthodes de navigation du menu
  async navigateToDashboard() {
    await this.menuService.closeMenu();
    this.router.navigate(['/dashboard']);
  }

  async navigateToServices() {
    await this.menuService.closeMenu();
    this.router.navigate(['/settings/types-service']);
  }

  async navigateToPersonnel() {
    await this.menuService.closeMenu();
    this.router.navigate(['/personnel']);
  }

  async navigateToContact() {
    await this.menuService.closeMenu();
    this.router.navigate(['/contact']);
  }

  async navigateToSettings() {
    await this.menuService.closeMenu();
    this.router.navigate(['/settings']);
  }

  async logout() {
    // Logique de déconnexion
    console.log('Déconnexion...');
    await this.menuService.closeMenu();
    this.router.navigate(['/login']);
  }
}
