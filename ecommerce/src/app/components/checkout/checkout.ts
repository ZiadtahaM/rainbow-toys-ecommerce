/**
 * @file checkout.ts
 * @description Component for RainBow Toys Angular E-commerce Platform
 * @path src/app/components/checkout
 * @author Ziad Taha
 * @date 2025-11-20
 * @project RainBow Toys
 */


import { Component } from '@angular/core';
import { serve } from '../../services/serve';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

/** Pure validators, kept outside the class so they can be unit tested. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[+()\-\s\d]{7,20}$/;
export const ZIP_RE = /^[A-Za-z0-9\- ]{3,10}$/;

export function validateShipping(f: { firstName: string; lastName: string; streetAddress: string; zipCode: string; phone: string; email: string }): string[] {
  const errors: string[] = [];
  if (!f.firstName.trim() || !f.lastName.trim() || !f.streetAddress.trim()) errors.push('Name and street address are required.');
  if (!EMAIL_RE.test(f.email.trim())) errors.push('Enter a valid email address.');
  if (!PHONE_RE.test(f.phone.trim()) || f.phone.replace(/\D/g, '').length < 7) errors.push('Enter a valid phone number.');
  if (!ZIP_RE.test(f.zipCode.trim())) errors.push('Enter a valid zip code.');
  return errors;
}

@Component({
  selector: 'app-checkout',
  standalone: false,
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {
 firstName = '';
  lastName = '';
  streetAddress = '';
  townCity = '';
  state = '';
  zipCode = '';
  phone = '';
  email = '';
  orderNotes = '';
  
  // Totals
  subtotal = 0;
  shipping = 20;
  total = 0;
  
  constructor(public api: serve, private router: Router, private toastr: ToastrService) {}
  
  ngOnInit() {
    // Check if user is logged in
    if (!this.api.isAuthenticated()) {
      this.toastr.warning('Please log in first');
      this.router.navigate(['/login']);
      return;
    }
    
    // Check if cart has items
    if (this.api.cart.length === 0) {
      this.toastr.info('Your cart is empty');
      this.router.navigate(['/']);
      return;
    }
    
    // Load user data if available
    if (this.api.username) {
      this.firstName = this.api.username;
    }
    if (this.api.email) {
      this.email = this.api.email;
    }
    
    // Calculate totals
    this.calculateTotals();
  }
  
  calculateTotals() {
    this.subtotal = Math.round(this.api.getCartTotal() * 100) / 100;
    this.total = Math.round((this.subtotal + this.shipping) * 100) / 100;
  }
  
  placeOrder() {
    const errors = validateShipping(this);
    if (errors.length) {
      errors.forEach(e => this.toastr.error(e));
      return;
    }
    
    // Create order object
    const order = {
      userId: this.api.userid,
      items: this.api.cart,
      shippingAddress: {
        firstName: this.firstName,
        lastName: this.lastName,
        streetAddress: this.streetAddress,
        townCity: this.townCity,
        state: this.state,
        zipCode: this.zipCode,
        phone: this.phone,
        email: this.email
      },
      orderNotes: this.orderNotes,
      subtotal: this.subtotal,
      shipping: this.shipping,
      total: this.total,
      orderDate: new Date()
    };
    
    // Clear cart
    this.api.cart = [];
    localStorage.removeItem('cart');
    
    // Show success
    this.toastr.success('Demo order recorded locally (no payment is processed). Reference: DEMO-' + Date.now());
    this.router.navigate(['/']);
  }
}
