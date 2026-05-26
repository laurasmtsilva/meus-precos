import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Aqui entram aqueles dados que você pegou lá no console do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCH-X1hoTU93MUE7uKq7EtIyK4sPcDummg",
  authDomain: "app-meus-precos.firebaseapp.com",
  projectId: "app-meus-precos",
  storageBucket: "app-meus-precos.firebasestorage.app",
  messagingSenderId: "937943404512",
  appId: "1:937943404512:web:8240f7322d35b852a5a585"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Inicializa o Firestore (o banco de dados) e exporta para usar em outros arquivos
export const db = getFirestore(app);
export const auth = getAuth(app);