import { Injectable } from '@angular/core';
import { MenuController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private menuId = 'main-menu';

  constructor(private menuController: MenuController) {
    this.initializeMenu();
  }

  private initializeMenu() {
    // Initialiser le menu avec un délai pour s'assurer que les composants sont chargés
    setTimeout(() => {
      this.menuController.enable(true, this.menuId);
    }, 200);
  }

  async openMenu(): Promise<boolean> {
    try {
      return await this.menuController.open(this.menuId);
    } catch (error) {
      console.error('Erreur lors de l\'ouverture du menu:', error);
      return false;
    }
  }

  async closeMenu(): Promise<boolean> {
    try {
      // Forcer la fermeture du menu
      const result = await this.menuController.close(this.menuId);
      
      // Double vérification - fermer tous les menus ouverts si nécessaire
      if (await this.menuController.isOpen()) {
        await this.menuController.close();
      }
      
      return result;
    } catch (error) {
      console.error('Erreur lors de la fermeture du menu:', error);
      // Tentative de fermeture forcée
      try {
        await this.menuController.close();
        return true;
      } catch (fallbackError) {
        console.error('Erreur lors de la fermeture forcée:', fallbackError);
        return false;
      }
    }
  }

  async toggleMenu(): Promise<boolean> {
    try {
      return await this.menuController.toggle(this.menuId);
    } catch (error) {
      console.error('Erreur lors du toggle du menu:', error);
      return false;
    }
  }

  async isMenuOpen(): Promise<boolean> {
    try {
      return await this.menuController.isOpen(this.menuId);
    } catch (error) {
      console.error('Erreur lors de la vérification du menu:', error);
      return false;
    }
  }

  enableMenu(enable: boolean = true) {
    this.menuController.enable(enable, this.menuId);
  }

  // Réinitialiser le menu (utile après un refresh)
  reinitializeMenu() {
    setTimeout(() => {
      this.menuController.enable(true, this.menuId);
    }, 100);
  }
}
