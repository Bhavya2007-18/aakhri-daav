import type { PersonalityId } from '../types';

export interface PersonalityProfile {
  id: PersonalityId;
  name: string;
  tagline: string;
  riskBias: number; // >0 takes riskier shots, <0 plays safer
  bluffChance: number;
  defensiveBias: number;
  lines: {
    intro: string;
    dealerHitPlayer: string;
    playerHitDealer: string;
    bluffLines: readonly string[];
    laugh: string;
    angry: string;
    win: string;
    lose: string;
  };
}

export const PERSONALITIES: Record<PersonalityId, PersonalityProfile> = {
  gambler: {
    id: 'gambler',
    name: 'THE GAMBLER',
    tagline: 'Takes reckless odds for the thrill.',
    riskBias: 0.2,
    bluffChance: 0.25,
    defensiveBias: -0.2,
    lines: {
      intro: 'Double or nothing, friend. Let the chamber decide.',
      dealerHitPlayer: 'Ha! Lady Luck always collects her cut.',
      playerHitDealer: 'Good shot... raises the stakes, doesn’t it?',
      bluffLines: [
        'I’d bet my ring that next one’s a blank.',
        'Go on—pull it on yourself. Feel lucky?',
      ],
      laugh: 'Heh... you fell right into the wager.',
      angry: 'Tch. Rigged chamber...',
      win: 'The house never folds.',
      lose: 'Hah... you actually beat the odds.',
    },
  },
  detective: {
    id: 'detective',
    name: 'THE DETECTIVE',
    tagline: 'Counts every shell and tracks patterns.',
    riskBias: -0.05,
    bluffChance: 0.1,
    defensiveBias: 0.15,
    lines: {
      intro: 'Four shells. Simple arithmetic. Don’t blink.',
      dealerHitPlayer: 'The math was never in your favor.',
      playerHitDealer: 'Interesting. You’re learning the count.',
      bluffLines: [
        'Probability says you shouldn’t hesitate.',
        'I already know what’s sitting in the breech.',
      ],
      laugh: 'Predictable to the last decimal.',
      angry: 'An anomaly. Won’t happen again.',
      win: 'Case closed.',
      lose: 'My calculations... missed one variable.',
    },
  },
  psychopath: {
    id: 'psychopath',
    name: 'THE PSYCHOPATH',
    tagline: 'Erratic, violent, and unreadable.',
    riskBias: 0.35,
    bluffChance: 0.35,
    defensiveBias: -0.35,
    lines: {
      intro: 'Let’s hear the hammer drop. Again and again.',
      dealerHitPlayer: 'Hahaha! Look at you flinch!',
      playerHitDealer: 'Oh, that stung! Do it again!',
      bluffLines: [
        'Live? Blank? Who cares—pull it!',
        'I swapped them when you blinked. Maybe.',
      ],
      laugh: 'HAHAHA! Too easy!',
      angry: 'You’ll bleed for that!',
      win: 'Quiet now. All quiet.',
      lose: 'Heh... what a rush...',
    },
  },
  manipulator: {
    id: 'manipulator',
    name: 'THE MANIPULATOR',
    tagline: 'Masks his stash and feeds false tells.',
    riskBias: 0.05,
    bluffChance: 0.65,
    defensiveBias: 0.1,
    lines: {
      intro: 'Believe what you see on the wood. If you dare.',
      dealerHitPlayer: 'You trusted the wrong tell.',
      playerHitDealer: 'Clever. Someone’s been paying attention.',
      bluffLines: [
        'That next shell is harmless. I checked.',
        'My tray? Just harmless trinkets.',
        'Aim at me—if you think I’m bluffing.',
      ],
      laugh: 'Heh... hook, line, and trigger.',
      angry: 'Stop peeking behind the curtain!',
      win: 'Every lie spent wisely.',
      lose: 'You saw through the smoke...',
    },
  },
  veteran: {
    id: 'veteran',
    name: 'THE VETERAN',
    tagline: 'Disciplined, patient, and unforgiving.',
    riskBias: -0.1,
    bluffChance: 0.15,
    defensiveBias: 0.25,
    lines: {
      intro: 'Keep your hands steady. Hesitation kills.',
      dealerHitPlayer: 'Clean trigger discipline.',
      playerHitDealer: 'Solid hit. Respect.',
      bluffLines: [
        'You’re telegraphing your next move.',
        'Don’t waste steel on guesswork.',
      ],
      laugh: 'Patience wins long nights.',
      angry: 'Sloppy of me. Focus.',
      win: 'Survived worse nights than this.',
      lose: 'You earned the table, kid.',
    },
  },
  coward: {
    id: 'coward',
    name: 'THE COWARD',
    tagline: 'Hoards shields, heals, and stalls turns.',
    riskBias: -0.35,
    bluffChance: 0.2,
    defensiveBias: 0.55,
    lines: {
      intro: 'N-no sudden moves... let’s keep this civil.',
      dealerHitPlayer: 'Phew... better you than me!',
      playerHitDealer: 'Gah! Stay back—stay away from me!',
      bluffLines: [
        'Please, it’s definitely a blank—don’t shoot!',
        'I’m out of tricks, I swear!',
      ],
      laugh: 'Oh thank god... it worked!',
      angry: 'Stop! Why won’t you miss?!',
      win: 'I... I actually made it out...',
      lose: 'No... not like this...',
    },
  },
};

const PERSONALITY_IDS: readonly PersonalityId[] = [
  'gambler',
  'detective',
  'psychopath',
  'manipulator',
  'veteran',
  'coward',
];

export function pickRandomPersonality(): PersonalityId {
  return PERSONALITY_IDS[Math.floor(Math.random() * PERSONALITY_IDS.length)];
}
