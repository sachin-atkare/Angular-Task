import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Root application component — provides the navigation shell
 * with links to the two main features:
 *   1. ATM Machine
 *   2. Product Listing
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Billing-Interface-Task';

  /** Tracks mobile nav open/closed state */
  isMobileMenuOpen: boolean = false;

  /** Toggles the mobile hamburger menu */
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  /** Closes mobile menu after link click */
  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }
}
