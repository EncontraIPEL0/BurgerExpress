// Painel e gestão administrativa serão implementados na próxima etapa.

// ==========================================
// BURGEREXPRESS - PAINEL DO GERENTE
// ==========================================

// Palavra-passe de demonstração
const SENHA_GERENTE = "burger123";

// Chaves do armazenamento
const CHAVE_PEDIDOS = "burgerexpress_pedidos";
const CHAVE_PRODUTOS = "burgerexpress_produtos";

// Elementos principais
const loginArea = document.getElementById("admin-login");
const dashboard = document.getElementById("admin-dashboard");
const loginForm = document.getElementById("admin-login-form");
const logoutButton = document.getElementById("logout-button");

// ==========================================
// FUNÇÕES DE ARMAZENAMENTO
// ==========================================

function lerPedidos() {
  return JSON.parse(localStorage.getItem(CHAVE_PEDIDOS) || "[]");
}

function guardarPedidos(pedidos) {
  localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(pedidos));
}

function lerProdutosAdmin() {
  return obterProdutos();
}

function guardarProdutosAdmin(produtos) {
  localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(produtos));
}

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caracter]);
}

function formatarData(data) {
  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) {
    return "Data não disponível";
  }

  return dataObj.toLocaleString("pt-PT");
}

function nomeEstado(estado) {
  const estados = {
    recebido: "Recebido",
    confirmado: "Confirmado",
    em_preparacao: "Em preparação",
    saiu_para_entrega: "Saiu para entrega",
    entregue: "Entregue",
    rejeitado: "Rejeitado"
  };

  return estados[estado] || estado;
}

function formatarEstadoClasse(estado) {
  const classes = {
    recebido: "received",
    confirmado: "confirmed",
    em_preparacao: "preparing",
    saiu_para_entrega: "delivery",
    entregue: "delivered",
    rejeitado: "rejected"
  };

  return classes[estado] || "received";
}

// ==========================================
// LOGIN E SESSÃO
// ==========================================

function mostrarPainel() {
  loginArea.hidden = true;
  dashboard.hidden = false;
  logoutButton.hidden = false;

  document.getElementById("admin-date").textContent =
    new Date().toLocaleDateString("pt-PT", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

  atualizarPainel();
}

function mostrarLogin() {
  loginArea.hidden = false;
  dashboard.hidden = true;
  logoutButton.hidden = true;
}

loginForm.addEventListener("submit", event => {
  event.preventDefault();

  const senha = document.getElementById("admin-password").value;
  const erro = document.getElementById("login-error");

  if (senha !== SENHA_GERENTE) {
    erro.textContent = "Palavra-passe incorrecta. Tenta novamente.";
    return;
  }

  sessionStorage.setItem("burgerexpress_gerente", "autenticado");
  erro.textContent = "";

  mostrarPainel();
});

logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem("burgerexpress_gerente");
  document.getElementById("admin-password").value = "";
  mostrarLogin();
});

// ==========================================
// RESUMO DO PAINEL
// ==========================================

function atualizarEstatisticas() {
  const pedidos = lerPedidos();

  document.getElementById("stat-total").textContent = pedidos.length;

  document.getElementById("stat-received").textContent =
    pedidos.filter(p => p.estado === "recebido").length;

  document.getElementById("stat-preparing").textContent =
    pedidos.filter(p => p.estado === "em_preparacao").length;

  document.getElementById("stat-delivered").textContent =
    pedidos.filter(p => p.estado === "entregue").length;
}

// ==========================================
// NAVEGAÇÃO ENTRE SEPARADORES
// ==========================================

document.querySelectorAll(".admin-tab").forEach(botao => {
  botao.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach(item => {
      item.classList.remove("active");
    });

    botao.classList.add("active");

    const separador = botao.dataset.tab;

    document.getElementById("orders-section").hidden =
      separador !== "orders";

    document.getElementById("products-section").hidden =
      separador !== "products";

    document.getElementById("history-section").hidden =
      separador !== "history";

    atualizarPainel();
  });
});

// ==========================================
// LISTA DE PEDIDOS
// ==========================================

function mostrarPedidos() {
  const container = document.getElementById("orders-list");
  const pedidos = lerPedidos().sort((a, b) => b.id - a.id);

  const pesquisa = (
    document.getElementById("order-search").value || ""
  ).toLowerCase();

  const filtro = document.getElementById("order-filter").value;

  const filtrados = pedidos.filter(pedido => {
    const correspondeEstado =
      filtro === "todos" || pedido.estado === filtro;

    const correspondePesquisa =
      String(pedido.id).includes(pesquisa) ||
      String(pedido.cliente).toLowerCase().includes(pesquisa) ||
      String(pedido.telefone).includes(pesquisa);

    return correspondeEstado && correspondePesquisa;
  });

  if (filtrados.length === 0) {
    container.innerHTML = `
     <div class="admin-empty">
      <strong>Nenhum pedido encontrado</strong>
      <p>Quando receberes pedidos, eles aparecerão aqui.</p>
    </div>
    `;
    return;
  }

  container.innerHTML = filtrados.map(pedido => {
    const produtos = (pedido.produtos || []).map(item => `
      <div class="admin-order-product">
        <span>${escaparHTML(item.nome)} (${Number(item.quantidade)}x)</span>
        <strong>${formatarPreco(Number(item.preco) * Number(item.quantidade))}</strong>
      </div>
    `).join("");

    const opcoesEstado = [
      ["recebido", "Recebido"],
      ["confirmado", "Confirmado"],
      ["em_preparacao", "Em preparação"],
      ["saiu_para_entrega", "Saiu para entrega"],
      ["entregue", "Entregue"],
      ["rejeitado", "Rejeitado"]
    ].map(([valor, nome]) => `
      <option value="${valor}" ${pedido.estado === valor ? "selected" : ""}>
        ${nome}
      </option>
    `).join("");

    return `
      <article class="admin-order-card">

        <div class="admin-order-top">
          <div>
            <span class="admin-order-number">PEDIDO #${escaparHTML(pedido.id)}</span>
            <small>${formatarData(pedido.data)}</small>
          </div>

          <span class="order-status ${formatarEstadoClasse(pedido.estado)}">
            ${escaparHTML(nomeEstado(pedido.estado))}
          </span>
        </div>

        <h3>${escaparHTML(pedido.cliente)}</h3>
        <p>Telefone: ${escaparHTML(pedido.telefone)}</p>
        <p>Endereço: ${escaparHTML(pedido.endereco)}</p>

        <div class="admin-order-products">
          <strong>Produtos pedidos</strong>
          ${produtos}
        </div>

        <div class="admin-order-total">
          <span>Total do pedido</span>
          <strong>${formatarPreco(Number(pedido.total))}</strong>
        </div>

        <div class="admin-order-actions">
          <label>
            Estado do pedido
            <select data-order-status="${escaparHTML(pedido.id)}">
              ${opcoesEstado}
            </select>
          </label>

          <button
            type="button"
            class="admin-save-status"
            data-save-status="${escaparHTML(pedido.id)}"
          >
            Guardar estado
          </button>
        </div>

      </article>
    `;
  }).join("");
}

// ==========================================
// ACTUALIZAR ESTADO DOS PEDIDOS
// ==========================================

document.addEventListener("click", event => {
  const botao = event.target.closest("[data-save-status]");

  if (!botao) return;

  const id = Number(botao.dataset.saveStatus);

  const seletor = document.querySelector(
    `[data-order-status="${id}"]`
  );

  if (!seletor) return;

  const pedidos = lerPedidos();
  const pedido = pedidos.find(item => Number(item.id) === id);

  if (!pedido) return;

  pedido.estado = seletor.value;
  pedido.atualizado_em = new Date().toISOString();

  guardarPedidos(pedidos);

  atualizarPainel();

  alert("Estado do pedido actualizado com sucesso!");
});

// ==========================================
// PESQUISA E FILTROS
// ==========================================

document.getElementById("order-search").addEventListener("input", mostrarPedidos);
document.getElementById("order-filter").addEventListener("change", mostrarPedidos);

document.getElementById("refresh-orders").addEventListener("click", () => {
  atualizarPainel();
});

// ==========================================
// GESTÃO DE PRODUTOS
// ==========================================

function mostrarProdutosAdmin() {
  const container = document.getElementById("admin-products-list");
  const produtos = lerProdutosAdmin();

  if (produtos.length === 0) {
    container.innerHTML = `<p class="admin-empty">Ainda não existem produtos.</p>`;
    return;
  }

  container.innerHTML = produtos.map(produto => {
    const disponivel = produto.disponivel !== false;

    return `
      <article class="admin-product-card">

        <img src="${escaparHTML(produto.imagem)}" alt="${escaparHTML(produto.nome)}">

        <div class="admin-product-info">
          <strong>${escaparHTML(produto.nome)}</strong>
          <span>${escaparHTML(produto.categoria)}</span>
          <b>${formatarPreco(Number(produto.preco))}</b>

          <small class="${disponivel ? "product-available" : "product-unavailable"}">
            ${disponivel ? "Disponível" : "Indisponível"}
          </small>
        </div>

        <div class="admin-product-actions">
          <button type="button" data-edit-product="${produto.id}">
            Editar
          </button>

          <button type="button" data-toggle-product="${produto.id}">
            ${disponivel ? "Desactivar" : "Activar"}
          </button>
        </div>

      </article>
    `;
  }).join("");
}

// Guardar produto novo ou editado
document.getElementById("product-form").addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("product-id").value;
  const nome = document.getElementById("product-name").value.trim();
  const preco = Number(document.getElementById("product-price").value);
  const categoria = document.getElementById("product-category").value;
  const imagem = document.getElementById("product-image").value.trim();

  if (!nome || !imagem || !Number.isFinite(preco) || preco <= 0) {
    alert("Verifica os dados do produto.");
    return;
  }

  const produtos = lerProdutosAdmin();

  if (id) {
    const produto = produtos.find(item => item.id === Number(id));

    if (!produto) return;

    produto.nome = nome;
    produto.preco = preco;
    produto.categoria = categoria;
    produto.imagem = imagem;
  } else {
    produtos.push({
      id: Date.now(),
      nome,
      preco,
      categoria,
      imagem,
      disponivel: true
    });
  }

  guardarProdutosAdmin(produtos);

  event.target.reset();
  cancelarEdicaoProduto();

  mostrarProdutosAdmin();

  alert("Produto guardado com sucesso!");
});

// Editar produto
document.addEventListener("click", event => {
  const botao = event.target.closest("[data-edit-product]");

  if (!botao) return;

  const id = Number(botao.dataset.editProduct);
  const produto = lerProdutosAdmin().find(item => item.id === id);

  if (!produto) return;

  document.getElementById("product-id").value = produto.id;
  document.getElementById("product-name").value = produto.nome;
  document.getElementById("product-price").value = produto.preco;
  document.getElementById("product-category").value = produto.categoria;
  document.getElementById("product-image").value = produto.imagem;

  document.getElementById("product-form-title").textContent =
    "Editar produto";

  document.getElementById("save-product-button").textContent =
    "Guardar alterações";

  document.getElementById("cancel-product-edit").hidden = false;

  document.getElementById("product-form").scrollIntoView({
    behavior: "smooth"
  });
});

// Activar ou desactivar produto
document.addEventListener("click", event => {
  const botao = event.target.closest("[data-toggle-product]");

  if (!botao) return;

  const id = Number(botao.dataset.toggleProduct);
  const produtos = lerProdutosAdmin();

  const produto = produtos.find(item => item.id === id);

  if (!produto) return;

  produto.disponivel = produto.disponivel === false;

  guardarProdutosAdmin(produtos);
  mostrarProdutosAdmin();
});

// Cancelar edição
function cancelarEdicaoProduto() {
  document.getElementById("product-form").reset();
  document.getElementById("product-id").value = "";

  document.getElementById("product-form-title").textContent =
    "Adicionar novo produto";

  document.getElementById("save-product-button").textContent =
    "Guardar produto";

  document.getElementById("cancel-product-edit").hidden = true;
}

document.getElementById("cancel-product-edit").addEventListener("click", cancelarEdicaoProduto);

// ==========================================
// HISTÓRICO
// ==========================================

function mostrarHistorico() {
  const container = document.getElementById("history-list");

  const pedidos = lerPedidos().sort((a, b) => b.id - a.id);

  if (pedidos.length === 0) {
    container.innerHTML = `
      <div class="admin-empty">
        <strong>Sem histórico</strong>
        <p>Os pedidos aparecerão aqui.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = pedidos.map(pedido => `
    <article class="admin-history-card">
      <div>
        <strong>Pedido #${escaparHTML(pedido.id)}</strong>
        <small>${formatarData(pedido.data)}</small>
      </div>

      <div>
        <strong>${escaparHTML(pedido.cliente)}</strong>
        <small>${escaparHTML(pedido.telefone)}</small>
      </div>

      <div>
        <span class="order-status ${formatarEstadoClasse(pedido.estado)}">
          ${escaparHTML(nomeEstado(pedido.estado))}
        </span>
        <strong>${formatarPreco(Number(pedido.total))}</strong>
      </div>
    </article>
  `).join("");
}

// ==========================================
// ACTUALIZAÇÃO GERAL
// ==========================================

function atualizarPainel() {
  atualizarEstatisticas();
  mostrarPedidos();
  mostrarProdutosAdmin();
  mostrarHistorico();
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  if (sessionStorage.getItem("burgerexpress_gerente") === "autenticado") {
    mostrarPainel();
  } else {
    mostrarLogin();
  }
});
