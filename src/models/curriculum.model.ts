// Data model representing the structure in curriculum.json (raw data)
export interface TopicDefinition {
  name: string;
  xp: number;
  exercises: number;
  tooltip: string;
  masteryBenefit: string;
}

export interface CurriculumCategoryDefinition {
  name: string;
  icon: string; // Icon identifier, e.g., 'fundamentals'
  topics: TopicDefinition[];
  tooltip: string;
}

export interface CurriculumDefinition {
  prerequisites: string[];
  categories: CurriculumCategoryDefinition[];
}


// View model representing the data shape used by components (includes user state)
export interface Topic extends TopicDefinition {
  completed: boolean;
}

export interface CurriculumCategory {
  name: string;
  icon: string;
  topics: Topic[];
  tooltip: string;
}
