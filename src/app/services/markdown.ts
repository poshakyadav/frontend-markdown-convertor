import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// Define an interface for the expected API response
export interface ConversionResponse {
  html: string;
}

@Injectable({
  providedIn: 'root',
})
export class Markdown {
  // URL of your Spring Boot backend endpoint
  private apiUrl = 'http://localhost:8080/api/markdown/convertRaw';

  constructor(private http: HttpClient) {}

  /**
   * Sends markdown text to the backend for conversion.
   * @param markdown The raw markdown string.
   * @returns An Observable of the API response.
   */
  convertToHtml(markdown: string): Observable<ConversionResponse> {
    // The backend expects plain text, so we set the headers accordingly.
    const headers = new HttpHeaders({ 'Content-Type': 'text/plain' });

    // POST the raw markdown string in the request body.
    return this.http.post<ConversionResponse>(this.apiUrl, markdown, { headers });
  }
}
