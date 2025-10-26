import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Societe, SocieteFormData, Telephone, Adresse } from '../../models/societe.model';
import { SocieteService } from '../../services/societe.service';

@Component({
  selector: 'app-societe',
  templateUrl: './societe.page.html',
  styleUrls: ['./societe.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class SocietePage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  societeForm: FormGroup;
  isSubmitting: boolean = false;
  societe: Societe | null = null;
  selectedLogo: string | null = null;
  selectedLogoFile: File | null = null;

  // Options pour les sélecteurs
  typesJuridiques = [
    'SARL', 'SA', 'SAS', 'EURL', 'SNC', 'SCS', 'Auto-entrepreneur', 'Autre'
  ];

  typesTelephone = [
    { value: 'fixe', label: 'Fixe' },
    { value: 'mobile', label: 'Mobile' },
    { value: 'fax', label: 'Fax' },
    { value: 'whatsapp', label: 'WhatsApp' }
  ];

  typesAdresse = [
    { value: 'siege', label: 'Siège social' },
    { value: 'succursale', label: 'Succursale' },
    { value: 'depot', label: 'Dépôt' },
    { value: 'autre', label: 'Autre' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private societeService: SocieteService,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController
  ) {
    this.societeForm = this.createForm();
  }

  ngOnInit() {
    this.loadSociete();
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      raisonSociale: [''],
      secteurActivite: [''],
      formeJuridique: [''],
      numeroRegistreCommerce: [''],
      numeroTVA: [''],
      numeroPatente: [''],
      capital: [null, [Validators.min(0)]],
      email: ['', [Validators.email]],
      siteWeb: [''],
      description: [''],
      telephones: this.formBuilder.array([]),
      adresses: this.formBuilder.array([])
    });
  }

  private loadSociete() {
    this.societe = this.societeService.getSociete();
    if (this.societe) {
      this.societeForm.patchValue({
        nom: this.societe.nom,
        raisonSociale: this.societe.raisonSociale || '',
        secteurActivite: this.societe.secteurActivite || '',
        formeJuridique: this.societe.formeJuridique || '',
        numeroRegistreCommerce: this.societe.numeroRegistreCommerce || '',
        numeroTVA: this.societe.numeroTVA || '',
        numeroPatente: this.societe.numeroPatente || '',
        capital: this.societe.capital || null,
        email: this.societe.email || '',
        siteWeb: this.societe.siteWeb || '',
        description: this.societe.description || ''
      });

      this.selectedLogo = this.societe.logo || null;
      this.loadTelephones(this.societe.telephones);
      this.loadAdresses(this.societe.adresses);
    } else {
      this.addTelephone();
      this.addAdresse();
    }
  }

  private loadTelephones(telephones: Telephone[]) {
    const telephonesArray = this.societeForm.get('telephones') as FormArray;
    telephonesArray.clear();
    
    telephones.forEach(telephone => {
      telephonesArray.push(this.createTelephoneFormGroup(telephone));
    });
  }

  private loadAdresses(adresses: Adresse[]) {
    const adressesArray = this.societeForm.get('adresses') as FormArray;
    adressesArray.clear();
    
    adresses.forEach(adresse => {
      adressesArray.push(this.createAdresseFormGroup(adresse));
    });
  }

  private createTelephoneFormGroup(telephone?: Telephone): FormGroup {
    return this.formBuilder.group({
      id: [telephone?.id || ''],
      numero: [telephone?.numero || '', [Validators.required, Validators.minLength(8)]],
      type: [telephone?.type || 'mobile', [Validators.required]],
      principal: [telephone?.principal || false]
    });
  }

  private createAdresseFormGroup(adresse?: Adresse): FormGroup {
    return this.formBuilder.group({
      id: [adresse?.id || ''],
      type: [adresse?.type || 'siege', [Validators.required]],
      nom: [adresse?.nom || ''],
      adresse: [adresse?.adresse || '', [Validators.required, Validators.minLength(5)]],
      ville: [adresse?.ville || '', [Validators.required, Validators.minLength(2)]],
      codePostal: [adresse?.codePostal || ''],
      pays: [adresse?.pays || 'Maroc', [Validators.required]],
      principale: [adresse?.principale || false]
    });
  }

  // Getters pour les FormArrays
  get telephonesArray(): FormArray {
    return this.societeForm.get('telephones') as FormArray;
  }

  get adressesArray(): FormArray {
    return this.societeForm.get('adresses') as FormArray;
  }

  // Gestion des téléphones
  addTelephone() {
    this.telephonesArray.push(this.createTelephoneFormGroup());
  }

  removeTelephone(index: number) {
    if (this.telephonesArray.length > 1) {
      this.telephonesArray.removeAt(index);
    } else {
      this.showToast('Au moins un numéro de téléphone est requis', 'warning');
    }
  }

  onTelephonePrincipalChange(index: number) {
    this.telephonesArray.controls.forEach((control, i) => {
      if (i !== index) {
        control.get('principal')?.setValue(false);
      }
    });
  }

  // Gestion des adresses
  addAdresse() {
    this.adressesArray.push(this.createAdresseFormGroup());
  }

  removeAdresse(index: number) {
    if (this.adressesArray.length > 1) {
      this.adressesArray.removeAt(index);
    } else {
      this.showToast('Au moins une adresse est requise', 'warning');
    }
  }

  onAdressePrincipaleChange(index: number) {
    this.adressesArray.controls.forEach((control, i) => {
      if (i !== index) {
        control.get('principale')?.setValue(false);
      }
    });
  }

  // Gestion du logo
  selectLogo() {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        this.showToast('Veuillez sélectionner un fichier image', 'danger');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        this.showToast('La taille du fichier ne doit pas dépasser 5MB', 'danger');
        return;
      }

      this.selectedLogoFile = file;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedLogo = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeLogo() {
    this.selectedLogo = null;
    this.selectedLogoFile = null;
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  async onSubmit() {
    if (this.societeForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const loading = await this.loadingController.create({
        message: 'Sauvegarde en cours...',
        spinner: 'crescent'
      });
      await loading.present();

      const formData: SocieteFormData = {
        ...this.societeForm.value,
        telephones: this.telephonesArray.value,
        adresses: this.adressesArray.value,
        logo: this.selectedLogo || undefined
      };

      const errors = this.societeService.validateSocieteData(formData);
      if (errors.length > 0) {
        await loading.dismiss();
        this.isSubmitting = false;
        this.showToast(errors.join(', '), 'danger');
        return;
      }

      try {
        await this.societeService.updateSociete(formData).toPromise();
        await loading.dismiss();
        this.showToast('Informations sauvegardées avec succès', 'success');
        this.loadSociete();
      } catch (error) {
        await loading.dismiss();
        console.error('Erreur lors de la sauvegarde:', error);
        this.showToast('Erreur lors de la sauvegarde', 'danger');
      } finally {
        this.isSubmitting = false;
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  async resetForm() {
    const alert = await this.alertController.create({
      header: 'Réinitialiser',
      message: 'Êtes-vous sûr de vouloir annuler les modifications ?',
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Réinitialiser',
          handler: () => {
            this.loadSociete();
            this.showToast('Formulaire réinitialisé', 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  goBack() {
    try {
      this.router.navigate(['/settings']);
    } catch (error) {
      console.error('Erreur lors de la navigation:', error);
      // Fallback: utiliser l'historique du navigateur
      window.history.back();
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.societeForm.controls).forEach(key => {
      const control = this.societeForm.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormArray) {
        control.controls.forEach(arrayControl => {
          Object.keys(arrayControl.value).forEach(arrayKey => {
            arrayControl.get(arrayKey)?.markAsTouched();
          });
        });
      }
    });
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

  // Getters pour les erreurs de validation
  get nomError(): string | null {
    const control = this.societeForm.get('nom');
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'Le nom de la société est requis';
      if (control.errors['minlength']) return 'Le nom doit contenir au moins 2 caractères';
    }
    return null;
  }

  get emailError(): string | null {
    const control = this.societeForm.get('email');
    if (control?.errors && control?.touched) {
      if (control.errors['email']) return 'Format d\'email invalide';
    }
    return null;
  }

  get capitalError(): string | null {
    const control = this.societeForm.get('capital');
    if (control?.errors && control?.touched) {
      if (control.errors['min']) return 'Le capital doit être positif';
    }
    return null;
  }

  getTelephoneError(index: number, field: string): string | null {
    const control = this.telephonesArray.at(index)?.get(field);
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'Ce champ est requis';
      if (control.errors['minlength']) return 'Numéro trop court';
    }
    return null;
  }

  getAdresseError(index: number, field: string): string | null {
    const control = this.adressesArray.at(index)?.get(field);
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'Ce champ est requis';
      if (control.errors['minlength']) return 'Trop court';
    }
    return null;
  }
}
