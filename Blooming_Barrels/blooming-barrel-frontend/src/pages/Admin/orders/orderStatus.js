/** Where an order can be, in the order it moves through them. The backend knows the same names. */
export const STATUSES = [
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];
export const labelOf = (status) => STATUSES.find(({ key }) => key === status)?.label || status;
