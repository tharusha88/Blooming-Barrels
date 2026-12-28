/** 'gardening_team_member' becomes 'Gardening team member'. */
export const toLabel = (name) => {
  const words = String(name || '').replace(/[_-]+/g, ' ').trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const counts = new Intl.NumberFormat('en-GB');
export const formatCount = (value) => counts.format(Number(value) || 0);
export const countOf = (count, one, many = `${one}s`) => `${formatCount(count)} ${Number(count) === 1 ? one : many}`;

export const fullName = (person) => [person?.first_name, person?.last_name].filter(Boolean).join(' ') || person?.name || person?.email || '';

/** '23 Dec, 14:05', with the year when it is not this one. */
export const formatMoment = (value) => {
  const date = value ? new Date(String(value).replace(' ', 'T')) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleString('en-GB', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
      ...(date.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }),
    })
    : '';
};

export const isFree = (teamMember) => Number(teamMember.is_available) === 1;
