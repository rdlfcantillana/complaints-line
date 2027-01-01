export type RealtimeTopic =
  | 'complaints'
  | 'responses'
  | 'types'
  | 'notifications'
  | 'none';

export function classifyRealtimeEvent(event: unknown): RealtimeTopic {
  switch (event) {
    case 'complaint.created':
    case 'complaint.updated':
      return 'complaints';
    case 'complaint.response.created':
      return 'responses';
    case 'complaint-type.changed':
      return 'types';
    case 'notification.created':
      return 'notifications';
    default:
      return 'none';
  }
}
