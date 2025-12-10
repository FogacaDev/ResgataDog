import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pet } from '../models/pet';

@Injectable({
  providedIn: 'root'
})
export class PetService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  // Listar todos os pets disponíveis
  getAllPets(): Observable<Pet[]> {
    return this.http.get<Pet[]>(`${this.apiUrl}/pets`);
  }

  // Filtrar pets
  filterPets(filters: any): Observable<Pet[]> {
    return this.http.get<Pet[]>(`${this.apiUrl}/pets/filter`, { params: filters });
  }

  // Criar novo pet
  createPet(petData: FormData): Observable<Pet> {
    return this.http.post<Pet>(`${this.apiUrl}/pets`, petData);
  }

  // Obter detalhes de um pet
  getPetById(id: number): Observable<Pet> {
    return this.http.get<Pet>(`${this.apiUrl}/pets/${id}`);
  }

  // Atualizar pet
  updatePet(id: number, petData: Partial<Pet>): Observable<Pet> {
    return this.http.put<Pet>(`${this.apiUrl}/pets/${id}`, petData);
  }

  // Deletar pet
  deletePet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/pets/${id}`);
  }

  // Pets do usuário atual
  getUserPets(): Observable<Pet[]> {
    return this.http.get<Pet[]>(`${this.apiUrl}/pets/my-pets`);
  }
}