import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss']
})
export class EmptyStateComponent {
  @Input() icon = 'search_off';
  @Input() title = 'No Data Found';
  @Input() description = 'There are no records to display at this moment.';
}
