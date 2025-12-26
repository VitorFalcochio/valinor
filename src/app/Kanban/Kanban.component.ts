import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, moveItemInArray, transferArrayItem, DragDropModule, CdkDropList } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { collection, addDoc, doc, deleteDoc, updateDoc, getFirestore, onSnapshot, Firestore } from 'firebase/firestore';
import { Observable } from 'rxjs';

// Interface para definir a estrutura de uma tarefa no Firestore
interface Task {
  id: string;
  text: string;
  status: 'todo' | 'doing' | 'done';
}

@Component({
  selector: 'app-kanban', // Seletor usado no HTML para renderizar o componente
  imports: [CommonModule, DragDropModule, FormsModule], // Módulos necessários para o componente
  templateUrl: './Kanban.component.html', // Arquivo de template HTML
  styleUrls: ['./Kanban.component.css'] // Arquivo de estilos CSS
})
export class KanbanComponent implements OnInit {
  // Observable que contém todas as tarefas do Firestore, atualizado em tempo real
  tasks$: Observable<Task[]>;
  // Arrays locais para as colunas, atualizados via assinatura do Observable
  todo: Task[] = [];
  doing: Task[] = [];
  done: Task[] = [];
  // Texto digitado pelo usuário para nova tarefa
  newTaskText: string = '';
  // Instância do Firestore
  private firestore: Firestore;

  // Construtor: inicializa o Firestore e configura o Observable para ouvir mudanças no banco
  constructor() {
    this.firestore = getFirestore();
    this.tasks$ = new Observable<Task[]>(subscriber => {
      // onSnapshot escuta mudanças em tempo real na coleção 'tasks'
      const unsubscribe = onSnapshot(collection(this.firestore, 'tasks'), (snapshot) => {
        // Converte os documentos do Firestore em objetos Task
        const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Task[];
        subscriber.next(tasks); // Emite as tarefas atualizadas
      });
      return unsubscribe; // Retorna função para cancelar a escuta
    });
  }

  // Método do ciclo de vida: assina o Observable para atualizar os arrays locais
  ngOnInit() {
    this.tasks$.subscribe(tasks => {
      // Filtra tarefas por status e atualiza os arrays das colunas
      this.todo = tasks.filter(t => t.status === 'todo');
      this.doing = tasks.filter(t => t.status === 'doing');
      this.done = tasks.filter(t => t.status === 'done');
    });
  }

  // Método assíncrono para adicionar uma nova tarefa ao Firestore
  async addTask() {
    if (this.newTaskText.trim()) { // Verifica se o texto não está vazio
      const taskCollection = collection(this.firestore, 'tasks'); // Referência à coleção
      await addDoc(taskCollection, { // Adiciona documento ao Firestore
        text: this.newTaskText,
        status: 'todo', // Nova tarefa sempre começa em 'todo'
        createdAt: new Date() // Timestamp de criação
      });
      this.newTaskText = ''; // Limpa o campo de entrada
    }
  }

  // Método assíncrono para deletar uma tarefa do Firestore
  async deleteTask(id: string) {
    const docRef = doc(this.firestore, `tasks/${id}`); // Referência ao documento
    await deleteDoc(docRef); // Remove do Firestore
  }

  // Método para gerenciar o drag-and-drop entre colunas
  async drop(event: CdkDragDrop<Task[]>) {
    if (event.previousContainer === event.container) {
      // Se movido dentro da mesma coluna, apenas reordena
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Se movido para outra coluna, transfere o item
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      // Atualiza o status no Firestore
      const movedTask = event.container.data[event.currentIndex];
      const newStatus = this.getStatusFromContainer(event.container);
      if (movedTask && newStatus) {
        const docRef = doc(this.firestore, `tasks/${movedTask.id}`);
        await updateDoc(docRef, { status: newStatus }); // Atualiza o documento
      }
    }
  }

  // Método auxiliar para determinar o status baseado na coluna de destino
  private getStatusFromContainer(container: CdkDropList): 'todo' | 'doing' | 'done' {
    if (container.data === this.todo) return 'todo';
    if (container.data === this.doing) return 'doing';
    if (container.data === this.done) return 'done';
    return 'todo'; // Fallback
  }
}