const DAY_LABELS = ['Dziś', 'Jutro', 'Pojutrze'];

export function dayLabel(index: number): string {
    return DAY_LABELS[index] ?? '';
}

export function formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('pl-PL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
}

export function formatDateTime(isoDateTime: string): string {
    return new Date(isoDateTime).toLocaleString('pl-PL', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}