const DAY_LABELS = ['Dziś', 'Jutro', 'Pojutrze'];

export function dayLabel(index: number): string {
    return DAY_LABELS[index] ?? '';
}

function yearIfDifferent(date: Date): { year?: 'numeric' } {
    const isCurrentYear = date.getFullYear() === new Date().getFullYear();
    return isCurrentYear ? {} : { year: 'numeric' };
}

export function formatDate(isoDate: string): string {
    const date = new Date(isoDate);
    return date.toLocaleDateString('pl-PL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        ...yearIfDifferent(date),
    });
}

export function formatDateTime(isoDateTime: string): string {
    const date = new Date(isoDateTime);
    return date.toLocaleString('pl-PL', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        ...yearIfDifferent(date),
        hour: '2-digit',
        minute: '2-digit',
    });
}