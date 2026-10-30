import { render, screen } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { Glass } from '../src/ui/Glass';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { dark, light } from '../src/theme/theme';
import { memoryStore } from '../test-utils/memoryStore';

const renderGlass = (props: React.ComponentProps<typeof Glass>) =>
  render(
    <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
      <Glass {...props}>
        <Text>contenu</Text>
      </Glass>
    </ThemeProvider>,
  );

describe('Glass', () => {
  it('verre fin : flou 40 + gradient from → mid (45 %) → to', async () => {
    await renderGlass({ level: 'thin' });
    expect(await screen.findByText('contenu')).toBeTruthy();
    expect(screen.getByTestId('blur').props.intensity).toBe(40);
    const g = screen.getByTestId('gradient');
    expect(g.props.locations).toEqual([0, 0.45, 1]);
    expect(g.props.colors).toEqual([dark.glass.from, dark.glass.mid, dark.glass.to]);
  });

  it('verre épais : flou 70 + aplat sheet, sans gradient', async () => {
    await renderGlass({ level: 'thick' });
    await screen.findByText('contenu');
    expect(screen.getByTestId('blur').props.intensity).toBe(70);
    expect(screen.queryByTestId('gradient')).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId('glass-fill').props.style).backgroundColor).toBe(dark.sheet);
  });

  it('sans liseré blanc au sommet, contour hairline cardBorder (005)', async () => {
    await renderGlass({ radius: 40 });
    await screen.findByText('contenu');
    expect(screen.queryByTestId('glass-specular')).toBeNull();
    const box = StyleSheet.flatten(screen.getByTestId('glass').props.style);
    expect(box).toMatchObject({ borderWidth: StyleSheet.hairlineWidth, borderColor: dark.cardBorder, borderRadius: 40 });
    expect(dark.cardBorder).toBe('rgba(255,255,255,0.08)');
  });

  it('thème clair : contour discret du thème clair', async () => {
    await render(
      <ThemeProvider store={memoryStore({ theme: 'light' }).store}>
        <Glass>
          <Text>contenu</Text>
        </Glass>
      </ThemeProvider>,
    );
    await screen.findByText('contenu');
    expect(StyleSheet.flatten(screen.getByTestId('glass').props.style).borderColor).toBe(light.cardBorder);
  });
});
