import { Routes } from '@angular/router';
import { AtmComponent } from './atm/atm.component';
import { ProductListComponent } from './product-list/product-list.component';

/**
 * Application Routes
 * - /atm          → ATM Machine banking dashboard
 * - /products     → E-Commerce product listing with search & pagination
 * - ''            → Redirects to /atm by default
 */
export const routes: Routes = [
  { path: '', redirectTo: 'atm', pathMatch: 'full' },
  { path: 'atm', component: AtmComponent },
  { path: 'products', component: ProductListComponent }
];
