/*
   Login

   Displays the mock email and password sign-in form using Spartan Helm
   components for ChainETL demo workflows.
*/

// Imports
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    HlmCardImports,
    HlmLabelImports,
    HlmInputImports,
    HlmButtonImports,
  ],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  // Vars
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly showPassword = signal(false);

  readonly loginForm = this.fb.nonNullable.group({
    email: [''],
    password: [''],
  });

  // Handlers
  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  onSubmit(): void {
    const { email, password } = this.loginForm.getRawValue();
    this.authService.login(email.trim() || 'demo@chainetl.local', password);

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const targetUrl =
      returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('/auth') ? returnUrl : '/';

    void this.router.navigateByUrl(targetUrl);
  }
}
