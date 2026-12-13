export interface FuelInfo {
    key: string;
    label: string;
    color: string;
}

export const FUELS: FuelInfo[] = [
    { key: 'wind', label: 'Wiatr', color: 'cyan.5' },
    { key: 'nuclear', label: 'Atom', color: 'violet.6' },
    { key: 'biomass', label: 'Biomasa', color: 'green.7' },
    { key: 'hydro', label: 'Woda', color: 'blue.6' },
    { key: 'solar', label: 'Słońce', color: 'yellow.5' },
    { key: 'gas', label: 'Gaz', color: 'orange.6' },
    { key: 'coal', label: 'Węgiel', color: 'dark.4' },
    { key: 'imports', label: 'Import', color: 'gray.5' },
    { key: 'other', label: 'Inne', color: 'gray.3' },
];