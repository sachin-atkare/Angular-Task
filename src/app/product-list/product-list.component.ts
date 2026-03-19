import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

/**
 * Interface representing a single product
 */
export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  category: string;
}

/**
 * Product List Component
 * E-Commerce product listing page featuring:
 * - Live search with debounce
 * - Responsive product grid
 * - Paginated results with navigation controls
 */
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent implements OnInit, OnDestroy {

  /** Full catalog of products (dummy data) */
  allProducts: Product[] = [];

  /** Products after applying search filter */
  filteredProducts: Product[] = [];

  /** Products for the current page */
  paginatedProducts: Product[] = [];

  /** Current search query string */
  searchQuery: string = '';

  /** RxJS Subject to emit search query changes */
  private searchSubject = new Subject<string>();

  /** Cleanup notifier for subscriptions */
  private destroy$ = new Subject<void>();

  // ─── Pagination State ─────────────────────────────────────────────────────
  /** Current active page (1-indexed) */
  currentPage: number = 1;

  /** Number of items shown per page */
  itemsPerPage: number = 12;

  /** Total number of pages computed from filtered results */
  totalPages: number = 1;

  ngOnInit(): void {
    this.allProducts = this.generateDummyProducts();
    this.filteredProducts = [...this.allProducts];
    this.updatePagination();

    // Set up debounced search to avoid filtering on every keystroke
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(query => {
        this.applySearch(query);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Triggered on every keypress in the search input.
   * Pushes value to the search subject for debounced processing.
   */
  onSearchChange(query: string): void {
    this.searchSubject.next(query);
  }

  /**
   * Filters the product list based on the search query (name, brand, category)
   */
  private applySearch(query: string): void {
    const lower = query.toLowerCase().trim();
    if (!lower) {
      this.filteredProducts = [...this.allProducts];
    } else {
      this.filteredProducts = this.allProducts.filter(p =>
        p.name.toLowerCase().includes(lower) ||
        p.brand.toLowerCase().includes(lower) ||
        p.category.toLowerCase().includes(lower)
      );
    }
    // Reset to page 1 after filtering
    this.currentPage = 1;
    this.updatePagination();
  }

  /**
   * Computes total pages and slices filteredProducts for the current page
   */
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    if (this.totalPages === 0) this.totalPages = 1;
    this.slicePage();
  }

  /**
   * Slices filteredProducts to get the current page's items
   */
  private slicePage(): void {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(start, end);
  }

  // ─── Pagination Controls ──────────────────────────────────────────────────

  goToFirstPage(): void {
    if (this.currentPage !== 1) {
      this.currentPage = 1;
      this.slicePage();
    }
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.slicePage();
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.slicePage();
    }
  }

  goToLastPage(): void {
    if (this.currentPage !== this.totalPages) {
      this.currentPage = this.totalPages;
      this.slicePage();
    }
  }

  /**
   * Go to a specific page
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.slicePage();
    }
  }

  /**
   * Returns a range of page numbers for pagination buttons.
   * Shows up to 5 pages centered around current page.
   */
  getPageRange(): number[] {
    const range: number[] = [];
    const delta = 2;
    const start = Math.max(1, this.currentPage - delta);
    const end = Math.min(this.totalPages, this.currentPage + delta);
    for (let i = start; i <= end; i++) {
      range.push(i);
    }
    return range;
  }

  /**
   * Generates an array of star indices for rendering star ratings
   * @param rating - rating value out of 5
   */
  getStarArray(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i);
  }

  /**
   * Returns star class (filled / half / empty) for each star position
   */
  getStarClass(rating: number, index: number): string {
    if (index < Math.floor(rating)) return 'star-filled';
    if (index < rating) return 'star-half';
    return 'star-empty';
  }

  /**
   * Returns the display range string shown above the product grid
   * e.g. "Showing 1-12 of 150 results"
   */
  get resultRangeText(): string {
    if (this.filteredProducts.length === 0) return 'No results found';
    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, this.filteredProducts.length);
    return `Showing ${start}-${end} of ${this.filteredProducts.length} results`;
  }

  /**
   * TrackBy function for *ngFor — improves rendering performance
   */
  trackById(_index: number, item: Product): number {
    return item.id;
  }

  /**
   * Adds the selected product to cart (stub — shows console confirmation)
   * In a real app this would dispatch to a cart service/store
   */
  addToCart(product: Product): void {
    console.log(`🛒 Added to cart: ${product.name} @ $${product.price}`);
  }

  // ─── Dummy Data Generator ─────────────────────────────────────────────────

  /**
   * Generates a rich set of dummy products across multiple categories
   */
  private generateDummyProducts(): Product[] {
    const brands = ['Sony', 'Bose', 'Samsung', 'Apple', 'JBL', 'Sennheiser', 'Beats', 'Audio-Technica', 'LG', 'Dell'];
    const headphoneModels = [
      'WH-1000XM4', 'WH-1000XM5', 'QuietComfort 45', 'QuietComfort Ultra',
      'Galaxy Buds Pro', 'AirPods Max', 'Free X', 'HD 660S',
      'Studio Pro', 'ATH-M50xBT'
    ];
    const categories = ['Headphones', 'Earbuds', 'Gaming Headsets', 'Studio Monitors', 'Speakers'];
    const prices = [199, 249, 299, 329, 348, 379, 399, 449, 499, 549];

    const products: Product[] = [];

    // Generate 150 products for a realistic paginated dataset
    for (let i = 1; i <= 150; i++) {
      const brandIndex = (i - 1) % brands.length;
      const modelIndex = (i - 1) % headphoneModels.length;
      const categoryIndex = (i - 1) % categories.length;
      const priceIndex = (i - 1) % prices.length;

      products.push({
        id: i,
        name: `${brands[brandIndex]} ${headphoneModels[modelIndex]}`,
        brand: brands[brandIndex],
        price: prices[priceIndex],
        image: `https://picsum.photos/seed/${i + 100}/300/300`,
        rating: parseFloat((3.5 + (i % 15) * 0.1).toFixed(1)),
        reviews: 120 + i * 7,
        category: categories[categoryIndex]
      });
    }

    return products;
  }
}
