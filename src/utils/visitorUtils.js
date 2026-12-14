export function getVisitorId() {
  const key = 'kt_visitor_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `visitor_${crypto.randomUUID().slice(0, 8)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function getSessionId() {
  const key = 'kt_session_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `session_${crypto.randomUUID().slice(0, 8)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

export function getDeviceType() {
  const width = window.innerWidth;
  if (width < 768) return 'Mobile';
  if (width < 1024) return 'Tablet';
  return 'Desktop';
}

export function createEventId() {
  return crypto.randomUUID();
}
