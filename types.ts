
export enum Domain {
  Crisis = 'Crisis/Conflict',
  Institutional = 'Institutional Power',
  Economic = 'Economic Levers',
  Media = 'Media/Narrative',
  Symbolic = 'Symbolic Gestures',
  Friction = 'Systemic Friction'
}

export enum ArchetypeId {
  Stabilizer = 'stabilizer',
  Populist = 'populist',
  Technocrat = 'technocrat',
  MoralIdealist = 'moral-idealist',
  MediaDarling = 'media-darling',
  InvisibleOperator = 'invisible-operator',
  DigitalInterface = 'digital-interface'
}

export interface Archetype {
  id: ArchetypeId;
  name: string;
  description: string;
  bonus: string;
  color: string;
}

export interface GameCard {
  id: string;
  name: string;
  domain: Domain;
  effectText: string;
  satiricalPoint: string;
  powerChange: number;
  statChanges: {
    publicTrust?: number;
    mediaFavor?: number;
    economicStability?: number;
  };
}

export interface AlgorithmProfile {
  id: string;
  name: string;
  personality: string;
  directive: string;
  bias: (card: GameCard, player: Player) => number; // Returns multiplier or flat bonus
}

export interface Scenario {
  id: string;
  title: string;
  briefing: string;
  startingModifiers: Partial<Player>;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  turn: number;
  activeAlgorithm: AlgorithmProfile | null;
  activeScenario: Scenario | null;
  logs: string[];
  isGameOver: boolean;
  metaMetrics: {
    compliance: number;
    exploitation: number;
    distortion: number;
  };
}

export interface Player {
  id: string;
  archetype: Archetype;
  powerProximity: number; 
  publicTrust: number;
  mediaFavor: number;
  economicStability: number;
  hand: GameCard[];
}
