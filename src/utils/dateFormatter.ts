// Blog and project dates are calendar days without a local time. Always use
// the same day on both the build machine and the visitor's device.
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatDate(dateString: string) {
  return longDate.format(new Date(dateString));
}

export function formatDateShort(dateString: string) {
  return shortDate.format(new Date(dateString));
}
