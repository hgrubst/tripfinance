import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Category } from 'src/app/model/Category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  constructor(private http: HttpClient) { }

  getCategories() {
    return lastValueFrom(this.http.get<Category[]>("/api/finance/category"))
  }

  createCategory(category: Category) {
    return lastValueFrom(this.http.post<Category>("/api/finance/category", category))
  }
}
