/**
 * @file products.ts
 * @description Component for RainBow Toys Angular E-commerce Platform
 * @path src/app/components/products
 * @author Ziad Taha
 * @date 2025-11-20
 * @project RainBow Toys
 */


import { Component, OnInit } from '@angular/core';
import { serve } from '../../services/serve';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-products',
  standalone: false,
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {
  productss: any[] = [];
  filteredProducts: any[] = [];
  categories: string[] = [];
  selectedCategory: string = 'All';
  selectedPriceRange: string = 'All';
  priceRanges: string[] = ['All', 'Under $25', '$25-$50', 'Over $50'];
  searchTerm: string = '';
  sortBy: string = 'default';
  currentPage = 1;
  pageSize = 12;
  wishlist = new Set<number>(JSON.parse(localStorage.getItem('wishlist') || '[]'));
  sortOptions: { value: string; label: string }[] = [
    { value: 'default', label: 'Featured' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
    { value: 'name-asc', label: 'Name: A to Z' }
  ];

  constructor(public api: serve, public router: Router, private toastr: ToastrService) {}

  ngOnInit(): void {
    // Load products from your serve service API
    this.api.getProducts().subscribe({
      next: (res: any) => {
        this.productss = res.products || res;
        this.filteredProducts = [...this.productss];
        
        // Extract unique categories from API data
        const uniqueCategories = [...new Set(this.productss.map((p: any) => p.category))];
        this.categories = ['All', ...uniqueCategories];
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.productss = [];
        this.filteredProducts = [];
        this.categories = ['All'];
      }
    });
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  filterByPriceRange(range: string) {
    this.selectedPriceRange = range;
    this.applyFilters();
  }

  onSearch(term: string) {
    this.searchTerm = term;
    this.applyFilters();
  }

  onSortChange(value: string) {
    this.sortBy = value;
    this.applyFilters();
  }

  resetFilters() {
    this.selectedCategory = 'All';
    this.selectedPriceRange = 'All';
    this.searchTerm = '';
    this.sortBy = 'default';
    this.applyFilters();
  }

  private applyFilters() {
    let filtered = [...this.productss];

    // Search by title
    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      filtered = filtered.filter(product => (product.title || '').toLowerCase().includes(term));
    }

    // Filter by category
    if (this.selectedCategory !== 'All') {
      filtered = filtered.filter(product => product.category === this.selectedCategory);
    }

    // Filter by price range
    if (this.selectedPriceRange !== 'All') {
      switch (this.selectedPriceRange) {
        case 'Under $25':
          filtered = filtered.filter(product => this.getPriceForDisplay(product) < 25);
          break;
        case '$25-$50':
          filtered = filtered.filter(product => this.getPriceForDisplay(product) >= 25 && this.getPriceForDisplay(product) <= 50);
          break;
        case 'Over $50':
          filtered = filtered.filter(product => this.getPriceForDisplay(product) > 50);
          break;
      }
    }

    // Sort
    switch (this.sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => this.getPriceForDisplay(a) - this.getPriceForDisplay(b));
        break;
      case 'price-desc':
        filtered.sort((a, b) => this.getPriceForDisplay(b) - this.getPriceForDisplay(a));
        break;
      case 'name-asc':
        filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
    }

    this.filteredProducts = filtered;
    this.currentPage = 1;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredProducts.length / this.pageSize));
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get pagedProducts(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts.slice(start, start + this.pageSize);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
  }

  toggleWishlist(id: number) {
    if (this.wishlist.has(id)) {
      this.wishlist.delete(id);
    } else {
      this.wishlist.add(id);
    }
    localStorage.setItem('wishlist', JSON.stringify([...this.wishlist]));
  }

  addTocCart(item: any) {
    this.api.addToCart(item);
    this.toastr.success(`${item.title} added to cart!`);
  }

  veiwproduct(id: any) {
    this.router.navigate([`/product/${id}`]);
  }

  getPriceForDisplay(item: any): number {
    if (item.discountPercentage > 0) {
      return item.price * (1 - item.discountPercentage / 100);
    }
    return item.price;
  }
}
