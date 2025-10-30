import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyList } from './components/company-list/company-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CompanyList],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  protected readonly title = signal('companies-directory');
}
