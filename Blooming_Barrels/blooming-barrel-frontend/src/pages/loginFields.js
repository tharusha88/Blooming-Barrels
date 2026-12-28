const needed = (message) => (value) => (value?.trim() ? '' : message);

const ageOn = (birthday, day = new Date()) => {
  const born = new Date(`${birthday}T00:00:00`);
  const hadBirthday = day.getMonth() > born.getMonth() || (day.getMonth() === born.getMonth() && day.getDate() >= born.getDate());
  return day.getFullYear() - born.getFullYear() - (hadBirthday ? 0 : 1);
};

const email = {
  name: 'email', label: 'Email', type: 'email', autoComplete: 'email',
  check: (value) => (/^\S+@\S+\.\S+$/.test(value?.trim() || '') ? '' : 'Enter an email address like name@example.com.'),
};

export const SIGN_IN_FIELDS = [
  email,
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password', check: needed('Enter your password.') },
];

export const SIGN_UP_FIELDS = [
  { name: 'firstName', label: 'First name', autoComplete: 'given-name', half: true, check: needed('Enter your first name.') },
  { name: 'lastName', label: 'Last name', autoComplete: 'family-name', half: true, check: needed('Enter your last name.') },
  email,
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', half: true, check: (value) => (/^\d{10}$/.test((value || '').replace(/\D/g, '')) ? '' : 'Enter a 10-digit phone number.') },
  {
    name: 'dob', label: 'Date of birth', type: 'date', autoComplete: 'bday', half: true,
    check: (value) => (!value ? 'Enter your date of birth.' : ageOn(value) < 13 ? 'You need to be 13 or older to sign up.' : ''),
  },
  { name: 'address', label: 'Address', rows: 2, autoComplete: 'street-address', check: needed('Enter your address.') },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', half: true, check: (value) => ((value || '').length >= 6 ? '' : 'Use at least 6 characters.') },
  { name: 'confirmPassword', label: 'Repeat password', type: 'password', autoComplete: 'new-password', half: true, check: (value, form) => (value && value === form.password ? '' : 'The two passwords do not match.') },
];

export const findErrors = (fields, form) =>
  Object.fromEntries(fields.map(({ name, check }) => [name, check(form[name], form)]).filter(([, message]) => message));
