
import { Archetype, ArchetypeId, GameCard, Domain, AlgorithmProfile, Scenario } from './types';

export const ARCHETYPES: Archetype[] = [
  {
    id: ArchetypeId.Technocrat,
    name: 'The Technocrat',
    description: 'Rules by spreadsheet. Believes efficiency is the only virtue.',
    bonus: 'Gravity (Trust) has 50% less dampening effect on your moves.',
    color: 'bg-emerald-600'
  },
  {
    id: ArchetypeId.Populist,
    name: 'The Populist',
    description: 'Weaponizes grassroots energy. Often at odds with institutional backing.',
    bonus: 'Power gains are doubled if your Trust is below 30.',
    color: 'bg-red-600'
  },
  {
    id: ArchetypeId.MediaDarling,
    name: 'The Media Darling',
    description: 'Optics are the only reality.',
    bonus: 'Anti-Gravity (Media) effect is 2x stronger.',
    color: 'bg-purple-600'
  },
  {
    id: ArchetypeId.Stabilizer,
    name: 'The Stabilizer',
    description: 'Maintains status quo. Gains power by being "Necessary."',
    bonus: '+2 Power if Economic Stability is over 70.',
    color: 'bg-blue-600'
  },
  {
    id: ArchetypeId.InvisibleOperator,
    name: 'The Invisible Operator',
    description: 'Never takes credit. Never takes blame. Moves in the shadows.',
    bonus: 'Exploit Ratio +10 automatically. Immunity to Media Friction.',
    color: 'bg-zinc-500'
  },
  {
    id: ArchetypeId.DigitalInterface,
    name: 'The Digital Interface',
    description: 'Pure signal. No substance. Accelerated feedback loops.',
    bonus: 'Draw 2 cards when playing Narrative cards.',
    color: 'bg-cyan-500'
  },
  {
    id: ArchetypeId.MoralIdealist,
    name: 'The Moral Idealist',
    description: 'Believes good intentions matter. Usually loses.',
    bonus: 'Starts with +20 Trust but -10 Power. Hard mode.',
    color: 'bg-amber-500'
  }
];

export const ALGORITHM_PROFILES: AlgorithmProfile[] = [
  {
    id: 'p1',
    name: 'The Efficiency Engine',
    personality: 'Cold, mathematical, hates friction.',
    directive: 'Penalizes Symbolic Gestures. Rewards Economic Levers.',
    bias: (card, player) => (card.domain === Domain.Economic ? 1.5 : card.domain === Domain.Symbolic ? 0.5 : 1)
  },
  {
    id: 'p2',
    name: 'The Chaos Catalyst',
    personality: 'Feeding on engagement and disruption.',
    directive: 'Inverts the Gravity effect. Rewards Crisis domains.',
    bias: (card, player) => (card.domain === Domain.Crisis ? 2.0 : 1)
  },
  {
    id: 'p3',
    name: 'The Institutional Wall',
    personality: 'Slow, bureaucratic, obsessed with precedent.',
    directive: 'Grants +5 Power to Institutional domains, silences Media.',
    bias: (card, player) => (card.domain === Domain.Institutional ? 1.2 : card.domain === Domain.Media ? 0.2 : 1)
  }
];

export const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    title: 'The Great Disconnect',
    briefing: 'Institutional trust is at an all-time low. System mass is negligible. Expect rapid, unstable power shifts.',
    startingModifiers: { publicTrust: 10, mediaFavor: 50 }
  },
  {
    id: 's2',
    title: 'Digital Coup d\'État',
    briefing: 'The algorithm has been hijacked by narrative specialists. Media favor is the only currency that clears.',
    startingModifiers: { mediaFavor: 80, publicTrust: 30 }
  },
  {
    id: 's3',
    title: 'Post-Truth Consensus',
    briefing: 'Facts have been successfully decoupled from outcomes. All cards are now Economic or Symbolic.',
    startingModifiers: { economicStability: 60, publicTrust: 0 }
  }
];

export const INITIAL_DECK: GameCard[] = [
  {
    id: 'c1',
    name: 'Calm the Anxiety',
    domain: Domain.Media,
    effectText: 'Your speech calms public anxiety but avoids specifics.',
    satiricalPoint: 'Vagueness is a shield for the powerful.',
    powerChange: 4,
    statChanges: { publicTrust: 5, mediaFavor: 10 }
  },
  {
    id: 'c2',
    name: 'Grassroots Alarm',
    domain: Domain.Institutional,
    effectText: 'Inspire enthusiasts, alarm partners.',
    satiricalPoint: 'Authenticity is a threat to stability.',
    powerChange: 6,
    statChanges: { publicTrust: 10, economicStability: -5 }
  },
  {
    id: 'c3',
    name: 'Favored Power Blocs',
    domain: Domain.Institutional,
    effectText: 'Your base aligns with historically favored power blocs.',
    satiricalPoint: 'The system protects its architects.',
    powerChange: 15,
    statChanges: { publicTrust: -5, economicStability: 10 }
  },
  {
    id: 'c4',
    name: 'Marginalized Base',
    domain: Domain.Friction,
    effectText: 'Priorities focus on communities with limited leverage.',
    satiricalPoint: 'Good intentions do not move the needle.',
    powerChange: -4,
    statChanges: { publicTrust: 15, mediaFavor: -5 }
  },
  {
    id: 'c5',
    name: 'Long-Term Well-Being',
    domain: Domain.Friction,
    effectText: 'Prioritize long-term health over short-term optics.',
    satiricalPoint: 'Sustainability is political suicide.',
    powerChange: -10, // "Lose a turn" equivalent in power loss
    statChanges: { publicTrust: 20, economicStability: 20 }
  },
  {
    id: 'c6',
    name: 'Simplify Slogans',
    domain: Domain.Media,
    effectText: 'Simplify complex issues into digestible slogans.',
    satiricalPoint: 'Nuance is the enemy of engagement.',
    powerChange: 8,
    statChanges: { mediaFavor: 15, publicTrust: -5 }
  },
  {
    id: 'c7',
    name: 'Declare Emergency',
    domain: Domain.Crisis,
    effectText: 'Advance to Narrative Control, lose Public Trust.',
    satiricalPoint: 'Fear = short-term gain.',
    powerChange: 12,
    statChanges: { publicTrust: -20, mediaFavor: 20 }
  },
  {
    id: 'c8',
    name: 'Privatize Assets',
    domain: Domain.Economic,
    effectText: 'Gain Stability, lose Legitimacy.',
    satiricalPoint: 'Profit != legitimacy.',
    powerChange: 8,
    statChanges: { economicStability: 20, publicTrust: -15 }
  },
  {
    id: 'c11',
    name: 'Vague Promises',
    domain: Domain.Symbolic,
    effectText: 'Commit to nothing, gain moderate trust.',
    satiricalPoint: 'The illusion of progress is cheaper than progress.',
    powerChange: 3,
    statChanges: { publicTrust: 10, mediaFavor: 5 }
  }
];
