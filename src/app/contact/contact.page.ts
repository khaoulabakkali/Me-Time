import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { SocieteService } from '../services/societe.service';
import { Societe } from '../models/societe.model';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ContactPage implements OnInit {
  societe: Societe | null = null;

  constructor(
    private router: Router,
    private societeService: SocieteService
  ) {}

  ngOnInit() {
    this.societe = this.societeService.getSociete();
  }

  callPhone(phone: string) {
    if (phone) {
      window.open(`tel:${phone}`, '_self');
    }
  }

  sendEmail(email: string) {
    if (email) {
      window.open(`mailto:${email}`, '_self');
    }
  }

  openLocation(adresse: string) {
    if (adresse) {
      const encodedAddress = encodeURIComponent(adresse);
      window.open(`https://maps.google.com/?q=${encodedAddress}`, '_blank');
    }
  }

  openWebsite(siteWeb: string) {
    if (siteWeb) {
      let url = siteWeb;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      window.open(url, '_blank');
    }
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}
