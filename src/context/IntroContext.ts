import { createContext, useContext } from 'react';

/**
 * False while the intro doors are closed. Entrance animations wait for this,
 * otherwise they would play out unseen behind the intro.
 */
export const IntroRevealedContext = createContext(true);

export const useIntroRevealed = () => useContext(IntroRevealedContext);
