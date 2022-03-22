import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Category } from 'src/app/model/Category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  constructor(private http: HttpClient) { }

  getCategories() {
    return this.http.get<Category[]>("/api/finance/category")
  }

  createCategory(category: Category) {
    return this.http.post<Category>("/api/finance/category", category)
  }
}
