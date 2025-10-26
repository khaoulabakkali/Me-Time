import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { TypeService, TypeServiceStats } from '../../models/type-service.model';
import { TypeServiceService } from '../../services/type-service.service';

@Component({
  selector: 'app-types-service-list',
  templateUrl: './types-service-list.page.html',
  styleUrls: ['./types-service-list.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TypesServiceListPage implements OnInit, OnDestroy {
  typesService: TypeService[] = [];
  filteredTypesService: TypeService[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;
  stats: TypeServiceStats = { total: 0, actifs: 0, inactifs: 0, prixMoyen: 0 };
  
  private subscription: Subscription = new Subscription();

  constructor(
    private typeServiceService: TypeServiceService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadTypesService();
    this.loadStats();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  loadTypesService() {
    this.isLoading = true;
    const sub = this.typeServiceService.getAllTypesService().subscribe({
      next: (typesService) => {
        this.typesService = typesService;
        this.filteredTypesService = [...typesService];
        this.isLoading = false;
        this.loadStats();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des types de service:', error);
        this.isLoading = false;
        this.showToast('Erreur lors du chargement des données', 'danger');
      }
    });
    this.subscription.add(sub);
  }

  loadStats() {
    this.stats = this.typeServiceService.getStats();
  }

  onSearchChange() {
    if (this.searchTerm.trim() === '') {
      this.filteredTypesService = [...this.typesService];
    } else {
      this.filteredTypesService = this.typeServiceService.searchTypesService(this.searchTerm);
    }
  }

  addTypeService() {
    this.router.navigate(['/settings/types-service/add']);
  }

  editTypeService(typeService: TypeService) {
    this.router.navigate(['/settings/types-service/edit', typeService.id]);
  }

  async deleteTypeService(typeService: TypeService) {
    const alert = await this.alertController.create({
      header: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer le type de service "${typeService.nom}" ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.confirmDelete(typeService.id!);
          }
        }
      ]
    });

    await alert.present();
  }

  async toggleStatus(typeService: TypeService) {
    const action = typeService.actif ? 'désactiver' : 'activer';
    const alert = await this.alertController.create({
      header: 'Changer le statut',
      message: `Voulez-vous ${action} le type de service "${typeService.nom}" ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          handler: () => {
            this.confirmToggleStatus(typeService.id!);
          }
        }
      ]
    });

    await alert.present();
  }

  private confirmDelete(id: string) {
    this.isLoading = true;
    const sub = this.typeServiceService.deleteTypeService(id).subscribe({
      next: () => {
        this.isLoading = false;
        this.showToast('Type de service supprimé avec succès', 'success');
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        this.isLoading = false;
        this.showToast('Erreur lors de la suppression', 'danger');
      }
    });
    this.subscription.add(sub);
  }

  private confirmToggleStatus(id: string) {
    const sub = this.typeServiceService.toggleTypeServiceStatus(id).subscribe({
      next: (updatedTypeService) => {
        const status = updatedTypeService.actif ? 'activé' : 'désactivé';
        this.showToast(`Type de service ${status} avec succès`, 'success');
      },
      error: (error) => {
        console.error('Erreur lors du changement de statut:', error);
        this.showToast('Erreur lors du changement de statut', 'danger');
      }
    });
    this.subscription.add(sub);
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(price);
  }

  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours}h`;
    }
    return `${hours}h${remainingMinutes}`;
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'top'
    });
    await toast.present();
  }

  doRefresh(event: any) {
    this.loadTypesService();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }
}
