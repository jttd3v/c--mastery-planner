import { ChangeDetectionStrategy, Component, computed, input, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { CaptionService } from '../../services/captions.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-mascot',
  standalone: true,
  templateUrl: './mascot.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MascotComponent implements OnInit, OnDestroy {
  level = input.required<number>();
  xp = input.required<number>();

  private captionService = inject(CaptionService);
  private captions: string[] = [];
  private intervalId: any;
  private captionsSub!: Subscription;

  // State for bubble visibility and message
  currentMessage = signal<string>("Let's get started on our journey!");
  bubbleVisible = signal<boolean>(true); // Start visible

  readonly levelTitle = computed(() => {
    switch (this.level()) {
      case 1: return 'Code Sprout';
      case 2: return 'Syntax Seeker';
      case 3: return 'Logic Lancer';
      case 4: return 'Architecture Ace';
      case 5: return '.NET Knight';
      default: return 'Learner';
    }
  });

  ngOnInit(): void {
    this.captionsSub = this.captionService.getCaptions().subscribe(captions => {
      this.captions = captions;
      // Set an initial message once the captions are loaded
      this.setRandomMessage();
    });

    // This timer will toggle the bubble visibility every minute.
    this.intervalId = setInterval(() => {
      this.bubbleVisible.update(visible => {
        const newVisibility = !visible;
        // If the bubble is about to become visible, set a new message.
        if (newVisibility) {
          this.setRandomMessage();
        }
        return newVisibility;
      });
    }, 60000); // 1 minute = 60,000 milliseconds
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    if (this.captionsSub) {
      this.captionsSub.unsubscribe();
    }
  }

  private setRandomMessage(): void {
    if (this.captions.length > 0) {
      const randomIndex = Math.floor(Math.random() * this.captions.length);
      this.currentMessage.set(this.captions[randomIndex]);
    }
  }
}