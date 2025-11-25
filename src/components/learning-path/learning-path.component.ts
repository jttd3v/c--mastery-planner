import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../../services/gemini.service';
import { MascotComponent } from '../mascot/mascot.component';
import { CurriculumService } from '../../services/curriculum.service';
import { Topic } from '../../models/curriculum.model';

@Component({
  selector: 'app-learning-path',
  standalone: true,
  templateUrl: './learning-path.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MascotComponent],
})
export class LearningPathComponent {
  private geminiService = inject(GeminiService);
  // The new single source of truth for all curriculum data and state
  curriculumService = inject(CurriculumService);

  learningPlan = signal<string>('');
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // All state is now read directly from the injected service.
  readonly curriculum = this.curriculumService.curriculum;
  readonly prerequisites = this.curriculumService.prerequisites;
  readonly totalXp = this.curriculumService.totalXp;
  readonly currentXp = this.curriculumService.currentXp;
  readonly progressPercentage = this.curriculumService.progressPercentage;
  readonly mascotLevel = this.curriculumService.mascotLevel;

  masterTopic(topicToMaster: Topic): void {
    this.curriculumService.masterTopic(topicToMaster);
  }

  async onGeneratePlanClick(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);
    this.learningPlan.set('');

    const curriculumText = this.curriculum()
      .map(cat => `${cat.name}\n${cat.topics.map(t => `- ${t.name}`).join('\n')}`)
      .join('\n\n');

    try {
      const plan = await this.geminiService.generateLearningPlan(curriculumText);
      this.learningPlan.set(plan);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.isLoading.set(false);
    }
  }
}