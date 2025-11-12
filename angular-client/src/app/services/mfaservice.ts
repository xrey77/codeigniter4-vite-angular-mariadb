import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {  Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class Mfaservice {
  private http = inject(HttpClient);

public sendMfaValidation(userdtls: any, token: any): Observable<any> {


  const options = {
    headers: new HttpHeaders({
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${token}`
    })
  };
    return this.http.post("http://localhost:8080/api/mfa/otpvalidation" ,userdtls, options);
};
  
}
