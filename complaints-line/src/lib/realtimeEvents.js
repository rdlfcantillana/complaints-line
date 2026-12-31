export function classifyRealtimeEvent(event) {
  switch (event) {
    case 'complaint.created':
    case 'complaint.updated':
      return 'complaints';
    case 'complaint.response.created':
      return 'responses';
    case 'complaint-type.changed':
      return 'types';
    default:
      return 'none';
  }
}
