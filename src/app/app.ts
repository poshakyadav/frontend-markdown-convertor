import { Component, signal } from '@angular/core';
import { ConversionResponse, Markdown } from './services/markdown';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('front-markdownConvertor');

  // Default markdown text to guide the user
  markdownInput: string = `# Welcome to Markdown Live!

Type your Markdown on the left, and see the HTML magic on the right.

## Features Supported
- **Bold** and *Italic* text
- \`inline_code()\`
- [Links](https://www.google.com)
- Task lists
  - [x] Write the backend
  - [ ] Create the Angular frontend
- Tables

| Feature    | Status      |
|------------|-------------|
| Headers    | ✅ Complete |
| Code Blocks| ✅ Complete |

\`\`\`typescript
// Code blocks with syntax highlighting!
function sayHello(name: string): void {
  console.log(\`Hello, \${name}!\`);
}
\`\`\`
`;

  // Use signals for reactive state (required for zoneless CD in Angular 20)
  rawHtmlOutput = signal<string>('');
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  constructor(private markdownService: Markdown) {
    console.log('AppComponent initialized');
  }

  // Helper for template debug logging
  consoleLog(message: string): string {
    console.log(message);
    return '';
  }

  convertMarkdown(): void {
    console.log('convertMarkdown called with input:', this.markdownInput);

    if (!this.markdownInput || this.markdownInput.trim() === '') {
      console.log('Input is empty or null');
      this.rawHtmlOutput.set('');
      this.errorMessage.set(null);
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    console.log('Sending API request...');

    this.markdownService
      .convertToHtml(this.markdownInput)
      .pipe(
        finalize(() => {
          console.log('API request finalized');
          this.isLoading.set(false);
        })
      )
      .subscribe({
        next: (response: ConversionResponse) => {
          console.log('API response received:', response);
          this.rawHtmlOutput.set(response.html); // Set signal to trigger CD
          this.errorMessage.set(null);
        },
        error: (err) => {
          console.error('API Error:', err);
          this.errorMessage.set('Failed to convert markdown: ' + err.message);
          this.rawHtmlOutput.set('');
        },
        complete: () => {
          console.log('Observable completed');
        },
      });
  }

  copyToClipboard(): void {
    console.log('copyToClipboard called');
    const html = this.rawHtmlOutput(); // Read signal value
    if (html) {
      navigator.clipboard
        .writeText(html)
        .then(() => {
          console.log('HTML copied to clipboard');
          alert('HTML copied to clipboard!');
        })
        .catch((err) => {
          console.error('Failed to copy:', err);
          alert('Failed to copy: ' + err);
        });
    } else {
      console.log('No HTML to copy');
    }
  }
}
