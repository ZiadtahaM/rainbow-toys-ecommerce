import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';

import { serve } from './serve';

describe('cart uses the displayed (discounted) price', () => {
  let api: serve;

  beforeEach(() => {
    localStorage.removeItem('cart');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideToastr()],
    });
    api = TestBed.inject(serve);
    api.cart = [];
  });

  it('unit price applies the discount', () => {
    expect(api.getUnitPrice({ price: 10, discountPercentage: 10 })).toBeCloseTo(9, 5);
    expect(api.getUnitPrice({ price: 10, discountPercentage: 0 })).toBe(10);
  });

  it('cart total matches the price shown on the product card', () => {
    api.addToCart({ id: 1, price: 9.99, discountPercentage: 10 });
    api.addToCart({ id: 1, price: 9.99, discountPercentage: 10 });
    expect(api.getCartTotal()).toBeCloseTo(9.99 * 0.9 * 2, 5);
  });
});
