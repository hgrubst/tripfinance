import { Component, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { first } from 'rxjs';
import { Category } from 'src/app/model/Category';
import { CategoryService } from 'src/app/service/category/category.service';
import { CategoryEditComponent } from '../category-edit/category-edit.component';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit {

  categories!: Category[];

  constructor(private categoryService: CategoryService, private modalService: BsModalService) { }

  ngOnInit(): void {

    this.categoryService.getCategories().pipe(first()).subscribe(cat => this.categories = cat)

  }

  onAddCategoryClicked() {
    const modal = this.modalService.show(CategoryEditComponent, {
      class : "modal-lg",
      initialState: {
        category: undefined
      }
    })

    modal.onHide?.subscribe(()=>{
      this.onRefreshClicked()
    })
  }


  onRefreshClicked() {
    this.categoryService.getCategories().pipe(first()).subscribe(cat => this.categories = cat)
  }
}
