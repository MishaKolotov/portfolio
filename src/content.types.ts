import type { YearMonth } from './lib/months';

export interface Link {
  label: string;
  href: string;
  /** Opens in a new tab: other sites and the CV file. */
  newTab?: boolean;
}

/** A profile of mine on another site, with my name there. */
export interface Profile extends Link {
  handle: string;
}

/** A line of the "in short" panel. `lights` names the months it lights up on the coil. */
export interface Fact {
  title: string;
  text: string;
  href: string;
  lights?: string;
}

export interface Role {
  id: string;
  org: string | Link;
  title: string;
  /** First and last month: they place the job on the coil. */
  from: YearMonth;
  to: YearMonth;
  /** Printed instead of the months when only the years are certain. */
  dates?: string;
  note?: string;
  product?: Link;
  say: string;
  bullets?: string[];
  more?: string[];
  moreLabel?: string;
  tags: string[];
}

export type ProjectId = 'gigamixer' | 'big-s-studio' | 'split-brain' | 'bandcogs' | 'bandcamp-daily';

export interface Project {
  id: ProjectId;
  name: Link;
  state: string;
  /** Not finished yet: the state mark is blue instead of amber. */
  wip?: boolean;
  /** Columns the card takes, out of twelve. */
  width: 5 | 7 | 12;
  text: string;
  bullets: string[];
  more?: string[];
  moreLabel?: string;
  note?: string;
  tags: string[];
  go: Link;
}

export interface SmallProject {
  name: string;
  href?: string;
  text: string;
  state: string;
}

/** A skill. With `href` and `at` it links to the place it was used. */
export interface Skill {
  name: string;
  href?: string;
  at?: string;
}

export interface SkillGroup {
  name: string;
  main: Skill[];
  note?: string;
  more?: string[];
}
