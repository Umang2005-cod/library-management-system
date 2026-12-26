import axios from 'axios';

const formatRelativeTime = (dateValue) => {
  if (!dateValue) return 'Recently';

  const timestamp = new Date(dateValue).getTime();
  if (Number.isNaN(timestamp)) return 'Recently';

  const diffInMinutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes} min ago`;

  const diffInHours = Math.round(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;

  const diffInDays = Math.round(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;

  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const normalizeTransaction = (transaction) => {
  if (!transaction || typeof transaction !== 'object') return transaction;

  const book = transaction.book || transaction.bookId || null;
  const member = transaction.member || transaction.userId || null;

  const normalized = {
    ...transaction,
    book,
    member,
    bookTitle: transaction.bookTitle || book?.title || 'Unknown book',
    memberName: transaction.memberName || member?.name || 'Unknown member',
    amount: transaction.amount ?? transaction.fineAmount ?? 0,
    fineAmount: transaction.fineAmount ?? transaction.amount ?? 0,
    type: transaction.type || (transaction.status === 'returned' || transaction.returnDate ? 'return' : 'issue'),
    timeAgo: transaction.timeAgo || formatRelativeTime(transaction.updatedAt || transaction.returnDate || transaction.issueDate)
  };

  if (normalized.fineAmount > 0) {
    normalized.status = transaction.status || (transaction.finePaid ? 'paid' : 'unpaid');
    if (normalized.status === 'active' || normalized.status === 'returned') {
      normalized.status = transaction.finePaid ? 'paid' : 'unpaid';
    }
  } else if (!normalized.status) {
    normalized.status = transaction.returnDate ? 'returned' : 'active';
  }

  normalized.finePaid = transaction.finePaid ?? normalized.status === 'paid';
  normalized.bookTitle = normalized.bookTitle || normalized.book?.title || 'Unknown book';
  normalized.memberName = normalized.memberName || normalized.member?.name || 'Unknown member';

  return normalized;
};

const normalizePayload = (payload) => {
  if (Array.isArray(payload)) {
    return payload.map(normalizeTransaction);
  }

  if (payload && typeof payload === 'object') {
    if (payload.bookId || payload.userId || payload.book || payload.member || payload.fineAmount !== undefined || payload.updatedAt) {
      return normalizeTransaction(payload);
    }

    Object.keys(payload).forEach((key) => {
      if (Array.isArray(payload[key])) {
        payload[key] = payload[key].map(normalizeTransaction);
      } else if (payload[key] && typeof payload[key] === 'object') {
        payload[key] = normalizePayload(payload[key]);
      }
    });
  }

  return payload;
};

const api = axios.create({
  baseURL: '/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

api.interceptors.response.use((response) => {
  if (response.data && typeof response.data === 'object' && 'success' in response.data) {
    response.data.data = normalizePayload(response.data.data);
  }
  return response;
}, (error) => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('lms_token');
    window.location.href = '/login';
  }
  return Promise.reject(error);
});

export default api;
