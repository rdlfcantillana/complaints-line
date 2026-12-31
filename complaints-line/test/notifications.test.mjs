import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countUnreadNotifications,
  notifyNotificationsChanged,
  subscribeNotificationsChanged,
} from '../src/lib/notifications.js';
import {
  extractUnreadCount,
  unwrapNotificationResponse,
} from '../src/api/notifications.js';

test('countUnreadNotifications cuenta solo los elementos con read === false', () => {
  assert.equal(
    countUnreadNotifications([
      { id: '1', read: false },
      { id: '2', read: true },
      { id: '3', read: false },
      { id: '4' },
    ]),
    2,
  );
  assert.equal(countUnreadNotifications([]), 0);
  assert.equal(countUnreadNotifications(null), 0);
});

test('unwrapNotificationResponse desarrolla el sobre actual y el doble sobre', () => {
  const notification = {
    id: 'n1',
    message: 'Tu queja fue respondida',
    read: true,
    complaintId: 'c1',
    createdAt: '2026-12-31T10:00:00.000Z',
  };
  assert.deepEqual(
    unwrapNotificationResponse({
      success: true,
      message: 'Operación realizada correctamente',
      data: notification,
    }),
    notification,
  );
  assert.deepEqual(
    unwrapNotificationResponse({
      data: { success: true, message: 'ok', data: notification },
    }),
    notification,
  );
  assert.equal(unwrapNotificationResponse(null), null);
  assert.equal(unwrapNotificationResponse({ data: null }), null);
});

test('extractUnreadCount desarrolla data.count de forma defensiva', () => {
  assert.equal(
    extractUnreadCount({ success: true, message: 'ok', data: { count: 4 } }),
    4
  );
  assert.equal(
    extractUnreadCount({ success: true, message: 'ok', data: { count: '2' } }),
    2
  );
  assert.equal(extractUnreadCount({ data: { count: 0 } }), 0);
  assert.equal(extractUnreadCount({ data: { count: -3 } }), 0);
  assert.equal(extractUnreadCount({ data: {} }), 0);
  assert.equal(extractUnreadCount(null), 0);
  assert.equal(extractUnreadCount({ data: null }), 0);
});

test('subscribeNotificationsChanged notifica y permite desuscribirse', () => {
  let calls = 0;
  const unsubscribe = subscribeNotificationsChanged(() => {
    calls += 1;
  });
  notifyNotificationsChanged();
  assert.equal(calls, 1);
  unsubscribe();
  notifyNotificationsChanged();
  assert.equal(calls, 1);
});
