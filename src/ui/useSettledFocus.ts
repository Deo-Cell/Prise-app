import { useEffect, useRef, useState, type RefObject } from 'react';
import type { TextInputInstance } from 'react-native';
import { useNavigation, type ParamListBase } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { createFocusGate } from '../features/input/focusGate';
import { useTheme } from '../theme/ThemeProvider';

// Vrai une fois la feuille posée (fin de la transition d'entrée) ; filet de sécurité si l'événement ne vient pas.
export function useSheetSettled(): boolean {
  const t = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const sub = navigation.addListener('transitionEnd', (e) => {
      if (!e.data.closing) setSettled(true);
    });
    const id = setTimeout(() => setSettled(true), t.motion.durations.sheet * 2);
    return () => {
      sub();
      clearTimeout(id);
    };
  }, [navigation, t.motion.durations.sheet]);

  return settled;
}

// Un seul focus par apparition du champ, quand il est prêt (research R5) — remplace autoFocus.
export function useFocusOnce(ref: RefObject<TextInputInstance | null>, ready: boolean) {
  const gate = useRef(createFocusGate());

  useEffect(() => {
    const input = ref.current;
    if (input && gate.current.shouldFocus({ ready, focused: input.isFocused() })) input.focus();
  }, [ref, ready]);
}
