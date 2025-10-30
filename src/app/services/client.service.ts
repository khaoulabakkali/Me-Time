import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Client, ClientFormData } from '../models/client.model';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private clients: Client[] = [];
  private clientsSubject = new BehaviorSubject<Client[]>([]);
  public clients$ = this.clientsSubject.asObservable();

  constructor() {
    // Données de démonstration
    this.initializeDemoData();
  }

  private initializeDemoData() {
    const demoData: Client[] = [
      {
        id: '1',
        nom: 'Benali',
        prenom: 'Fatima',
        numero: 'CL001',
        telephone: '0612345678',
        identite: 'BE123456',
        email: 'fatima.benali@email.com',
        adresse: '123 Rue Mohammed V, Casablanca',
        dateNaissance: new Date('1990-05-15'),
        notes: 'Cliente fidèle, préfère les soins du visage',
        dateCreation: new Date('2024-01-10'),
        dateModification: new Date('2024-01-10')
      },
      {
        id: '2',
        nom: 'Alami',
        prenom: 'Youssef',
        numero: 'CL002',
        telephone: '0687654321',
        identite: 'Y789012',
        email: 'youssef.alami@email.com',
        adresse: '456 Avenue Hassan II, Rabat',
        dateNaissance: new Date('1985-12-03'),
        notes: 'Intéressé par les massages relaxants',
        dateCreation: new Date('2024-01-15'),
        dateModification: new Date('2024-01-15')
      },
      {
        id: '3',
        nom: 'Tazi',
        prenom: 'Aicha',
        numero: 'CL003',
        telephone: '0698765432',
        identite: 'T345678',
        email: 'aicha.tazi@email.com',
        adresse: '789 Boulevard Zerktouni, Marrakech',
        dateNaissance: new Date('1992-08-20'),
        notes: 'Rendez-vous réguliers pour manucure',
        dateCreation: new Date('2024-02-01'),
        dateModification: new Date('2024-02-01')
      }
    ];
    
    this.clients = demoData;
    this.clientsSubject.next(this.clients);
  }

  // Obtenir tous les clients
  getAllClients(): Observable<Client[]> {
    return this.clients$;
  }

  // Obtenir un client par ID
  getClientById(id: string): Client | undefined {
    return this.clients.find(c => c.id === id);
  }

  // Obtenir un client par numéro
  getClientByNumero(numero: string): Client | undefined {
    return this.clients.find(c => c.numero === numero);
  }

  // Ajouter un nouveau client
  addClient(clientData: ClientFormData): Observable<Client> {
    return new Observable(observer => {
      // Vérifier si le numéro client existe déjà
      if (this.getClientByNumero(clientData.numero)) {
        observer.error('Ce numéro client existe déjà');
        return;
      }

      const newClient: Client = {
        id: this.generateId(),
        nom: clientData.nom,
        prenom: clientData.prenom,
        numero: clientData.numero,
        telephone: clientData.telephone,
        identite: clientData.identite,
        email: clientData.email,
        adresse: clientData.adresse,
        dateNaissance: clientData.dateNaissance,
        notes: clientData.notes,
        dateCreation: new Date(),
        dateModification: new Date()
      };

      // Simuler un délai d'API
      setTimeout(() => {
        this.clients.push(newClient);
        this.clientsSubject.next([...this.clients]);
        observer.next(newClient);
        observer.complete();
      }, 500);
    });
  }

  // Mettre à jour un client
  updateClient(id: string, clientData: ClientFormData): Observable<Client> {
    return new Observable(observer => {
      const index = this.clients.findIndex(c => c.id === id);
      
      if (index !== -1) {
        // Vérifier si le numéro client existe déjà pour un autre client
        const existingClient = this.getClientByNumero(clientData.numero);
        if (existingClient && existingClient.id !== id) {
          observer.error('Ce numéro client existe déjà');
          return;
        }

        const updatedClient: Client = {
          ...this.clients[index],
          nom: clientData.nom,
          prenom: clientData.prenom,
          numero: clientData.numero,
          telephone: clientData.telephone,
          identite: clientData.identite,
          email: clientData.email,
          adresse: clientData.adresse,
          dateNaissance: clientData.dateNaissance,
          notes: clientData.notes,
          dateModification: new Date()
        };

        // Simuler un délai d'API
        setTimeout(() => {
          this.clients[index] = updatedClient;
          this.clientsSubject.next([...this.clients]);
          observer.next(updatedClient);
          observer.complete();
        }, 500);
      } else {
        observer.error('Client non trouvé');
      }
    });
  }

  // Supprimer un client
  deleteClient(id: string): Observable<boolean> {
    return new Observable(observer => {
      const index = this.clients.findIndex(c => c.id === id);
      
      if (index !== -1) {
        // Simuler un délai d'API
        setTimeout(() => {
          this.clients.splice(index, 1);
          this.clientsSubject.next([...this.clients]);
          observer.next(true);
          observer.complete();
        }, 300);
      } else {
        observer.error('Client non trouvé');
      }
    });
  }

  // Rechercher des clients
  searchClients(query: string): Client[] {
    if (!query.trim()) {
      return this.clients;
    }
    
    const searchTerm = query.toLowerCase();
    return this.clients.filter(client => 
      client.nom.toLowerCase().includes(searchTerm) ||
      client.prenom.toLowerCase().includes(searchTerm) ||
      client.numero.toLowerCase().includes(searchTerm) ||
      client.telephone.includes(searchTerm) ||
      client.identite.toLowerCase().includes(searchTerm) ||
      (client.email && client.email.toLowerCase().includes(searchTerm))
    );
  }

  // Générer un ID unique
  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Générer un numéro client unique
  generateClientNumber(): string {
    const existingNumbers = this.clients.map(c => c.numero);
    let counter = 1;
    let newNumber: string;
    
    do {
      newNumber = `CL${counter.toString().padStart(3, '0')}`;
      counter++;
    } while (existingNumbers.includes(newNumber));
    
    return newNumber;
  }

  // Valider les données du client
  validateClientData(data: ClientFormData): string[] {
    const errors: string[] = [];

    if (!data.nom?.trim()) {
      errors.push('Le nom est requis');
    }

    if (!data.prenom?.trim()) {
      errors.push('Le prénom est requis');
    }

    if (!data.numero?.trim()) {
      errors.push('Le numéro client est requis');
    }

    if (!data.telephone?.trim()) {
      errors.push('Le téléphone est requis');
    } else if (!/^0[1-9]\d{8}$/.test(data.telephone)) {
      errors.push('Le format du téléphone est invalide (ex: 0612345678)');
    }

    if (!data.identite?.trim()) {
      errors.push('Le numéro d\'identité est requis');
    }

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Le format de l\'email est invalide');
    }

    return errors;
  }

  // Obtenir les statistiques des clients
  getClientStats() {
    const totalClients = this.clients.length;
    const clientsThisMonth = this.clients.filter(c => {
      const now = new Date();
      const clientDate = c.dateCreation || new Date();
      return clientDate.getMonth() === now.getMonth() && 
             clientDate.getFullYear() === now.getFullYear();
    }).length;

    return {
      total: totalClients,
      thisMonth: clientsThisMonth,
      withEmail: this.clients.filter(c => c.email).length,
      withAddress: this.clients.filter(c => c.adresse).length
    };
  }
}
