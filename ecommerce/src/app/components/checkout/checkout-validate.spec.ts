import { validateShipping } from './checkout';

describe('validateShipping', () => {
  const ok = { firstName: 'A', lastName: 'B', streetAddress: '1 Main St', zipCode: '12345', phone: '+1 (555) 123-4567', email: 'a@b.co' };
  it('accepts a valid form', () => expect(validateShipping(ok)).toEqual([]));
  it('rejects a bad email', () => expect(validateShipping({ ...ok, email: 'nope' }).length).toBe(1));
  it('rejects a short phone', () => expect(validateShipping({ ...ok, phone: '123' }).length).toBe(1));
  it('rejects a bad zip', () => expect(validateShipping({ ...ok, zipCode: '!!' }).length).toBe(1));
  it('requires name and street', () => expect(validateShipping({ ...ok, firstName: ' ' }).length).toBe(1));
});
