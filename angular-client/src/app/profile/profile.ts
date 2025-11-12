import { Component, afterNextRender, NgZone, ChangeDetectorRef, OnInit,signal } from '@angular/core';
import { Profileservice } from '../services/profileservice';
import { SessionStorage } from '../services/session-storage';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Footer } from '../footer/footer';
declare var $: any;

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule,Footer],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})

export class Profile implements OnInit  {  
  profileMsg = signal('');

  passwordChangeForm = new FormGroup({
    newpassword: new FormControl('', Validators.required),
    confnewpassword: new FormControl('', [Validators.required])
  });

  profileForm = new FormGroup({
    firstname: new FormControl('', Validators.required),
    lastname: new FormControl('', Validators.required),
    mobile: new FormControl('', Validators.required)
  });

  profileData: any;
  userId: any;
  jwttoken: any;
  enableMfa: any = [];
  mfa: boolean = false;
  profilepic: string = '';
  email: string = '';
  qrcodeurl: any = null;
  userpicture: string = '';
  showSave: boolean = false;

  constructor(
    private profileService: Profileservice,
    private sessionStorageSevice: SessionStorage,
    private ngZone: NgZone, 
    private cdRef: ChangeDetectorRef    
  ) 
  {
    afterNextRender(() => {
      console.log('Window object is safe to use here:', window.location.href);
    });
  
    const uid = this.sessionStorageSevice.getItem('USERID');
    if (uid) {
     this.userId = uid;
    }

    const jwt = this.sessionStorageSevice.getItem('TOKEN');
    if (jwt) {
     this.jwttoken = jwt;
    }

    this.profileService.getUserbyId(this.userId, this.jwttoken).subscribe({
     next: (res: any) => {
           this.profileMsg.set(res.message);
           const formData = {
             firstname: res.user.firstname,
             lastname: res.user.lastname,
             mobile: res.user.mobile
            }
            this.profileForm.setValue(formData);
            $("#email").val(res.user.email);
            this.profilepic = res.user.userpic;
            if (res.user.qrcodeurl === null) {
              this.mfa = false;
            //  const img = new Image();
            //  img.src = res.user.qrcodeurl;
            //  this.mfa = true;
            //  this.qrcodeurl = img.src;
            }
            setTimeout(() => {
              this.profileMsg.set('');
            }, 3000);
   
       },
       error: (err: any) => {
         this.profileMsg.set(err.error.messages.error);
         setTimeout(() => {
           this.profileMsg.set('');
         }, 3000);

       }
    });        
  }

  ngOnInit(): void {
    $("#cpwd").hide();
    $("#mfa1").hide();
    $("#mfa2").hide();  
  }

  changeProfilepic(event: any) {
    $("#pix").attr('src',URL.createObjectURL(event.target.files[0]));
    
    const formdata = new FormData();
    formdata.append('id', this.userId);
    formdata.append('userpic',event.target.files[0]);

    this.profileService.UploadPicture(formdata, this.jwttoken).subscribe({
      next: (res: any) => {
        this.profileMsg.set(res.message);
        setTimeout(() => {
          this.sessionStorageSevice.setItem("USERPIC", res.userpic);
          this.profilepic = res.userpic;
          location.reload();
        }, 3000);
      },
      error: (err: any) => {

          this.profileMsg.set(err.error.messages.error);
          setTimeout(() => {
            this.profileMsg.set('');
          }, 3000);

      }

    });    
  }

  changePassword() {
    if ($('#changepwd').is(":checked")) {
      this.showSave = true;
      $("#cpwd").show();
      $("#mfa1").hide();  
      $("#mfa2").hide();  
      $('#twofactor').prop('checked', false);
    } else {
      this.showSave = false;
      $("#cpwd").hide();
    }            
  }

  onetimePassword() {
    if ($('#twofactor').is(":checked")) {
      this.showSave = true;
      $("#cpwd").hide();
      $("#mfa1").show();
      $("#mfa2").show();
      $('#changepwd').prop('checked', false);
      this.profileService.getQrcode(this.userId, this.jwttoken).subscribe({
        next: (res: any) => {
            if (res.qrcodeurl !== null) { 
              this.qrcodeurl = res.qrcodeurl;
            }
            setTimeout(() => {
                 this.profileMsg.set('');
               }, 3000);
      
          },
          error: (err: any) => {
                this.qrcodeurl = "/images/qrcode.png";   
          }
       });              

    } else {
      $("#mfa1").hide();  
      $("#mfa2").hide();  
      this.showSave = false;
    }            
  }

  passwordChange() {
    this.ngZone.run(() => {
      if (this.passwordChangeForm.get('newpassword')?.value === '') {
        this.profileMsg.set('Please enter New password...')
        setTimeout(() => {
          this.profileMsg.set('');
        }, 3000)
        return;
      }

      if (this.passwordChangeForm.get('confnewpassword')?.value === '') {
        this.profileMsg.set('Please confirm New password...')
        setTimeout(() => {
          this.profileMsg.set('');
        }, 3000)
        return;
      }

      if (this.passwordChangeForm.get('newpassword')?.value != this.passwordChangeForm.get('confnewpassword')?.value) {
        this.profileMsg.set('New password does not mactched...')
        setTimeout(() => {
          this.profileMsg.set('');
        }, 3000)
        return;
      }
      const formData = {
        'password': this.passwordChangeForm.get('newpassword')?.value
      }
      
      this.profileService.sendNewpasswordRequest(this.userId, formData, this.jwttoken).subscribe({
        next: (res: any) => {

          this.profileMsg.set(res.message);
          setTimeout(() => {
            this.profileMsg.set('');
          }, 3000);

      },
      error: (err: any) => {
        this.profileMsg.set(err.error.messages.error);
        setTimeout(() => {
          this.profileMsg.set('');
        }, 3000);

      }

    });      

    }); //END-ngZone
  }

  enableMFA(event: any) {
    event.preventDefault();    
    this.enableMfa = {
      Twofactorenabled: true
    }

    this.profileService.ActivateMFA(this.userId, this.enableMfa, this.jwttoken).subscribe({
      next: (res: any) => {
        
          this.profileMsg.set(res.message);
          setTimeout(() => {
            this.profileMsg.set('');
            this.mfa = true;
            this.qrcodeurl = res.qrcodeurl;
          }, 3000);

        },
        error: (err: any) => {

          this.profileMsg.set(err.error.messages.error);
          setTimeout(() => {
            this.profileMsg.set('');
            this.qrcodeurl = null;
          }, 3000);
  
        }  
    });
  }

  disableMFA(event: any) {
    event.preventDefault();      
    this.enableMfa = {
      Twofactorenabled: false
    }

    this.profileService.ActivateMFA(this.userId, this.enableMfa, this.jwttoken).subscribe({
      next: (res: any) => {

        this.profileMsg.set(res.message);
        this.qrcodeurl = '/images/qrcode.png';

      },
      error: (err: any) => {

        this.profileMsg.set(err.error.messages.error);
        setTimeout(() => {
          this.profileMsg.set('');
        }, 3000);

      }

    });
    setTimeout(() => {
      this.profileMsg.set('');
    }, 3000);

  }

  submitProfileForm() {
    this.ngZone.run(() => {
        this.profileMsg.set("please wait..");
        const jsonData = { 
          'firstname': this.profileForm.get('firstname')?.value,
          'lastname': this.profileForm.get('lastname')?.value, 
          'mobile': this.profileForm.get('mobile')?.value};
        this.profileService.sendProfileRequest(this.userId, jsonData, this.jwttoken).subscribe({
          next: (res: any) => {
            this.profileMsg.set(res.message);
            setTimeout(() => {
              this.profileMsg.set('');
            }, 3000);

          },
          error: (err: any) => {
            this.profileMsg.set(err.error.messages.error);
            setTimeout(() => {
              this.profileMsg.set('');
            }, 3000);

          }
          
      });      
    });
  }  


}
