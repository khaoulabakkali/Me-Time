import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController, ActionSheetController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { RendezVous, RendezVousFormData, RendezVousService as RendezVousServiceModel } from '../models/rendez-vous.model';
import { RendezVousService } from '../services/rendez-vous.service';
import { PersonnelService } from '../services/personnel.service';
import { TypeServiceService } from '../services/type-service.service';
import { Personnel } from '../models/personnel.model';
import { TypeService } from '../models/type-service.model';

@Component({
  selector: 'app-rendez-vous-form',
  templateUrl: './rendez-vous-form.page.html',
  styleUrls: ['./rendez-vous-form.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class RendezVousFormPage implements OnInit {
  @ViewChild('datePickerInput') datePickerInput!: ElementRef<HTMLInputElement>;
  
  rendezVousForm: FormGroup;
  isEditMode: boolean = false;
  rendezVousId: string | null = null;
  isSubmitting: boolean = false;
  
  availableServices: TypeService[] = [];
  availablePersonnel: Personnel[] = [];
  selectedServices: RendezVousServiceModel[] = [];
  
  minDate: string = '';
  maxDate: string = '';
  selectedDate: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private rendezVousService: RendezVousService,
    private personnelService: PersonnelService,
    private typeServiceService: TypeServiceService,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private actionSheetController: ActionSheetController
  ) {
    this.rendezVousForm = this.createForm();
    this.initializeDates();
  }

  ngOnInit() {
    this.rendezVousId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.rendezVousId;

    this.loadAvailableData();

    if (this.isEditMode && this.rendezVousId) {
      this.loadRendezVous(this.rendezVousId);
    }
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      numeroTelephone: ['', [Validators.required, Validators.pattern(/^0[1-9]\d{8}$/)]],
      nomClient: ['', [Validators.required, Validators.minLength(2)]],
      dateRendezVous: ['', [Validators.required]],
      heureDebut: ['', [Validators.required]],
      heureFin: ['', [Validators.required]],
      notes: ['']
    });
  }

  private initializeDates() {
    const today = new Date();
    const maxDateObj = new Date();
    maxDateObj.setMonth(maxDateObj.getMonth() + 6);
    
    this.minDate = today.toISOString().split('T')[0];
    this.maxDate = maxDateObj.toISOString().split('T')[0];
    
    // Définir aujourd'hui comme date par défaut
    this.selectedDate = this.minDate;
    this.rendezVousForm.patchValue({
      dateRendezVous: this.selectedDate
    });
  }

  private loadAvailableData() {
    // Charger les services disponibles
    this.typeServiceService.getAllTypesService().subscribe({
      next: (services) => {
        this.availableServices = services.filter(service => service.actif);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des services:', error);
      }
    });

    // Charger le personnel disponible
    this.personnelService.getAllPersonnels().subscribe({
      next: (personnel) => {
        this.availablePersonnel = personnel;
      },
      error: (error) => {
        console.error('Erreur lors du chargement du personnel:', error);
      }
    });
  }

  private loadRendezVous(id: string) {
    const rendezVous = this.rendezVousService.getRendezVousById(id);
    if (rendezVous) {
      this.rendezVousForm.patchValue({
        numeroTelephone: rendezVous.numeroTelephone,
        nomClient: rendezVous.nomClient,
        dateRendezVous: rendezVous.dateRendezVous.toISOString().split('T')[0],
        heureDebut: rendezVous.heureDebut,
        heureFin: rendezVous.heureFin,
        notes: rendezVous.notes || ''
      });
      this.selectedServices = [...rendezVous.services];
    } else {
      this.showToast('Rendez-vous non trouvé', 'danger');
      this.router.navigate(['/rendez-vous']);
    }
  }

  async addService() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Ajouter un service',
      buttons: [
        ...this.availableServices.map(service => ({
          text: `${service.nom} - ${service.prix} MAD (${service.duree}min)`,
          handler: () => {
            this.selectServiceAndPersonnel(service);
          }
        })),
        {
          text: 'Annuler',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async selectServiceAndPersonnel(service: TypeService) {
    // Filtrer le personnel qui peut faire ce service
    const availablePersonnelForService = this.availablePersonnel.filter(personnel => 
      personnel.typesService?.includes(service.id!)
    );

    if (availablePersonnelForService.length === 0) {
      this.showToast('Aucun personnel disponible pour ce service', 'warning');
      return;
    }

    const actionSheet = await this.actionSheetController.create({
      header: `Choisir le personnel pour ${service.nom}`,
      buttons: [
        ...availablePersonnelForService.map(personnel => ({
          text: `${personnel.prenom} ${personnel.nom}`,
          handler: () => {
            this.addServiceToList(service, personnel);
          }
        })),
        {
          text: 'Annuler',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  addServiceToList(service: TypeService, personnel: Personnel) {
    const newService: RendezVousServiceModel = {
      typeServiceId: service.id!,
      personnelId: personnel.id!,
      prix: service.prix,
      duree: service.duree,
      notes: ''
    };

    this.selectedServices.push(newService);
    this.updateTimeEstimate();
    this.showToast(`${service.nom} ajouté avec ${personnel.prenom} ${personnel.nom}`, 'success');
  }

  removeService(index: number) {
    this.selectedServices.splice(index, 1);
    this.updateTimeEstimate();
  }

  updateTimeEstimate() {
    if (this.selectedServices.length > 0) {
      const totalDuration = this.selectedServices.reduce((total, service) => total + service.duree, 0);
      
      if (this.rendezVousForm.get('heureDebut')?.value) {
        const startTime = this.rendezVousForm.get('heureDebut')?.value;
        const endTime = this.calculateEndTime(startTime, totalDuration);
        this.rendezVousForm.patchValue({ heureFin: endTime });
      }
    }
  }

  private calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
    
    return `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
  }

  onStartTimeChange(event?: any) {
    this.updateTimeEstimate();
  }

  openDatePicker() {
    if (this.datePickerInput) {
      this.datePickerInput.nativeElement.click();
    }
  }

  onDateChange(event: any) {
    const selectedDate = event.target.value;
    if (selectedDate) {
      this.selectedDate = selectedDate;
      this.rendezVousForm.patchValue({
        dateRendezVous: selectedDate
      });
    }
  }

  getFormattedDate(): string {
    if (!this.selectedDate) {
      return '';
    }
    
    const date = new Date(this.selectedDate + 'T00:00:00');
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  getServiceById(serviceId: string): TypeService | undefined {
    return this.availableServices.find(service => service.id === serviceId);
  }

  getPersonnelById(personnelId: string): Personnel | undefined {
    return this.availablePersonnel.find(personnel => personnel.id === personnelId);
  }

  getTotalPrice(): number {
    return this.selectedServices.reduce((total, service) => total + service.prix, 0);
  }

  getTotalDuration(): number {
    return this.selectedServices.reduce((total, service) => total + service.duree, 0);
  }

  async onSubmit() {
    if (this.rendezVousForm.valid && this.selectedServices.length > 0 && !this.isSubmitting) {
      this.isSubmitting = true;
      
      const loading = await this.loadingController.create({
        message: this.isEditMode ? 'Modification en cours...' : 'Ajout en cours...',
        spinner: 'crescent'
      });
      await loading.present();

      const formData: RendezVousFormData = {
        ...this.rendezVousForm.value,
        services: this.selectedServices
      };

      // Validation côté client
      const errors = this.rendezVousService.validateRendezVousData(formData);
      if (errors.length > 0) {
        await loading.dismiss();
        this.isSubmitting = false;
        this.showToast(errors.join(', '), 'danger');
        return;
      }

      try {
        if (this.isEditMode && this.rendezVousId) {
          await this.rendezVousService.updateRendezVous(this.rendezVousId, formData).toPromise();
          this.showToast('Rendez-vous modifié avec succès', 'success');
        } else {
          await this.rendezVousService.addRendezVous(formData).toPromise();
          this.showToast('Rendez-vous ajouté avec succès', 'success');
        }
        
        await loading.dismiss();
        this.router.navigate(['/rendez-vous']);
      } catch (error) {
        await loading.dismiss();
        console.error('Erreur lors de la sauvegarde:', error);
        this.showToast('Erreur lors de la sauvegarde', 'danger');
      } finally {
        this.isSubmitting = false;
      }
    } else {
      this.markFormGroupTouched();
      if (this.selectedServices.length === 0) {
        this.showToast('Veuillez ajouter au moins un service', 'warning');
      }
    }
  }

  cancel() {
    this.router.navigate(['/rendez-vous']);
  }

  private markFormGroupTouched() {
    Object.keys(this.rendezVousForm.controls).forEach(key => {
      const control = this.rendezVousForm.get(key);
      control?.markAsTouched();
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
  get numeroTelephoneError(): string | null {
    const control = this.rendezVousForm.get('numeroTelephone');
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'Le numéro de téléphone est requis';
      if (control.errors['pattern']) return 'Format invalide (ex: 0612345678)';
    }
    return null;
  }

  get nomClientError(): string | null {
    const control = this.rendezVousForm.get('nomClient');
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'Le nom du client est requis';
      if (control.errors['minlength']) return 'Le nom doit contenir au moins 2 caractères';
    }
    return null;
  }

  get dateRendezVousError(): string | null {
    const control = this.rendezVousForm.get('dateRendezVous');
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'La date est requise';
    }
    return null;
  }

  get heureDebutError(): string | null {
    const control = this.rendezVousForm.get('heureDebut');
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'L\'heure de début est requise';
    }
    return null;
  }

  get heureFinError(): string | null {
    const control = this.rendezVousForm.get('heureFin');
    if (control?.errors && control?.touched) {
      if (control.errors['required']) return 'L\'heure de fin est requise';
    }
    return null;
  }
}
