import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { serve } from './serve';

describe('serve role handling', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.clear());

  it('ignores a role written into localStorage', () => {
    localStorage.setItem('role', 'admin');
    const api = TestBed.inject(serve);
    expect(api.isAdmin()).toBeFalse();
    expect(localStorage.getItem('role')).toBeNull();
  });

  it('is admin only when the server says so after login', () => {
    const api = TestBed.inject(serve);
    let done = false;
    api.login('emilys', 'x').subscribe(() => (done = true));
    http.expectOne('https://dummyjson.com/auth/login').flush({ accessToken: 't', id: 1, username: 'emilys' });
    http.expectOne('https://dummyjson.com/auth/me').flush({ role: 'admin' });
    expect(done).toBeTrue();
    expect(api.isAdmin()).toBeTrue();
  });

  it('a user the server calls "user" is not admin, whatever the username', () => {
    const api = TestBed.inject(serve);
    api.login('emilys', 'x').subscribe();
    http.expectOne('https://dummyjson.com/auth/login').flush({ accessToken: 't', id: 2, username: 'emilys' });
    http.expectOne('https://dummyjson.com/auth/me').flush({ role: 'user' });
    expect(api.isAdmin()).toBeFalse();
  });

  it('re-checks the role with the server on startup when a token exists', () => {
    localStorage.setItem('token', 't');
    const api = TestBed.inject(serve);
    http.expectOne('https://dummyjson.com/auth/me').flush({ role: 'admin' });
    expect(api.isAdmin()).toBeTrue();
  });
});
