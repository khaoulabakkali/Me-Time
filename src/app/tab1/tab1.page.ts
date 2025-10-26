import { Component, OnInit, ElementRef, Renderer2 } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { MenuService } from '../services/menu.service';

@Component({
  selector: 'app-home',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [IonicModule, RouterLink],
})
export class HomePage implements OnInit {
  constructor(
    private menuService: MenuService,
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    // Réinitialiser le menu au cas où il y aurait eu un refresh
    this.menuService.reinitializeMenu();
    
    // Vérifier si le menu fonctionne correctement après un délai
    setTimeout(() => {
      this.checkMenuFunctionality();
    }, 500);
  }

  private checkMenuFunctionality() {
    // Tester si le menu peut être ouvert
    this.menuService.isMenuOpen().then(isOpen => {
      // Si le menu ne répond pas correctement, activer le fallback
      if (isOpen === undefined || isOpen === null) {
        this.enableMenuFallback();
      }
    }).catch(() => {
      this.enableMenuFallback();
    });
  }

  private enableMenuFallback() {
    // Ajouter la classe menu-fallback au header pour activer le bouton personnalisé
    const header = this.elementRef.nativeElement.querySelector('.zen-header');
    if (header) {
      this.renderer.addClass(header, 'menu-fallback');
    }
  }

  openMenu() {
    this.menuService.openMenu();
  }
}
