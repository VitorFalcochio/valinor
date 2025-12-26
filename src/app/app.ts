import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { KanbanComponent } from './Kanban/Kanban.component'; // Importa o componente Kanban

@Component({
  selector: 'app-root', // Seletor raiz da aplicação
  imports: [RouterOutlet, KanbanComponent], // Importa componentes necessários
  templateUrl: './app.html', // Arquivo de template
  styleUrl: './app.scss' // Arquivo de estilos
})
export class App {
  // Sinal para o título da aplicação (usando Angular Signals)
  protected readonly title = signal('conceitos-basicos');
}
