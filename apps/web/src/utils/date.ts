import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';

export function timestampToDate(timestamp: Timestamp): Date {
    return timestamp.toDate();
}

export function formatTimestamp(timestamp: Timestamp, formatStr: string): string {
    return format(timestampToDate(timestamp), formatStr);
}

export function compareTimestamps(a: Timestamp, b: Timestamp): number {
    return timestampToDate(a).getTime() - timestampToDate(b).getTime();
}
