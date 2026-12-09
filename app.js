import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { firebaseConfig, WHATSAPP, REDE_SOCIAL } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Botões fixos
document.getElementById("btnWhats").href =
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Vim pelo site e gostaria de um orçamento.")}`;
document.getElementById("btnInsta").href = REDE_SOCIAL;

let produtos = [];
const lista = document.getElementById("listaProdutos");
const busca = document.getElementById("busca");
const filtro = document.getElementById("filtroCategoria");

async function carregarProdutos() {
  try {
    const snap = await getDocs(collection(db, "produtos"));
    produtos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    montarCategorias();
    mostrar(produtos);
  } catch (e) {
    lista.innerHTML = `<p class="carregando">Erro ao carregar produtos.</p>`;
    console.error(e);
  }
}

function montarCategorias() {
  [...new Set(produtos.map(p => p.categoria).filter(Boolean))].forEach(c => {
    filtro.innerHTML += `<option value="${c}">${c}</option>`;
  });
}

function mostrar(itens) {
  if (!itens.length) { lista.innerHTML = `<p class="carregando">Nenhum produto encontrado.</p>`; return; }
  lista.innerHTML = itens.map(p => `
    <div class="produto">
      <img src="${p.imagem}" alt="${p.nome}">
      <div class="produto-info">
        <span class="categoria">${p.categoria || ""}</span>
        <h3>${p.nome}</h3>
        <p>${p.aplicacao || ""}</p>
        <button class="btn" data-id="${p.id}">Ver detalhes</button>
      </div>
    </div>`).join("");
  lista.querySelectorAll("button").forEach(b => b.onclick = () => abrir(b.dataset.id));
}

function abrir(id) {
  const p = produtos.find(x => x.id === id);
  // Especificações: no Firebase, escreva "Tensão: 220V; Corrente: 10A"
  const specs = (p.especificacoes || "").split(";").filter(s => s.trim()).map(s => {
    const [k, ...v] = s.split(":");
    return `<tr><td>${k.trim()}</td><td>${v.join(":").trim()}</td></tr>`;
  }).join("");
  const msg = encodeURIComponent(`Olá! Tenho interesse no produto: ${p.nome}`);
  document.getElementById("modalCorpo").innerHTML = `
    <img src="${p.imagem}" alt="${p.nome}">
    <h2>${p.nome}</h2>
    <h3>Para que serve</h3><p>${p.aplicacao || ""}</p>
    <h3>Especificações Técnicas</h3><table>${specs}</table>
    <a class="btn" target="_blank" href="https://wa.me/${WHATSAPP}?text=${msg}">Solicitar orçamento no WhatsApp</a>`;
  document.getElementById("modal").classList.add("ativo");
}

document.getElementById("fecharModal").onclick = () => document.getElementById("modal").classList.remove("ativo");
document.getElementById("modal").onclick = e => { if (e.target.id === "modal") e.target.classList.remove("ativo"); };

function filtrar() {
  const t = busca.value.toLowerCase(), c = filtro.value;
  mostrar(produtos.filter(p => p.nome.toLowerCase().includes(t) && (!c || p.categoria === c)));
}
busca.oninput = filtrar;
filtro.onchange = filtrar;

carregarProdutos();
