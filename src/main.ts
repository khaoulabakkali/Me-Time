import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { importProvidersFrom } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, addOutline, ellipsisVertical, checkmark, people, peopleOutline, call, create, trash, close, eye, eyeOutline, createOutline, trashOutline, callOutline, closeOutline, arrowBack, arrowBackOutline, chevronBack, chevronBackOutline } from 'ionicons/icons';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// Enregistrement des icônes
addIcons({
  add,
  addOutline,
  ellipsisVertical,
  checkmark,
  people,
  peopleOutline,
  call,
  create,
  trash,
  close,
  eye,
  eyeOutline,
  createOutline,
  trashOutline,
  callOutline,
  closeOutline,
  arrowBack,
  arrowBackOutline,
  chevronBack,
  chevronBackOutline
});

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    importProvidersFrom(IonicModule.forRoot()),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
