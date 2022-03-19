import { Component, OnInit } from '@angular/core';
import { first } from 'rxjs';
import { Category } from 'src/app/model/Category';
import { CategoryService } from 'src/app/service/category/category.service';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit {

  categories!: Category[];

  constructor(private categoryService : CategoryService) { }

  ngOnInit(): void {

    this.categoryService.getCategories().pipe(first()).subscribe(cat => this.categories = cat)

  }

  onAddCategoryClicked(){
    
  }

}
