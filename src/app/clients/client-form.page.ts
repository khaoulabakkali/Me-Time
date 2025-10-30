import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController, LoadingController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Client, ClientFormData } from '../models/client.model';
import { ClientService } from '../services/client.service';

@Component({
  selector: 'app-client-form',
  templateUrl: './client-form.page.html',
  styleUrls: ['./client-form.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class ClientFormPage implements OnInit {
  clientForm!: FormGroup;
  isEditMode = false;
  clientId?: string;
  isSubmitting = false;
  pageTitle = 'Nouveau Client';

  constructor(
    private formBuilder: FormBuilder,
    private clientService: ClientService,
    private route: ActivatedRoute,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    this.initializeForm();
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.clientId = params['id'];
        this.isEditMode = true;
        this.pageTitle = 'Modifier Client';
        this.loadClient();
      } else {
        this.generateClientNumber();
      }
    });
  }

  initializeForm() {
    this.clientForm = this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      numero: ['', [Validators.required]],
      telephone: ['', [Validators.required, Validators.pattern(/^0[1-9]\d{8}$/)]],
      identite: ['', [Validators.required]],
      email: ['', [Validators.email]],
      adresse: [''],
      dateNaissance: [''],
      notes: ['']
    });
  }

  generateClientNumber() {
    const numero = this.clientService.generateClientNumber();
    this.clientForm.patchValue({ numero });
  }

  loadClient() {
    if (!this.clientId) return;

    const client = this.clientService.getClientById(this.clientId);
    if (client) {
      this.clientForm.patchValue({
        nom: client.nom,
        prenom: client.prenom,
        numero: client.numero,
        telephone: client.telephone,
        identite: client.identite,
        email: client.email || '',
        adresse: client.adresse || '',
        dateNaissance: client.dateNaissance ? client.dateNaissance.toISOString().split('T')[0] : '',
        notes: client.notes || ''
      });
    } else {
      this.showToast('Client non trouvé', 'danger');
      this.router.navigate(['/clients']);
    }
  }

  async onSubmit() {
    if (this.clientForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const loading = await this.loadingController.create({
        message: this.isEditMode ? 'Modification en cours...' : 'Ajout en cours...'
      });
      await loading.present();

      const formData: ClientFormData = {
        ...this.clientForm.value,
        dateNaissance: this.clientForm.value.dateNaissance ? 
          new Date(this.clientForm.value.dateNaissance) : undefined
      };

      // Validation côté client
      const errors = this.clientService.validateClientData(formData);
      if (errors.length > 0) {
        await loading.dismiss();
        this.isSubmitting = false;
        this.showToast(errors[0], 'danger');
        return;
      }

      const operation = this.isEditMode && this.clientId ?
        this.clientService.updateClient(this.clientId, formData) :
        this.clientService.addClient(formData);

      operation.subscribe({
        next: async (client) => {
          await loading.dismiss();
          this.isSubmitting = false;
          const message = this.isEditMode ? 
            'Client modifié avec succès' : 
            'Client ajouté avec succès';
          this.showToast(message, 'success');
          this.router.navigate(['/clients']);
        },
        error: async (error) => {
          await loading.dismiss();
          this.isSubmitting = false;
          console.error('Erreur lors de la sauvegarde:', error);
          this.showToast(error || 'Erreur lors de la sauvegarde', 'danger');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  markFormGroupTouched() {
    Object.keys(this.clientForm.controls).forEach(key => {
      const control = this.clientForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.clientForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} est requis`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      }
      if (field.errors['pattern']) {
        if (fieldName === 'telephone') {
          return 'Format de téléphone invalide (ex: 0612345678)';
        }
      }
      if (field.errors['email']) {
        return 'Format d\'email invalide';
      }
    }
    return '';
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      nom: 'Le nom',
      prenom: 'Le prénom',
      numero: 'Le numéro client',
      telephone: 'Le téléphone',
      identite: 'Le numéro d\'identité',
      email: 'L\'email',
      adresse: 'L\'adresse',
      dateNaissance: 'La date de naissance',
      notes: 'Les notes'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.clientForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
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
