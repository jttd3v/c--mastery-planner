import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CaptionService {
  // FIX: Explicitly type `http` as `HttpClient` to resolve type inference issue.
  private http: HttpClient = inject(HttpClient);
  private captions$: Observable<string[]>;

  constructor() {
    // Fetch the captions and use shareReplay to cache the result and prevent multiple HTTP requests.
    this.captions$ = this.http.get<string[]>('src/assets/captions.json').pipe(
      shareReplay(1)
    );
  }

  getCaptions(): Observable<string[]> {
    return this.captions$;
  }
}
