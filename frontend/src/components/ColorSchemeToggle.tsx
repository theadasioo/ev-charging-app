import { ActionIcon, Tooltip, useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';

export function ColorSchemeToggle() {
    const { setColorScheme } = useMantineColorScheme();
    const computedColorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
    const isDark = computedColorScheme === 'dark';

    return (
        <Tooltip label={isDark ? 'Włącz tryb jasny' : 'Włącz tryb ciemny'}>
            <ActionIcon
                variant="default"
                size="lg"
                aria-label="Przełącz tryb jasny lub ciemny"
                onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
            >
                {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
            </ActionIcon>
        </Tooltip>
    );
}