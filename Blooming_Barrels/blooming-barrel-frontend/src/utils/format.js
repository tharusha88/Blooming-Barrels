const rupees = new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatPrice = (value) => `Rs ${rupees.format(Number(value) || 0)}`;

export const formatDate = (value) => {
  const date = value ? new Date(String(value).replace(' ', 'T')) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
};
