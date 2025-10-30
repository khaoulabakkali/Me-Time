import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Personnel, PersonnelFormData, PieceJointe } from '../models/personnel.model';
import { PersonnelService } from '../services/personnel.service';
import { TypeService } from '../models/type-service.model';
import { TypeServiceService } from '../services/type-service.service';

@Component({
  selector: 'app-personnel-form',
  templateUrl: './personnel-form-simple.page.html',
  styleUrls: ['./personnel-form.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class PersonnelFormPage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  personnelForm: FormGroup;
  isEditMode: boolean = false;
  isViewMode: boolean = false;
  personnelId: string | null = null;
  selectedImage: string | null = null;
  isSubmitting: boolean = false;
  availableServices: TypeService[] = [];
  selectedServices: string[] = [];
  
  // Gestion des pièces jointes
  piecesJointes: PieceJointe[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private personnelService: PersonnelService,
    private typeServiceService: TypeServiceService,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private modalController: ModalController
  ) {
    this.personnelForm = this.createForm();
  }

  ngOnInit() {
    this.personnelId = this.route.snapshot.paramMap.get('id');
    const currentUrl = this.router.url;
    
    this.isViewMode = currentUrl.includes('/view/');
    this.isEditMode = currentUrl.includes('/edit/') || (!!this.personnelId && !this.isViewMode);

    this.loadAvailableServices();

    if ((this.isEditMode || this.isViewMode) && this.personnelId) {
      this.loadPersonnel(this.personnelId);
    }

    // Désactiver le formulaire en mode visualisation
    if (this.isViewMode) {
      this.personnelForm.disable();
    }
  }

  private loadAvailableServices() {
    this.typeServiceService.getAllTypesService().subscribe({
      next: (services) => {
        this.availableServices = services.filter(service => service.actif);
        console.log('Services disponibles chargés:', this.availableServices);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des services:', error);
      }
    });
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      telephone: ['', [Validators.required, Validators.pattern(/^0[1-9]\d{8}$/)]],
      cne: ['', [Validators.required, Validators.pattern(/^[A-Z]{2}\d{6}$/)]],
      salaire: ['', [Validators.required, Validators.min(1)]]
    });
  }

  private loadPersonnel(id: string) {
    const personnel = this.personnelService.getPersonnelById(id);
    if (personnel) {
      this.personnelForm.patchValue({
        nom: personnel.nom,
        prenom: personnel.prenom,
        telephone: personnel.telephone,
        cne: personnel.cne,
        salaire: personnel.salaire
      });
      this.selectedImage = personnel.image || null;
      this.selectedServices = personnel.typesService ? [...personnel.typesService] : [];
      this.piecesJointes = personnel.piecesJointes ? [...personnel.piecesJointes] : [];
      console.log('Personnel chargé, services sélectionnés:', this.selectedServices);
      console.log('Pièces jointes chargées:', this.piecesJointes);
    } else {
      this.showToast('Personnel non trouvé', 'danger');
      this.router.navigate(['/personnel']);
    }
  }

  async onSubmit() {
    if (this.personnelForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const loading = await this.loadingController.create({
        message: this.isEditMode ? 'Modification en cours...' : 'Ajout en cours...',
        spinner: 'crescent'
      });
      await loading.present();

      const formData: PersonnelFormData = {
        ...this.personnelForm.value,
        image: this.selectedImage,
        typesService: this.selectedServices,
        piecesJointes: this.piecesJointes
      };

      console.log('Données du formulaire à soumettre:', formData);
      console.log('Services sélectionnés:', this.selectedServices);

      // Validation côté client
      const errors = this.personnelService.validatePersonnelData(formData);
      if (errors.length > 0) {
        await loading.dismiss();
        this.isSubmitting = false;
        this.showToast(errors.join(', '), 'danger');
        return;
      }

      try {
        if (this.isEditMode && this.personnelId) {
          await this.updatePersonnel(formData);
        } else {
          await this.addPersonnel(formData);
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

  private async addPersonnel(formData: PersonnelFormData) {
    return new Promise((resolve, reject) => {
      this.personnelService.addPersonnel(formData).subscribe({
        next: (personnel) => {
          this.showToast('Personnel ajouté avec succès', 'success');
          this.router.navigate(['/personnel']);
          resolve(personnel);
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  private async updatePersonnel(formData: PersonnelFormData) {
    return new Promise((resolve, reject) => {
      this.personnelService.updatePersonnel(this.personnelId!, formData).subscribe({
        next: (personnel) => {
          this.showToast('Personnel modifié avec succès', 'success');
          this.router.navigate(['/personnel']);
          resolve(personnel);
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validation du fichier
      if (!file.type.startsWith('image/')) {
        this.showToast('Veuillez sélectionner une image valide', 'warning');
        return;
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB max
        this.showToast('L\'image ne doit pas dépasser 5MB', 'warning');
        return;
      }

      // Créer une URL temporaire pour l'aperçu
      const reader = new FileReader();
      reader.onload = (e) => {
        this.selectedImage = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  triggerFileInput() {
    const fileInput = document.getElementById('imageInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  removeImage() {
    this.selectedImage = null;
    // Reset du input file
    const fileInput = document.getElementById('imageInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  // Méthodes pour gérer les types de service
  toggleService(serviceId: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    
    const index = this.selectedServices.indexOf(serviceId);
    if (index > -1) {
      this.selectedServices.splice(index, 1);
    } else {
      this.selectedServices.push(serviceId);
    }
    
    // Forcer la détection des changements
    this.selectedServices = [...this.selectedServices];
  }

  // Méthode spécifique pour les événements de checkbox
  onCheckboxChange(serviceId: string, event: Event) {
    event.stopPropagation();
    const checkbox = event.target as HTMLInputElement;
    
    console.log('Checkbox change:', serviceId, 'checked:', checkbox.checked, 'currently selected:', this.isServiceSelected(serviceId));
    
    if (checkbox.checked && !this.isServiceSelected(serviceId)) {
      this.selectedServices.push(serviceId);
      console.log('Service ajouté:', serviceId);
    } else if (!checkbox.checked && this.isServiceSelected(serviceId)) {
      const index = this.selectedServices.indexOf(serviceId);
      this.selectedServices.splice(index, 1);
      console.log('Service retiré:', serviceId);
    }
    
    // Forcer la détection des changements
    this.selectedServices = [...this.selectedServices];
    console.log('Services sélectionnés après changement:', this.selectedServices);
  }

  isServiceSelected(serviceId: string): boolean {
    if (!serviceId || !this.selectedServices) {
      return false;
    }
    return this.selectedServices.includes(serviceId);
  }

  getSelectedServicesCount(): number {
    return this.selectedServices.length;
  }

  getServiceById(serviceId: string): TypeService | undefined {
    return this.availableServices.find(service => service.id === serviceId);
  }

  // Méthodes pour les actions rapides
  selectAllServices() {
    this.selectedServices = this.availableServices.map(service => service.id!);
  }

  clearAllServices() {
    this.selectedServices = [];
  }

  // TrackBy pour optimiser les performances
  trackByServiceId(index: number, service: TypeService): string {
    return service.id || index.toString();
  }

  // Méthodes pour gérer les pièces jointes
  onPieceJointeSelected(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        this.addPieceJointe(file);
      }
      // Reset du input file
      event.target.value = '';
    }
  }

  private addPieceJointe(file: File) {
    // Validation du fichier
    if (file.size > 10 * 1024 * 1024) { // 10MB max
      this.showToast('Le fichier ne doit pas dépasser 10MB', 'warning');
      return;
    }

    // Types de fichiers autorisés
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.showToast('Type de fichier non autorisé. Utilisez PDF, Word ou images.', 'warning');
      return;
    }

    // Créer une URL temporaire pour le fichier
    const reader = new FileReader();
    reader.onload = (e) => {
      const pieceJointe: PieceJointe = {
        id: this.generateId(),
        nom: file.name,
        type: file.type,
        taille: file.size,
        url: e.target?.result as string,
        dateAjout: new Date()
      };
      
      this.piecesJointes.push(pieceJointe);
      this.showToast(`Fichier "${file.name}" ajouté avec succès`, 'success');
    };
    reader.readAsDataURL(file);
  }

  removePieceJointe(index: number) {
    if (index >= 0 && index < this.piecesJointes.length) {
      const pieceJointe = this.piecesJointes[index];
      this.piecesJointes.splice(index, 1);
      this.showToast(`Fichier "${pieceJointe.nom}" supprimé`, 'success');
    }
  }

  visualiserPieceJointe(piece: PieceJointe) {
    if (!piece.url) {
      this.showToast('Impossible de visualiser ce fichier', 'warning');
      return;
    }

    // Ouvrir le fichier dans un nouvel onglet pour visualisation
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      if (piece.type.includes('image')) {
        // Pour les images, afficher directement avec un viewer simple
        newWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${piece.nom}</title>
              <style>
                body { 
                  margin: 0; 
                  padding: 20px; 
                  display: flex; 
                  justify-content: center; 
                  align-items: center; 
                  min-height: 100vh; 
                  background: #f0f0f0; 
                  font-family: Arial, sans-serif;
                }
                .container {
                  text-align: center;
                  max-width: 90vw;
                  max-height: 90vh;
                }
                img { 
                  max-width: 100%; 
                  max-height: 80vh; 
                  object-fit: contain;
                  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                  border-radius: 8px;
                }
                .filename {
                  margin-top: 16px;
                  color: #666;
                  font-size: 14px;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <img src="${piece.url}" alt="${piece.nom}">
                <div class="filename">${piece.nom}</div>
              </div>
            </body>
          </html>
        `);
      } else if (piece.type.includes('pdf')) {
        // Pour les PDF, utiliser un viewer intégré
        newWindow.location.href = piece.url;
      } else {
        // Pour les autres types, afficher un message et proposer le téléchargement
        newWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${piece.nom}</title>
              <style>
                body { 
                  margin: 0; 
                  padding: 40px; 
                  font-family: Arial, sans-serif; 
                  text-align: center;
                  background: #f5f5f5;
                }
                .container {
                  max-width: 400px;
                  margin: 0 auto;
                  background: white;
                  padding: 40px;
                  border-radius: 12px;
                  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }
                .icon { font-size: 48px; margin-bottom: 20px; }
                .filename { font-weight: bold; margin-bottom: 10px; color: #333; }
                .message { color: #666; margin-bottom: 20px; }
                .download-btn {
                  background: #007bff;
                  color: white;
                  border: none;
                  padding: 12px 24px;
                  border-radius: 6px;
                  cursor: pointer;
                  font-size: 14px;
                }
                .download-btn:hover { background: #0056b3; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="icon">📄</div>
                <div class="filename">${piece.nom}</div>
                <div class="message">Ce fichier ne peut pas être prévisualisé dans le navigateur.</div>
                <button class="download-btn" onclick="downloadFile()">Télécharger le fichier</button>
              </div>
              <script>
                function downloadFile() {
                  const link = document.createElement('a');
                  link.href = '${piece.url}';
                  link.download = '${piece.nom}';
                  link.click();
                }
              </script>
            </body>
          </html>
        `);
      }
      newWindow.document.close();
    }
  }

  telechargerPieceJointe(piece: PieceJointe) {
    if (piece.url) {
      // Créer un lien de téléchargement temporaire
      const link = document.createElement('a');
      link.href = piece.url;
      link.download = piece.nom;
      link.style.display = 'none';
      
      // Ajouter au DOM, cliquer et supprimer
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.showToast(`Téléchargement de "${piece.nom}" démarré`, 'success');
    } else {
      this.showToast('Impossible de télécharger ce fichier', 'warning');
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getFileIcon(type: string): string {
    if (type.includes('pdf')) return 'document-text';
    if (type.includes('image')) return 'image';
    if (type.includes('word') || type.includes('document')) return 'document';
    return 'document-attach';
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  triggerAttachmentInput() {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  cancel() {
    this.router.navigate(['/personnel']);
  }

  private markFormGroupTouched() {
    Object.keys(this.personnelForm.controls).forEach(key => {
      const control = this.personnelForm.get(key);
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
    const control = this.personnelForm.get('nom');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le nom est requis';
      if (control.errors['minlength']) return 'Le nom doit contenir au moins 2 caractères';
    }
    return null;
  }

  get prenomError() {
    const control = this.personnelForm.get('prenom');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le prénom est requis';
      if (control.errors['minlength']) return 'Le prénom doit contenir au moins 2 caractères';
    }
    return null;
  }

  get telephoneError() {
    const control = this.personnelForm.get('telephone');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le téléphone est requis';
      if (control.errors['pattern']) return 'Format invalide (ex: 0612345678)';
    }
    return null;
  }

  get cneError() {
    const control = this.personnelForm.get('cne');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le CNE est requis';
      if (control.errors['pattern']) return 'Format invalide (ex: AB123456)';
    }
    return null;
  }

  get salaireError() {
    const control = this.personnelForm.get('salaire');
    if (control?.touched && control?.errors) {
      if (control.errors['required']) return 'Le salaire est requis';
      if (control.errors['min']) return 'Le salaire doit être supérieur à 0';
    }
    return null;
  }

  editPersonnel() {
    if (this.personnelId) {
      this.router.navigate(['/personnel/edit', this.personnelId]);
    }
  }
}
