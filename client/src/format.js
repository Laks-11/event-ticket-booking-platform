export const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
export const when = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
export const hasStarted = (iso) => new Date(iso) <= new Date();
export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

// <input type="datetime-local"> wants local time without a zone.
export const toLocalInput = (iso) => {
  const date = new Date(iso);
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
