import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

interface SettingItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  color: string;
}

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class SettingsPage implements OnInit {
  settingItems: SettingItem[] = [
    {
      id: 'societe',
      title: 'Informations Société',
      description: 'Configurer les informations de votre entreprise',
      icon: '🏢',
      route: '/settings/societe',
      color: '#e8b4b8'
    },
    {
      id: 'types-service',
      title: 'Types de Service',
      description: 'Gérer les différents types de services proposés',
      icon: '🎯',
      route: '/settings/types-service',
      color: '#ff6b8a'
    }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    // Initialisation si nécessaire
  }

  navigateToSetting(item: SettingItem) {
    if (item.id === 'societe') {
      this.router.navigate(['/settings/societe']);
    } else if (item.id === 'types-service') {
      this.router.navigate(['/settings/types-service']);
    } else {
      // Pour les autres paramètres, afficher un message temporaire
      console.log(`Navigation vers ${item.title} - À implémenter`);
    }
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}
