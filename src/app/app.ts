import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, inject, signal, ViewChild, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Infinite Scroll Gallery');
  @ViewChild('trigger') trigger!: ElementRef;
  items = signal<any[]>([]); // to store iamge data
  loading = signal(false); // to preven mutliple calls
  page = signal(1); // for tracking pagination

  constructor(
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.loadItems();
    this.setupInfiniteScroll()
  }


  loadItems() {
    if (this.loading() || this.items().length >= 100) return;
    this.loading.set(true);

    this.http.get<any[]>(`https://picsum.photos/v2/list?page=${this.page()}&limit=10`)
      .subscribe({
        next: (photos) => {
          console.log('photos', photos);
          const newItems = photos.map(photo => ({
            id: photo.id,
            title: 'beautiful photo',
            image: `https://picsum.photos/id/${photo.id}/400/300`,
            author: photo.author
          }));

          //update state
          this.items.update(current => [...current, ...newItems]);
          this.page.update(p => p + 1);
          this.loading.set(false);
        },
        error: (err) => {
          console.error("failed to load photos", err);
          this.loading.set(false);
        }
      });

  }

  setupInfiniteScroll() {
    const observer = new IntersectionObserver(
      (entries) => {
        if(entries[0].isIntersecting && !this.loading() && this.items().length < 100){
          this.loadItems();
        }
      },
      {
        threshold: 0,
        rootMargin: '200px'
      }
    );

    setTimeout(() => {
      if(this.trigger.nativeElement){
        observer.observe(this.trigger.nativeElement);
      }
    }, 100);
  }


}
