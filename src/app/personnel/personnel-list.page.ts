import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule, AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Personnel, PersonnelWithServices } from '../models/personnel.model';
import { PersonnelService } from '../services/personnel.service';
import { PersonnelTypeServiceService } from '../services/personnel-type-service.service';

@Component({
  selector: 'app-personnel-list',
  templateUrl: './personnel-list.page.html',
  styleUrls: ['./personnel-list.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class PersonnelListPage implements OnInit, OnDestroy {
  personnels: PersonnelWithServices[] = [];
  filteredPersonnels: PersonnelWithServices[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;
  private subscription: Subscription = new Subscription();

  constructor(
    private personnelService: PersonnelService,
    private personnelTypeServiceService: PersonnelTypeServiceService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.loadPersonnels();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  loadPersonnels() {
    this.isLoading = true;
    const sub = this.personnelTypeServiceService.getPersonnelWithServices().subscribe({
      next: (personnels) => {
        this.personnels = personnels;
        this.filteredPersonnels = [...personnels];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des personnels:', error);
        this.isLoading = false;
        this.showToast('Erreur lors du chargement des données', 'danger');
      }
    });
    this.subscription.add(sub);
  }

  onSearchChange() {
    if (this.searchTerm.trim() === '') {
      this.filteredPersonnels = [...this.personnels];
    } else {
      this.filteredPersonnels = this.personnelService.searchPersonnels(this.searchTerm);
    }
  }

  addPersonnel() {
    this.router.navigate(['/personnel/add']);
  }

  editPersonnel(personnel: PersonnelWithServices) {
    this.router.navigate(['/personnel/edit', personnel.id]);
  }

  async viewPersonnel(personnel: PersonnelWithServices) {
    // Temporairement, affichons une alerte avec les détails
    const alert = await this.alertController.create({
      header: `${personnel.prenom} ${personnel.nom}`,
      message: `
        <strong>CNE:</strong> ${personnel.cne}<br>
        <strong>Téléphone:</strong> ${personnel.telephone}<br>
        <strong>Salaire:</strong> ${this.formatSalaire(personnel.salaire)}<br>
        <strong>Services:</strong> ${personnel.servicesDetails?.length || 0}
      `,
      buttons: [
        {
          text: 'Modifier',
          handler: () => {
            this.editPersonnel(personnel);
          }
        },
        {
          text: 'Fermer',
          role: 'cancel'
        }
      ]
    });
    await alert.present();
  }

  async deletePersonnel(personnel: Personnel) {
    const alert = await this.alertController.create({
      header: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer ${personnel.prenom} ${personnel.nom} ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.confirmDelete(personnel.id);
          }
        }
      ]
    });

    await alert.present();
  }

  confirmDelete(id: string | undefined) {
    if (!id) {
      this.showToast('Erreur: ID personnel manquant', 'danger');
      return;
    }
    this.isLoading = true;
    const sub = this.personnelService.deletePersonnel(id).subscribe({
      next: () => {
        this.isLoading = false;
        this.showToast('Personnel supprimé avec succès', 'success');
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        this.isLoading = false;
        this.showToast('Erreur lors de la suppression', 'danger');
      }
    });
    this.subscription.add(sub);
  }

  formatSalaire(salaire: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(salaire);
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
    this.loadPersonnels();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  // Méthodes pour harmoniser avec la liste des clients
  getPersonnelInitials(personnel: any): string {
    if (!personnel) return '??';
    const prenom = personnel.prenom || '';
    const nom = personnel.nom || '';
    return (prenom.charAt(0) || '?') + (nom.charAt(0) || '?');
  }

  trackByPersonnelId(index: number, personnel: any): string {
    return personnel.id || index.toString();
  }

  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR');
  }

  async showPersonnelActions(personnel: PersonnelWithServices) {
    const actionSheet = await this.actionSheetController.create({
      header: `${personnel.prenom} ${personnel.nom}`,
      buttons: [
        {
          text: 'Voir les détails',
          icon: 'eye-outline',
          handler: () => {
            this.viewPersonnel(personnel);
          }
        },
        {
          text: 'Modifier',
          icon: 'create-outline',
          handler: () => {
            this.editPersonnel(personnel);
          }
        },
        {
          text: 'Appeler',
          icon: 'call-outline',
          handler: () => {
            this.callPersonnel(personnel);
          }
        },
        {
          text: 'Supprimer',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.deletePersonnel(personnel);
          }
        },
        {
          text: 'Annuler',
          icon: 'close-outline',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async callPersonnel(personnel: any) {
    if (personnel.telephone) {
      window.open(`tel:${personnel.telephone}`, '_system');
    }
  }

}
