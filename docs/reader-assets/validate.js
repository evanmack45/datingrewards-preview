// Field rules shared by the Worker and the reader's form. Plain JS so bun test can import it.
export const limits = { habitMin: 10, textMax: 1000, initialsMax: 4 };

const clean = value => (typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : '');

/**
 * Check one submission. Returns { ok: true, value } or { ok: false, errors }.
 * A filled honeypot returns { ok: true, spam: true } so bots get no signal; the caller stores nothing.
 */
export function validateSubmission(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, errors: ['body'] };
  if (clean(body.website)) return { ok: true, spam: true };
  const errors = [];
  const habit = clean(body.habit);
  const moment = clean(body.moment);
  if (habit.length < limits.habitMin || habit.length > limits.textMax) errors.push('habit');
  if (moment.length > limits.textMax) errors.push('moment');
  let credit = 'anonymous';
  if (body.credit === 'initials') {
    credit = clean(body.initials).replace(/\s+/g, '');
    if (!credit || credit.length > limits.initialsMax || !/^[\p{L}.]+$/u.test(credit)) errors.push('initials');
  } else if (body.credit !== 'anonymous') errors.push('credit');
  if (body.consent !== true) errors.push('consent');
  return errors.length ? { ok: false, errors } : { ok: true, value: { habit, moment, credit } };
}
