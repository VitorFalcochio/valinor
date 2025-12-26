import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { initializeApp } from 'firebase/app';

// Configuração do Firebase - substitua pelos valores reais do seu projeto no Firebase Console
const firebaseConfig = {
  apiKey: "SUA_API_KEY", // Chave da API do Firebase
  authDomain: "SEU_PROJETO.firebaseapp.com", // Domínio de autenticação
  projectId: "SEU_PROJECT_ID", // ID do projeto
  storageBucket: "SEU_PROJETO.appspot.com", // Bucket de armazenamento
  messagingSenderId: "SEU_MESSAGING_SENDER_ID", // ID do sender de mensagens
  appId: "SEU_APP_ID" // ID da aplicação
};

// Inicializa o Firebase com a configuração acima
initializeApp(firebaseConfig);

// Inicializa a aplicação Angular
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
