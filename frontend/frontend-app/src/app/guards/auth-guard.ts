import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const authGuard = () => {
  const router = inject(Router);
  
  // Verifica se o usuário está logado
  const token = localStorage.getItem('resgataDog_token');
  
  if (token) {
    return true;
  }
  
  // Redireciona para login
  router.navigate(['/login']);
  return false;
};