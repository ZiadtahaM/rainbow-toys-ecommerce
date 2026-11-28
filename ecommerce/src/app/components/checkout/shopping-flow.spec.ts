import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { serve } from '../../services/serve';
import { Checkout } from './checkout';

/**
 * Flow test across the real service and the real Checkout component:
 * log in, add to cart, open checkout, fail validation, then place a demo order.
 * Only the network, the router and the toast service are replaced.
 */
describe('shopping flow (login, cart, checkout)', () => {
  let api: serve;
  let http: HttpTestingController;
  let router: jasmine.SpyObj<Router>;
  let toastr: jasmine.SpyObj<ToastrService>;

  beforeEach(() => {
    localStorage.clear();
    router = jasmine.createSpyObj('Router', ['navigate']);
    toastr = jasmine.createSpyObj('ToastrService', ['success', 'error', 'warning', 'info']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: Router, useValue: router },
        { provide: ToastrService, useValue: toastr }
      ]
    });
    api = TestBed.inject(serve);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => localStorage.clear());

  function login() {
    api.login('kminchelle', 'x').subscribe();
    http.expectOne('https://dummyjson.com/auth/login').flush({ accessToken: 'tok', id: 7, username: 'kminchelle', firstName: 'Kim', email: 'k@example.com' });
    http.expectOne('https://dummyjson.com/auth/me').flush({ role: 'user' });
  }

  it('sends a logged-out visitor from checkout to login', () => {
    api.addToCart({ id: 1, price: 10 });
    const c = TestBed.runInInjectionContext(() => new Checkout(api, router, toastr));
    c.ngOnInit();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('adds items, computes totals with shipping, rejects a bad form, then clears the cart on a valid order', () => {
    login();
    expect(api.isAuthenticated()).toBeTrue();
    expect(api.isAdmin()).toBeFalse();

    api.addToCart({ id: 1, price: 10 });
    api.addToCart({ id: 1, price: 10 });
    api.addToCart({ id: 2, price: 5.5 });
    expect(api.cart.length).toBe(2);
    expect(api.getCartTotal()).toBeCloseTo(25.5);

    const c = TestBed.runInInjectionContext(() => new Checkout(api, router, toastr));
    c.ngOnInit();
    expect(c.subtotal).toBeCloseTo(25.5);
    expect(c.total).toBeCloseTo(45.5);
    expect(c.email).toBe('k@example.com');

    c.placeOrder();
    expect(toastr.error).toHaveBeenCalled();
    expect(api.cart.length).toBe(2);
    expect(toastr.success).not.toHaveBeenCalled();

    Object.assign(c, { lastName: 'Lee', streetAddress: '1 Main St', zipCode: '12345', phone: '+1 555 123 4567' });
    c.placeOrder();
    expect(toastr.success).toHaveBeenCalledTimes(1);
    expect(api.cart.length).toBe(0);
    expect(localStorage.getItem('cart')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });
});
