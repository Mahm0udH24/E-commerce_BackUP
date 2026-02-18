import { HttpClient } from '@angular/common/http';
import {inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  private readonly httpClient = inject(HttpClient)

getAllProuducts(page:number =1 , search?: string, limit?: number):Observable<any> {
  const q = search ? `&keyword=${encodeURIComponent(search)}` : '';
  const limitParam = limit ? `&limit=${limit}` : '';
  return this.httpClient.get(environment.baseUrl+ `products?page=${page}${q}${limitParam}`);
}


}
