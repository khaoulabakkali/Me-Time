import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController, ActionSheetController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Client } from '../models/client.model';
import { ClientService } from '../services/client.service';

@Component({
  selector: 'app-client-detail',
  templateUrl: './client-detail.page.html',
  styleUrls: ['./client-detail.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ClientDetailPage implements OnInit {
  client?: Client;
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clientService: ClientService,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.loadClient(params['id']);
      }
    });
  }

  loadClient(id: string) {
    this.isLoading = true;
    this.client = this.clientService.getClientById(id);
    
    if (!this.client) {
      this.showToast('Client non trouvé', 'danger');
      this.router.navigate(['/clients']);
    }
    
    this.isLoading = false;
  }

  getClientInitials(): string {
    if (!this.client) return '';
    return `${this.client.prenom.charAt(0)}${this.client.nom.charAt(0)}`.toUpperCase();
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'Non renseigné';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  calculateAge(dateNaissance: Date | undefined): string {
    if (!dateNaissance) return 'Non renseigné';
    
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return `${age} ans`;
  }

  async showActions() {
    if (!this.client) return;

    const actionSheet = await this.actionSheetController.create({
      header: 'Actions',
      buttons: [
        {
          text: 'Modifier',
          icon: 'create-outline',
          handler: () => {
            this.editClient();
          }
        },
        {
          text: 'Appeler',
          icon: 'call-outline',
          handler: () => {
            this.callClient();
          }
        },
        {
          text: 'Envoyer un SMS',
          icon: 'chatbubble-outline',
          handler: () => {
            this.sendSMS();
          }
        },
        {
          text: 'Envoyer un email',
          icon: 'mail-outline',
          handler: () => {
            this.sendEmail();
          }
        },
        {
          text: 'Supprimer',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.confirmDelete();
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

  editClient() {
    if (this.client?.id) {
      this.router.navigate(['/clients/edit', this.client.id]);
    }
  }

  callClient() {
    if (this.client?.telephone) {
      window.open(`tel:${this.client.telephone}`, '_system');
    }
  }

  sendSMS() {
    if (this.client?.telephone) {
      window.open(`sms:${this.client.telephone}`, '_system');
    }
  }

  sendEmail() {
    if (this.client?.email) {
      window.open(`mailto:${this.client.email}`, '_system');
    } else {
      this.showToast('Aucun email renseigné pour ce client', 'warning');
    }
  }

  async confirmDelete() {
    if (!this.client) return;

    const alert = await this.alertController.create({
      header: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer le client ${this.client.prenom} ${this.client.nom} ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.deleteClient();
          }
        }
      ]
    });

    await alert.present();
  }

  deleteClient() {
    if (!this.client?.id) return;

    this.clientService.deleteClient(this.client.id).subscribe({
      next: () => {
        this.showToast('Client supprimé avec succès', 'success');
        this.router.navigate(['/clients']);
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        this.showToast('Erreur lors de la suppression du client', 'danger');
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

  goBack() {
    this.router.navigate(['/clients']);
  }
}
