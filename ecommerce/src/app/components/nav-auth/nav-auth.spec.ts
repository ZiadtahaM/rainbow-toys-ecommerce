/**
 * @file nav-auth.spec.ts
 * @description Component for RainBow Toys Angular E-commerce Platform
 * @path src/app/components/nav-auth
 * @author Your Name
 * @date 2025-11-20
 * @project RainBow Toys
 */


import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavAuth } from './nav-auth';

describe('NavAuth', () => {
  let component: NavAuth;
  let fixture: ComponentFixture<NavAuth>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavAuth],
      imports: [FormsModule],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideToastr()],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavAuth);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
