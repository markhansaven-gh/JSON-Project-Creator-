import { Component } from '@angular/core';
import { LoadDataService } from '../services/load-data'

@Component({
  selector: 'app-reloaddatabutton',
  imports: [],
  templateUrl: './reloaddatabutton.html',
  styleUrl: './reloaddatabutton.css',
})
export class Reloaddatabutton {


  private _loadDataService : LoadDataService;

  constructor(loadDataService : LoadDataService) { 
    this._loadDataService = loadDataService;
  }

  // use it here?
  loadData() { 
    this._loadDataService.loadData().subscribe();
  }

}
