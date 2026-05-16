import dayjs from 'dayjs';

export function formatDateTime(value) {
  return dayjs(value).format('DD MMM YYYY, HH:mm');
}

export function formatDate(value) {
  return dayjs(value).format('DD MMM YYYY');
}

export function formatPrice(value) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(Number(value));
}

export function toDatetimeLocal(value) {
  return dayjs(value).format('YYYY-MM-DDTHH:mm');
}

export function fromDatetimeLocal(value) {
  return dayjs(value).format('YYYY-MM-DDTHH:mm:ss');
}
