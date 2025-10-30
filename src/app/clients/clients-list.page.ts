import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController, ActionSheetController, IonicModule } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Client } from '../models/client.model';
import { ClientService } from '../services/client.service';

@Component({
  selector: 'app-clients-list',
  templateUrl: './clients-list.page.html',
  styleUrls: ['./clients-list.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ClientsListPage implements OnInit, OnDestroy {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;
  private subscription?: Subscription;

  constructor(
    private clientService: ClientService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.loadClients();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  loadClients() {
    this.isLoading = true;
    this.subscription = this.clientService.getAllClients().subscribe({
      next: (clients) => {
        this.clients = clients;
        this.filteredClients = clients;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des clients:', error);
        this.isLoading = false;
        this.showToast('Erreur lors du chargement des clients', 'danger');
      }
    });
  }

  onSearchChange(event: any) {
    this.searchTerm = event.detail.value;
    this.filterClients();
  }

  filterClients() {
    if (!this.searchTerm.trim()) {
      this.filteredClients = this.clients;
    } else {
      this.filteredClients = this.clientService.searchClients(this.searchTerm);
    }
  }

  addClient() {
    this.router.navigate(['/clients/add']);
  }

  editClient(client: Client) {
    this.router.navigate(['/clients/edit', client.id]);
  }

  async viewClient(client: Client) {
    this.router.navigate(['/clients/view', client.id]);
  }

  async showClientActions(client: Client) {
    const actionSheet = await this.actionSheetController.create({
      header: `${client.prenom} ${client.nom}`,
      buttons: [
        {
          text: 'Voir les détails',
          icon: 'eye-outline',
          handler: () => {
            this.viewClient(client);
          }
        },
        {
          text: 'Modifier',
          icon: 'create-outline',
          handler: () => {
            this.editClient(client);
          }
        },
        {
          text: 'Appeler',
          icon: 'call-outline',
          handler: () => {
            this.callClient(client);
          }
        },
        {
          text: 'Supprimer',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.confirmDelete(client);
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

  callClient(client: Client) {
    window.open(`tel:${client.telephone}`, '_system');
  }

  async confirmDelete(client: Client) {
    const alert = await this.alertController.create({
      header: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer le client ${client.prenom} ${client.nom} ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.deleteClient(client);
          }
        }
      ]
    });

    await alert.present();
  }

  deleteClient(client: Client) {
    if (!client.id) return;

    this.isLoading = true;
    this.clientService.deleteClient(client.id).subscribe({
      next: () => {
        this.showToast('Client supprimé avec succès', 'success');
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        this.showToast('Erreur lors de la suppression du client', 'danger');
        this.isLoading = false;
      }
    });
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    toast.present();
  }

  getClientInitials(client: Client): string {
    return `${client.prenom.charAt(0)}${client.nom.charAt(0)}`.toUpperCase();
  }

  formatDate(date: Date | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR');
  }

  doRefresh(event: any) {
    this.loadClients();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  trackByClientId(index: number, client: Client): string {
    return client.id || index.toString();
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
