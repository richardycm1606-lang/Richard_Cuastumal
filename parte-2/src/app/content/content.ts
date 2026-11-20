import { Component } from '@angular/core';

@Component({
  selector: 'app-content',
  imports: [],
  templateUrl: './content.html',
  styleUrl: './content.css',
})
export class Content {
  protected readonly servicios = [
    { numero: '01', titulo: 'Aplicaciones web', texto: 'Plataformas web modernas y funcionales, adaptadas a cada empresa.', etiquetas: ['Diseño web', 'Aplicaciones', 'Responsive'] },
    { numero: '02', titulo: 'Diseño de interfaces', texto: 'Experiencias digitales claras, modernas y fáciles de utilizar.', etiquetas: ['UI', 'UX', 'Prototipos'] },
    { numero: '03', titulo: 'Soluciones empresariales', texto: 'Herramientas para organizar, automatizar y mejorar procesos.', etiquetas: ['Automatización', 'Sistemas', 'Gestión'] },
  ];

  protected readonly pasos = [
    { numero: '01', titulo: 'Analizamos', texto: 'Conocemos el problema y los objetivos del proyecto.' },
    { numero: '02', titulo: 'Diseñamos', texto: 'Construimos la estructura y experiencia de usuario.' },
    { numero: '03', titulo: 'Desarrollamos', texto: 'Convertimos el diseño en una solución funcional.' },
    { numero: '04', titulo: 'Entregamos', texto: 'Probamos y preparamos el producto para su lanzamiento.' },
  ];
}
