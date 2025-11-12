import { Component, signal, afterNextRender } from '@angular/core';
import { Productservice } from '../services/productservice';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-prodsearch',
  imports: [ReactiveFormsModule, Footer],
  templateUrl: './prodsearch.html',
  styleUrl: './prodsearch.scss'
})

export class Prodsearch {
  message = signal('');
  products: any;
  totalrec: number = 0;

  productsearchForm = new FormGroup({
    searchkey: new FormControl('', [Validators.required]),
  });


  constructor(
    private productsService: Productservice
  ) { 
    afterNextRender(() => {
      // This code runs only in the browser, after the next render cycle
      console.log('Window object is safe to use here:', window.location.href);
    });  
  }

  submitSearchForm() {
    
    if (this.productsearchForm.valid) {
      const formData = {
        search: this.productsearchForm.get('searchkey')?.value
      }
      this.message.set('please wait..');
      this.productsService.sendSearchRequest(formData).subscribe({
        next: (res: any) => {
          this.products = res;
          this.totalrec = res.length;
          setTimeout(() => {
            this.message.set('');
          }, 1000);  
        },
        error: (err: any) => {
          this.message.set(err.error.messages.error); 
          setTimeout(() => {
            this.products = [];
            this.totalrec = 0;
            this.message.set('');
          }, 1000);
  
        }
   
      })

    }
  }
  toDecimal(nos: any) {
    const formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return formatter.format(nos);
  }


}
