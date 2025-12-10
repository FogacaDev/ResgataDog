import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { HomeComponent } from './pages/home/home';
import { PetListComponent } from './pages/pet-list/pet-list';
import { PetDetailsComponent } from './pages/pet-details/pet-details';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { 
    path: '', 
    redirectTo: 'login', 
    pathMatch: 'full' 
  },
  { 
    path: 'login', 
    component: LoginComponent 
  },
  { 
    path: 'register', 
    component: RegisterComponent 
  },
  { 
    path: 'home', 
    component: HomeComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'pets', 
    component: PetListComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'pet/:id', 
    component: PetDetailsComponent,
    canActivate: [authGuard]
  },
  { 
    path: '**', 
    redirectTo: 'login' 
  }
];