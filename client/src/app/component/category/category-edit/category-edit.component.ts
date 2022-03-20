import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { first } from 'rxjs';
import { Category } from 'src/app/model/Category';
import { CategoryService } from 'src/app/service/category/category.service';

@Component({
  selector: 'app-category-edit',
  templateUrl: './category-edit.component.html',
  styleUrls: ['./category-edit.component.css']
})
export class CategoryEditComponent implements OnInit {

  @Input()
  category!: Category

  categoryForm!: FormGroup;

  constructor(private categoryService: CategoryService, private modal : BsModalRef) { }


  ngOnInit(): void {

    this.categoryForm = new FormGroup({
      name: new FormControl(this.category?.name, Validators.required)
    })

  }

  onFormSubmit() {
    if (this.categoryForm.valid) {
      this.categoryService.createCategory(this.categoryForm.value).subscribe(()=>{
        this.modal.hide()
      })
    }
  }

}
