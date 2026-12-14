import { Component } from '@angular/core';
import { Crudoperations } from "./crudoperations/crudoperations";

@Component({
  selector: 'app-root',
  imports: [Crudoperations],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
