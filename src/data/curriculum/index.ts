import type {
  CurriculumCatalog,
  CurriculumUnit,
  HSKLevel,
  HSKMilestone,
  LessonData,
} from '../../types/curriculum';
import milestonesData from './milestones.json';

const unitModules = import.meta.glob('./units/*.json', { eager: true }) as Record<
  string,
  { default: CurriculumUnit }
>;

const loadedUnits: CurriculumUnit[] = Object.values(unitModules)
  .map((mod) => mod.default)
  .sort((a, b) => a.unitNumber - b.unitNumber);

export const CURRICULUM_CATALOG: CurriculumCatalog = {
  version: '9.0.0',
  units: loadedUnits,
  milestones: milestonesData as HSKMilestone[],
};

export function getAllLessons(): LessonData[] {
  return loadedUnits.flatMap((u) =>
    [...u.lessons].sort((a, b) => a.order - b.order)
  );
}

export function getLessonById(lessonId: string): LessonData | undefined {
  return getAllLessons().find((l) => l.id === lessonId);
}

export function getUnitById(unitId: string): CurriculumUnit | undefined {
  return loadedUnits.find((u) => u.id === unitId);
}

export function getAvailableHSKLevels(): HSKLevel[] {
  const levels = new Set<HSKLevel>();
  for (const unit of loadedUnits) {
    levels.add(unit.hskLevel);
  }
  return Array.from(levels).sort((a, b) => a - b);
}

export function getUnitsByHSKLevel(level: HSKLevel): CurriculumUnit[] {
  return loadedUnits.filter((u) => u.hskLevel === level);
}

export function getLessonsByHSKLevel(level: HSKLevel): LessonData[] {
  return getUnitsByHSKLevel(level).flatMap((u) =>
    [...u.lessons].sort((a, b) => a.order - b.order)
  );
}
