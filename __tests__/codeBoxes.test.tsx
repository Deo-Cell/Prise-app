import { fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { CodeBoxes } from '../src/screens/seuil/CodeBoxes';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { useFocusOnce } from '../src/ui/useSettledFocus';
import { memoryStore } from '../test-utils/memoryStore';

async function mount(onChange = jest.fn()) {
  await render(
    <ThemeProvider store={memoryStore().store}>
      <CodeBoxes value="" onChange={onChange} shakeKey={0} />
    </ThemeProvider>,
  );
  return onChange;
}

describe('CodeBoxes', () => {
  it('le champ couvre les 6 cases, quasi transparent, au-dessus', async () => {
    await mount();
    const input = screen.getByTestId('code-input');
    const style = StyleSheet.flatten(input.props.style);
    expect(style).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.01 });
    expect(input.props.keyboardType).toBe('number-pad');
    expect(input.props.textContentType).toBe('oneTimeCode');
    // Rendu après la rangée de cases ⇒ au-dessus dans l'ordre d'empilement.
    const parent = input.parent!;
    const siblings = parent.children as unknown[];
    expect(siblings[siblings.length - 1]).toBe(input);
  });

  it('collage : ne garde que 6 chiffres', async () => {
    const onChange = await mount();
    await fireEvent.changeText(screen.getByTestId('code-input'), '48 29a16 77');
    expect(onChange).toHaveBeenCalledWith('482916');
  });

  it('aucun autoFocus : le focus est piloté par la feuille (004 FR-001)', async () => {
    await mount();
    expect(screen.getByTestId('code-input').props.autoFocus).toBeFalsy();
  });
});

describe('useFocusOnce', () => {
  const fakeRef = (focused = false) => {
    const focus = jest.fn();
    return { focus, ref: { current: { focus, isFocused: () => focused } as never } };
  };

  it('attend ready puis focalise une seule fois', async () => {
    const { focus, ref } = fakeRef();
    const hook = await renderHook(({ ready }: { ready: boolean }) => useFocusOnce(ref, ready), {
      initialProps: { ready: false },
    });
    expect(focus).not.toHaveBeenCalled();
    await hook.rerender({ ready: true });
    await hook.rerender({ ready: true });
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('ne refocalise pas un champ déjà actif', async () => {
    const { focus, ref } = fakeRef(true);
    await renderHook(() => useFocusOnce(ref, true));
    expect(focus).not.toHaveBeenCalled();
  });
});
