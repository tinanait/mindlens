import type { PersonaConfig } from '@teen-content-guardian/shared';
import { xiaoyue } from './configs/xiaoyue';
import { xiaoyu } from './configs/xiaoyu';
import { xiaoran } from './configs/xiaoran';
import { xiaochen } from './configs/xiaochen';
import { xiaohe } from './configs/xiaohe';

export const personas: PersonaConfig[] = [xiaoyue, xiaoyu, xiaoran, xiaochen, xiaohe];

export const getPersona = (id: string): PersonaConfig | undefined =>
  personas.find((p) => p.id === id);
