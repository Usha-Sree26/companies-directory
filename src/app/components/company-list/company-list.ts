import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { signal, computed, effect } from '@angular/core';

interface Company {
  id: number;
  name: string;
  location: string;
  industry: string;
  employees?: number;
  website?: string;
}

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './company-list.html',
  styleUrls: ['./company-list.scss'],
})
export class CompanyList {
  // expose Math to the template (template type-checker can't access globals)
  readonly Math = Math;
  // Signals for zoneless change detection
  loading = signal(true);
  error = signal<string | null>(null);

  companies = signal<Company[]>([]);

  // filters as signals
  search = signal('');
  locationFilter = signal('');
  industryFilter = signal('');
  sortAsc = signal(true);
  // pagination
  currentPage = signal(1);
  pageSize = signal(10);

  // computed filtered list
  filtered = computed(() => {
    const companies = this.companies();
    const search = this.search().trim().toLowerCase();
    const loc = this.locationFilter();
    const ind = this.industryFilter();

    let result = companies.filter((c) => {
      if (loc && c.location !== loc) return false;
      if (ind && c.industry !== ind) return false;
      if (search) {
        return (
          c.name.toLowerCase().includes(search) ||
          c.location.toLowerCase().includes(search) ||
          c.industry.toLowerCase().includes(search)
        );
      }
      return true;
    });

    // return a sorted copy
    result = [...result].sort((a, b) => {
      const r = a.name.localeCompare(b.name);
      return this.sortAsc() ? r : -r;
    });

    return result;
  });

  uniqueLocations = computed(() => {
    return Array.from(new Set(this.companies().map((c) => c.location))).sort();
  });

  uniqueIndustries = computed(() => {
    return Array.from(new Set(this.companies().map((c) => c.industry))).sort();
  });

  constructor(private http: HttpClient) {
    this.loadMockCompanies();
    // reset to page 1 whenever the filtered set changes
    effect(() => {
      // read filtered so effect depends on it
      this.filtered();
      this.currentPage.set(1);
    });
  }

  // computed pagination helpers
  totalPages = computed(() => {
    const total = this.filtered().length;
    return Math.max(1, Math.ceil(total / this.pageSize()));
  });

  pages = computed(() => {
    const t = this.totalPages();
    return Array.from({ length: t }, (_, i) => i + 1);
  });

  paged = computed(() => {
    const page = this.currentPage();
    const size = this.pageSize();
    const all = this.filtered();
    const start = (page - 1) * size;
    return all.slice(start, start + size);
  });

  private loadMockCompanies() {
    // load companies from the static JSON in assets (mocks an API endpoint)
    this.http.get<Company[]>('/assets/companies.json').subscribe({
      next: (data) => {
        this.companies.set(data || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.message ?? 'Failed to load companies from assets');
      }
    });
  }

  resetFilters() {
    this.search.set('');
    this.locationFilter.set('');
    this.industryFilter.set('');
  }

  setSortAsc(asc: boolean) {
    this.sortAsc.set(asc);
  }
}
