import { Component } from '@angular/core';
import { Contenedor } from './contenedor/contenedor';

@Component({
  selector: 'app-root',
  imports: [Contenedor],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
