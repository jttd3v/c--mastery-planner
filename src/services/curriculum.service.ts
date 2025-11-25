import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CurriculumCategory, CurriculumDefinition, Topic } from '../models/curriculum.model';
import { catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CurriculumService {
  // FIX: Explicitly type `http` as `HttpClient` to resolve type inference issue.
  private http: HttpClient = inject(HttpClient);
  private readonly storageKey = 'csharp-mastery-progress';

  // Raw data from JSON
  private curriculumDef = signal<CurriculumDefinition>({ prerequisites: [], categories: [] });

  // User's state (which topics have been completed)
  private completedTopicNames = signal<Set<string>>(new Set());

  // Public Signals for the UI
  public readonly prerequisites = computed(() => this.curriculumDef().prerequisites);

  public readonly curriculum = computed<CurriculumCategory[]>(() => {
    const defs = this.curriculumDef().categories;
    const completed = this.completedTopicNames();
    // Merge the static curriculum definition with the dynamic user state
    return defs.map(category => ({
      ...category,
      topics: category.topics.map(topicDef => ({
        ...topicDef,
        completed: completed.has(topicDef.name),
      })),
    }));
  });
  
  readonly totalXp = computed(() =>
    this.curriculum().reduce((acc, cat) => acc + cat.topics.reduce((tAcc, topic) => tAcc + topic.xp, 0), 0)
  );

  readonly totalExercises = computed(() =>
    this.curriculum().reduce((acc, cat) => acc + cat.topics.reduce((tAcc, topic) => tAcc + topic.exercises, 0), 0)
  );

  readonly currentXp = computed(() =>
    this.curriculum().reduce((acc, cat) =>
      acc + cat.topics
        .filter(t => t.completed)
        .reduce((tAcc, topic) => tAcc + topic.xp, 0),
      0)
  );

  readonly progressPercentage = computed(() => {
    const total = this.totalXp();
    return total > 0 ? (this.currentXp() / total) * 100 : 0;
  });

  readonly mascotLevel = computed(() => {
    const xp = this.currentXp();
    if (xp < 500) return 1;
    if (xp < 1500) return 2;
    if (xp < 3000) return 3;
    if (xp < 5000) return 4;
    return 5;
  });

  constructor() {
    this.loadInitialData();
    this.loadProgress();
  }

  masterTopic(topicToMaster: Topic): void {
    if (this.completedTopicNames().has(topicToMaster.name)) {
      return; // Already mastered, do nothing.
    }
    this.completedTopicNames.update(currentSet => {
      currentSet.add(topicToMaster.name);
      return new Set(currentSet); // Return a new set to ensure signal change detection
    });
    this.saveProgress();
  }

  private loadInitialData(): void {
    this.http.get<CurriculumDefinition>('src/assets/curriculum.json')
      .pipe(
        catchError(err => {
          console.error('Failed to load curriculum data', err);
          return of({ prerequisites: ['Failed to load prerequisites.'], categories: [] });
        })
      )
      .subscribe(data => this.curriculumDef.set(data));
  }

  private loadProgress(): void {
    try {
      const savedProgress = localStorage.getItem(this.storageKey);
      if (savedProgress) {
        const completedNames = JSON.parse(savedProgress) as string[];
        this.completedTopicNames.set(new Set(completedNames));
      }
    } catch (e) {
      console.error('Failed to load progress from localStorage', e);
      // Clear corrupted data if parsing fails
      localStorage.removeItem(this.storageKey);
    }
  }

  private saveProgress(): void {
    try {
      const completedNames = Array.from(this.completedTopicNames());
      localStorage.setItem(this.storageKey, JSON.stringify(completedNames));
    } catch (e) {
      console.error('Failed to save progress to localStorage', e);
    }
  }
}
