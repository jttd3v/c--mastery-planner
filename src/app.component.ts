import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LearningPathComponent } from './components/learning-path/learning-path.component';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LearningPathComponent],
})
export class AppComponent {}