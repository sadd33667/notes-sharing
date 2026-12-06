import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-auth-callback',
  template: `
    <div style="display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;">
      <p>Signing you in...</p>
    </div>
  `,
  standalone: true,
})
export class AuthCallbackPage implements OnInit {
  constructor(private route: ActivatedRoute, private router: Router) {}
  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (token) {
      localStorage.setItem('notes_token', token);
      this.router.navigateByUrl('/tabs/dashboard');
    } else {
      this.router.navigateByUrl('/login');
    }
  }
}
