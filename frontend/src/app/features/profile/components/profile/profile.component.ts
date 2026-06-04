import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../../core/services/auth.service';
import { Admin } from '../../../../core/models/admin.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  admin: Admin | null = null;
  changePasswordForm!: FormGroup;
  isLoading = false;
  isLoadingProfile = true;
  hideOld = true; hideNew = true; hideConfirm = true;

  constructor(private authService: AuthService, private fb: FormBuilder, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.changePasswordForm = this.fb.group({
      oldPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatch });

    this.authService.getProfile().subscribe({
      next: (res) => { this.isLoadingProfile = false; if (res.success) this.admin = res.admin; },
      error: () => { this.isLoadingProfile = false; }
    });
  }

  passwordMatch(form: FormGroup) {
    const n = form.get('newPassword')?.value;
    const c = form.get('confirmPassword')?.value;
    return n === c ? null : { mismatch: true };
  }

  onChangePassword(): void {
    if (this.changePasswordForm.invalid) return;
    this.isLoading = true;
    const { oldPassword, newPassword } = this.changePasswordForm.value;
    this.authService.changePassword({ oldPassword, newPassword }).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.snackBar.open(res.message || 'Password changed successfully!', 'Close', { duration: 3000, panelClass: ['snackbar-success'] });
        this.changePasswordForm.reset();
      },
      error: (err: any) => {
        this.isLoading = false;
        this.snackBar.open(err.error?.message || 'Error changing password', 'Close', { duration: 3000, panelClass: ['snackbar-error'] });
      }
    });
  }
}
