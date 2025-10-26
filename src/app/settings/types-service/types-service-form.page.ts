import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { TypeService, TypeServiceFormData } from '../../models/type-service.model';
import { TypeServiceService } from '../../services/type-service.service';

@Component({
  selector: 'app-types-service-form',
  templateUrl: './types-service-form.page.html',
  styleUrls: ['./types-service-form.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class TypesServiceFormPage implements OnInit {
  typeServiceForm: FormGroup;
  isEditMode: boolean = false;
  typeServiceId: string | null = null;
  isSubmitting: boolean = false;
  predefinedColors: string[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private typeServiceService: TypeServiceService,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    this.typeServiceForm = this.createForm();
    this.predefinedColors = this.typeServiceService.getPredefinedColors();
  }

  ngOnInit() {
    this.typeServiceId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.typeServiceId;

    if (this.isEditMode && this.typeServiceId) {
      this.loadTypeService(this.typeServiceId);
    }
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      prix: ['', [Validators.required, Validators.min(1)]],
      duree: ['', [Validators.required, Validators.min(5)]],
      couleur: ['#e8b4b8'],
      actif: [true]
    });
  }

  private loadTypeService(id: string) {
    const typeService = this.typeServiceService.getTypeServiceById(id);
    if (typeService) {
      this.typeServiceForm.patchValue({
        nom: typeService.nom,
        description: typeService.description,
        prix: typeService.prix,
        duree: typeService.duree,
        couleur: typeService.couleur || '#e8b4b8',
        actif: typeService.actif
      });
    } else {
      this.showToast('Type de service non trouvé', 'danger');
      this.router.navigate(['/settings/types-service']);
    }
  }

  async onSubmit() {
    if (this.typeServiceForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const loading = await this.loadingController.create({
        message: this.isEditMode ? 'Modification en cours...' : 'Ajout en cours...',
        spinner: 'crescent'
      });
      await loading.present();

      const formData: TypeServiceFormData = {
        ...this.typeServiceForm.value
      };

      // Validation côté client
      const errors = this.typeServiceService.validateTypeServiceData(formData);
      if (errors.length > 0) {
        await loading.dismiss();
        this.isSubmitting = false;
        this.showToast(errors.join(', '), 'danger');
        return;
      }

      try {
        if (this.isEditMode && this.typeServiceId) {
          await this.updateTypeService(formData);
        } else {
          await this.addTypeService(formData);
        }
      } catch (error) {
        console.error('Erreur lors de la soumission:', error);
        this.showToast('Une erreur est survenue', 'danger');
      } finally {
        await loading.dismiss();
        this.isSubmitting = false;
      }
    } else {
      this.markFormGroupTouched();
      this.showToast('Veuillez corriger les erreurs dans le formulaire', 'warning');
    }
  }

  private async addTypeService(formData: TypeServiceFormData) {
    return new Promise((resolve, reject) => {
      this.typeServiceService.addTypeService(formData).subscribe({
        next: (typeService) => {
          this.showToast('Type de service ajouté avec succès', 'success');
          this.router.navigate(['/settings/types-service']);
          resolve(typeService);
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  private async updateTypeService(formData: TypeServiceFormData) {
    return new Promise((resolve, reject) => {
      this.typeServiceService.updateTypeService(this.typeServiceId!, formData).subscribe({
        next: (typeService) => {
          this.showToast('Type de service modifié avec succès', 'success');
          this.router.navigate(['/settings/types-service']);
          resolve(typeService);
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  selectColor(color: string) {
    this.typeServiceForm.patchValue({ couleur: color });
  }

  cancel() {
    this.router.navigate(['/settings/types-service']);
  }

  private markFormGroupTouched() {
    Object.keys(this.typeServiceForm.controls).forEach(key => {
      const control = this.typeServiceForm.get(key);
      control?.markAsTouched();
    });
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

  // Getters pour les erreurs de validation
  get nomError() {
    const control = this.typeServiceForm.get('nom');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le nom est requis';
      if (control.errors['minlength']) return 'Le nom doit contenir au moins 2 caractères';
    }
    return null;
  }

  get prixError() {
    const control = this.typeServiceForm.get('prix');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le prix est requis';
      if (control.errors['min']) return 'Le prix doit être supérieur à 0';
    }
    return null;
  }

  get dureeError() {
    const control = this.typeServiceForm.get('duree');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'La durée est requise';
      if (control.errors['min']) return 'La durée doit être d\'au moins 5 minutes';
    }
    return null;
  }

  formatDuration(minutes: number): string {
    if (!minutes) return '';
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} heure${hours > 1 ? 's' : ''}`;
    }
    return `${hours}h${remainingMinutes}`;
  }

  formatPrice(price: number): string {
    if (!price) return '';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(price);
  }
}
