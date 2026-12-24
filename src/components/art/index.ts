import type { ComponentType } from 'react';
import type { ProjectId } from '../../content.types';
import { Faders } from './Faders';
import { Partition } from './Partition';
import { Sleeves } from './Sleeves';
import { SongFolders } from './SongFolders';
import { Waveform } from './Waveform';

/** One picture per project. Each one plays a small scene under the pointer, the motion is in globals.css. */
export const PICTURES: Record<ProjectId, ComponentType> = {
  gigamixer: Faders,
  'big-s-studio': Waveform,
  'split-brain': Partition,
  bandcogs: SongFolders,
  'bandcamp-daily': Sleeves,
};
