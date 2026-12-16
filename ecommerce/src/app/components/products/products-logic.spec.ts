import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { Products } from './products';

describe('Products filter, sort, pagination and wishlist', () => {
  let c: Products;

  const make = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      id: i + 1,
      title: `Toy ${String(i + 1).padStart(2, '0')}`,
      category: i % 2 === 0 ? 'cars' : 'dolls',
      price: (i + 1) * 5,
      images: ['x.png'],
      discountPercentage: 0,
      stock: 10,
    }));

  beforeEach(async () => {
    localStorage.removeItem('wishlist');
    await TestBed.configureTestingModule({
      declarations: [Products],
      imports: [FormsModule],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideToastr()],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    c = TestBed.createComponent(Products).componentInstance;
    c.productss = make(30);
    c.resetFilters();
  });

  it('shows 12 items on page 1 and splits 30 items into 3 pages', () => {
    expect(c.totalPages).toBe(3);
    expect(c.pagedProducts.length).toBe(12);
    c.goToPage(3);
    expect(c.pagedProducts.length).toBe(6);
  });

  it('ignores out-of-range pages', () => {
    c.goToPage(0);
    expect(c.currentPage).toBe(1);
    c.goToPage(99);
    expect(c.currentPage).toBe(1);
  });

  it('returns to page 1 when a filter changes', () => {
    c.goToPage(2);
    c.filterByCategory('cars');
    expect(c.currentPage).toBe(1);
    expect(c.filteredProducts.every(p => p.category === 'cars')).toBeTrue();
    expect(c.filteredProducts.length).toBe(15);
  });

  it('filters by price range', () => {
    c.filterByPriceRange('Under $25');
    expect(c.filteredProducts.every(p => p.price < 25)).toBeTrue();
    c.filterByPriceRange('Over $50');
    expect(c.filteredProducts.every(p => p.price > 50)).toBeTrue();
  });

  it('searches by title, case-insensitive', () => {
    c.onSearch('toy 07');
    expect(c.filteredProducts.length).toBe(1);
    expect(c.filteredProducts[0].id).toBe(7);
  });

  it('sorts by price descending', () => {
    c.onSortChange('price-desc');
    expect(c.filteredProducts[0].price).toBe(150);
  });

  it('resetFilters restores the full list', () => {
    c.onSearch('toy 07');
    c.resetFilters();
    expect(c.filteredProducts.length).toBe(30);
  });

  it('toggles the wishlist and persists it', () => {
    c.toggleWishlist(5);
    expect(c.wishlist.has(5)).toBeTrue();
    expect(JSON.parse(localStorage.getItem('wishlist') || '[]')).toEqual([5]);
    c.toggleWishlist(5);
    expect(c.wishlist.has(5)).toBeFalse();
  });

  it('sorts by the displayed (discounted) price, not the list price', () => {
    c.productss = [
      { id: 1, title: 'A', category: 'cars', price: 10, discountPercentage: 0 },
      { id: 2, title: 'B', category: 'cars', price: 11, discountPercentage: 50 },
    ];
    c.onSortChange('price-asc');
    expect(c.filteredProducts.map(p => p.id)).toEqual([2, 1]);
    c.onSortChange('price-desc');
    expect(c.filteredProducts.map(p => p.id)).toEqual([1, 2]);
  });

  it('price range filter uses the displayed price', () => {
    c.productss = [{ id: 1, title: 'A', category: 'cars', price: 30, discountPercentage: 50 }];
    c.filterByPriceRange('Under $25');
    expect(c.filteredProducts.length).toBe(1);
  });
});
