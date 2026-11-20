import { Component } from '@angular/core';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Content } from '../content/content';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-contenedor',
  imports: [Header, Sidebar, Content, Footer],
  templateUrl: './contenedor.html',
  styleUrl: './contenedor.css',
})
export class Contenedor {}
