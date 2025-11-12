import { Component, OnInit, signal, afterNextRender } from '@angular/core';
import { Mfa } from "../mfa/mfa";
import { Loginservice } from '../services/loginservice';
import { Logoutservice } from '../services/logoutservice';
import { SessionStorage } from '../services/session-storage';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
declare var jQuery: any;

@Component({
  selector: 'app-login',
  imports: [Mfa, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})

export class Login implements OnInit{
  loginMessage = signal('');
  isDisabled: boolean = false;

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required])
  });


  constructor(  
    private loginService: Loginservice,
    private logoutService: Logoutservice,
    private sessionStorageService: SessionStorage
  ) { 
      afterNextRender(() => {
        // This code runs only in the browser, after the next render cycle
        console.log('Window object is safe to use here:', window.location.href);
      });  
  }

  ngOnInit(): void {
  }

  submitLoginForm() {
    if(this.loginForm.valid)
    {
       this.loginMessage.set('please wait...');
       this.isDisabled = true;
       this.loginService.sendLoginRequest(this.loginForm.value).subscribe({
         next: (res: any) => {
            this.loginMessage.set(res.message);
            this.sessionStorageService.setItem("USERID", res.id);
            this.sessionStorageService.setItem("TOKEN", res.token);
            this.sessionStorageService.setItem("USERPIC", res.userpic);

            if (res.qrcodeurl !== null) {
              this.isDisabled = false;
              jQuery("#loginClose").trigger('click')
              jQuery("#mfashow").trigger('click');
              return;
            } else {
              this.sessionStorageService.setItem("USERNAME", res.username);  
              setTimeout(() => {
                this.loginMessage.set('');
                jQuery("#loginClose").trigger('click')
                location.reload();
              }, 6000);
            }
          },
          error: (error: any) => {
            this.loginMessage.set(error.error.messages.error);
            setTimeout(() => {
              this.loginMessage.set('');
              this.isDisabled = false;
            }, 3000);

          }

      });
    }
  }

  closeLogin() {
    jQuery("#reset").trigger('click');
    setTimeout(() => {
      this.logoutService.logoutUser();
    }, 3000);

  }

}
