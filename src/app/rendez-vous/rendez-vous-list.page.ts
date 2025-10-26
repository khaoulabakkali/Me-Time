import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule, AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { RendezVousWithDetails } from '../models/rendez-vous.model';
import { RendezVousService } from '../services/rendez-vous.service';

@Component({
  selector: 'app-rendez-vous-list',
  templateUrl: './rendez-vous-list.page.html',
  styleUrls: ['./rendez-vous-list.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RendezVousListPage implements OnInit, OnDestroy {
  rendezVous: RendezVousWithDetails[] = [];
  filteredRendezVous: RendezVousWithDetails[] = [];
  searchTerm: string = '';
  selectedFilter: string = 'tous';
  isLoading: boolean = false;
  private subscription: Subscription = new Subscription();

  filterOptions = [
    { value: 'tous', label: 'Tous les rendez-vous' },
    { value: 'aujourdhui', label: 'Aujourd\'hui' },
    { value: 'semaine', label: 'Cette semaine' },
    { value: 'confirme', label: 'Confirmés' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'annule', label: 'Annulés' },
    { value: 'termine', label: 'Terminés' }
  ];

  constructor(
    private rendezVousService: RendezVousService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.loadRendezVous();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  loadRendezVous() {
    this.isLoading = true;
    const sub = this.rendezVousService.getRendezVousWithDetails().subscribe({
      next: (rendezVous) => {
        this.rendezVous = rendezVous.sort((a, b) => 
          new Date(b.dateRendezVous).getTime() - new Date(a.dateRendezVous).getTime()
        );
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des rendez-vous:', error);
        this.isLoading = false;
        this.showToast('Erreur lors du chargement des données', 'danger');
      }
    });
    this.subscription.add(sub);
  }

  applyFilters() {
    let filtered = [...this.rendezVous];

    // Filtre par statut ou période
    if (this.selectedFilter !== 'tous') {
      const today = new Date();
      const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
      
      switch (this.selectedFilter) {
        case 'aujourdhui':
          filtered = filtered.filter(rdv => 
            new Date(rdv.dateRendezVous).toDateString() === new Date().toDateString()
          );
          break;
        case 'semaine':
          filtered = filtered.filter(rdv => new Date(rdv.dateRendezVous) >= startOfWeek);
          break;
        case 'confirme':
        case 'en_attente':
        case 'annule':
        case 'termine':
          filtered = filtered.filter(rdv => rdv.statut === this.selectedFilter);
          break;
      }
    }

    // Filtre par recherche
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(rdv =>
        rdv.nomClient.toLowerCase().includes(term) ||
        rdv.numeroTelephone.includes(term) ||
        rdv.servicesDetails?.some(service => 
          service.typeService.nom.toLowerCase().includes(term) ||
          service.personnel.nom.toLowerCase().includes(term) ||
          service.personnel.prenom.toLowerCase().includes(term)
        )
      );
    }

    this.filteredRendezVous = filtered;
  }

  onSearchChange() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  addRendezVous() {
    this.router.navigate(['/rendez-vous/add']);
  }

  editRendezVous(rendezVous: RendezVousWithDetails) {
    this.router.navigate(['/rendez-vous/edit', rendezVous.id]);
  }

  async showRendezVousActions(rendezVous: RendezVousWithDetails) {
    const actionSheet = await this.actionSheetController.create({
      header: `${rendezVous.nomClient}`,
      buttons: [
        {
          text: 'Modifier',
          icon: 'create-outline',
          handler: () => {
            this.editRendezVous(rendezVous);
          }
        },
        {
          text: 'Changer le statut',
          icon: 'swap-horizontal-outline',
          handler: () => {
            this.showStatutOptions(rendezVous);
          }
        },
        {
          text: 'Supprimer',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.confirmDelete(rendezVous);
          }
        },
        {
          text: 'Annuler',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async showStatutOptions(rendezVous: RendezVousWithDetails) {
    const actionSheet = await this.actionSheetController.create({
      header: 'Changer le statut',
      buttons: [
        {
          text: 'Confirmé',
          icon: 'checkmark-circle-outline',
          handler: () => {
            this.updateStatut(rendezVous.id!, 'confirme');
          }
        },
        {
          text: 'En attente',
          icon: 'time-outline',
          handler: () => {
            this.updateStatut(rendezVous.id!, 'en_attente');
          }
        },
        {
          text: 'Terminé',
          icon: 'checkmark-done-outline',
          handler: () => {
            this.updateStatut(rendezVous.id!, 'termine');
          }
        },
        {
          text: 'Annulé',
          icon: 'close-circle-outline',
          handler: () => {
            this.updateStatut(rendezVous.id!, 'annule');
          }
        },
        {
          text: 'Fermer',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  updateStatut(id: string, statut: 'confirme' | 'en_attente' | 'annule' | 'termine') {
    this.rendezVousService.updateStatut(id, statut).subscribe({
      next: () => {
        this.showToast('Statut mis à jour avec succès', 'success');
        this.loadRendezVous();
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut:', error);
        this.showToast('Erreur lors de la mise à jour', 'danger');
      }
    });
  }

  async confirmDelete(rendezVous: RendezVousWithDetails) {
    const alert = await this.alertController.create({
      header: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer le rendez-vous de ${rendezVous.nomClient} ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.deleteRendezVous(rendezVous.id!);
          }
        }
      ]
    });
    await alert.present();
  }

  deleteRendezVous(id: string) {
    this.rendezVousService.deleteRendezVous(id).subscribe({
      next: () => {
        this.showToast('Rendez-vous supprimé avec succès', 'success');
        this.loadRendezVous();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        this.showToast('Erreur lors de la suppression', 'danger');
      }
    });
  }

  getStatutColor(statut: string): string {
    switch (statut) {
      case 'confirme': return 'success';
      case 'en_attente': return 'warning';
      case 'annule': return 'danger';
      case 'termine': return 'medium';
      default: return 'medium';
    }
  }

  getStatutIcon(statut: string): string {
    switch (statut) {
      case 'confirme': return 'checkmark-circle';
      case 'en_attente': return 'time';
      case 'annule': return 'close-circle';
      case 'termine': return 'checkmark-done';
      default: return 'help-circle';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'confirme': return 'Confirmé';
      case 'en_attente': return 'En attente';
      case 'annule': return 'Annulé';
      case 'termine': return 'Terminé';
      default: return statut;
    }
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(date));
  }

  formatTime(time: string): string {
    return time;
  }

  formatPrice(price: number): string {
    return `${price} MAD`;
  }

  getRendezVousAujourdhui(): number {
    const today = new Date().toDateString();
    return this.rendezVous.filter(rdv => 
      new Date(rdv.dateRendezVous).toDateString() === today
    ).length;
  }

  getRendezVousConfirmes(): number {
    return this.rendezVous.filter(rdv => rdv.statut === 'confirme').length;
  }

  trackByRendezVousId(index: number, rendezVous: RendezVousWithDetails): string {
    return rendezVous.id || index.toString();
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'top'
    });
    await toast.present();
  }
}
