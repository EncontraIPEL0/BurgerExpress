
// ==========================================
// BURGEREXPRESS - CARRINHO E ENVIO DE PEDIDOS
// ==========================================

// Número da hamburgueria em formato internacional
const telefoneLoja = "244953935543";

let carrinho = JSON.parse(
  localStorage.getItem("burgerexpress_carrinho") || "[]"
);

let pedidoPendente = JSON.parse(
  localStorage.getItem("burgerexpress_pedido_pendente") || "null"
);

// Guardar carrinho
function guardarCarrinho() {
  localStorage.setItem(
    "burgerexpress_carrinho",
    JSON.stringify(carrinho)
  );
}

// Adicionar produto
function adicionarAoCarrinho(id) {
  const produtos = obterProdutos();
  const produto = produtos.find(item => item.id === Number(id));

  if (!produto) return;

  const existente = carrinho.find(item => item.id === produto.id);

  if (existente) {
    existente.quantidade++;
  } else {
    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: Number(produto.preco),
      imagem: produto.imagem,
      quantidade: 1
    });
  }

  guardarCarrinho();
  atualizarCarrinho();
}

// Alterar quantidade
function alterarQuantidade(id, variacao) {
  const item = carrinho.find(
    produto => produto.id === Number(id)
  );

  if (!item) return;

  item.quantidade += variacao;

  if (item.quantidade <= 0) {
    carrinho = carrinho.filter(
      produto => produto.id !== Number(id)
    );
  }

  guardarCarrinho();
  atualizarCarrinho();
}

// Calcular total
function calcularSubtotal() {
  return carrinho.reduce(
    (total, item) => total + item.preco * item.quantidade,
    0
  );
}

// Actualizar apresentação do carrinho
function atualizarCarrinho() {
  const container = document.getElementById("cart-items");
  const count = document.getElementById("cart-count");
  const subtotal = document.getElementById("cart-subtotal");
  const total = document.getElementById("cart-total");

  if (!container) return;

  const quantidadeTotal = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  const valor = calcularSubtotal();

  if (count) count.textContent = quantidadeTotal;
  if (subtotal) subtotal.textContent = formatarPreco(valor);
  if (total) total.textContent = formatarPreco(valor);

  if (carrinho.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <span>🛍️</span>
        <strong>O carrinho está vazio</strong>
        <p>Adiciona os teus produtos favoritos.</p>
      </div>
    `;

    return;
  }

  container.innerHTML = carrinho.map(item => `
    <div class="cart-item">
      <img src="${item.imagem}" alt="${item.nome}">

      <div class="cart-item-info">
        <strong>${item.nome}</strong>
        <small>${formatarPreco(item.preco)}</small>

        <div class="quantity-control">
          <button type="button" data-change="-1" data-id="${item.id}">−</button>
          <span>${item.quantidade}</span>
          <button type="button" data-change="1" data-id="${item.id}">+</button>
        </div>
      </div>

      <strong class="cart-item-total">
        ${formatarPreco(item.preco * item.quantidade)}
      </strong>
    </div>
  `).join("");
}

// Criar mensagem do pedido

function criarMensagemPedido(pedido) {
  const linhasProdutos = pedido.produtos.map(item => {
    const totalProduto = item.preco * item.quantidade;

    return `🍔 ${item.nome} (${item.quantidade}x): ${formatarPreco(totalProduto)}`;
  });

  return [
    "🍔 *NOVO PEDIDO - BURGEREXPRESS*",
    "",
    `📋 Pedido: #${pedido.id}`,
    `👤 Cliente: ${pedido.cliente}`,
    `📞 Telefone: ${pedido.telefone}`,
    `📍 Endereço: ${pedido.endereco}`,
    "",
    "*PRODUTOS:*",
    ...linhasProdutos,
    "",
    `💰 *TOTAL: ${formatarPreco(pedido.total)}*`,
    "",
    "Obrigado por escolher a BurgerExpress!",
    "Aguardo a confirmação do meu pedido."
  ].join("\n");
}


// Apresentar opções de envio
function mostrarOpcoesEnvio(pedido) {
  const formulario = document.getElementById("checkout-form");

  if (!formulario) return;

  let painel = document.getElementById("order-send-panel");

  if (!painel) {
    painel = document.createElement("section");
    painel.id = "order-send-panel";
    painel.className = "order-send-panel";
    formulario.insertAdjacentElement("afterend", painel);
  }

  painel.innerHTML = `
    <div class="send-success">✓</div>

    <h3>O teu pedido foi preparado!</h3>

    <p>
      Pedido <strong>#${pedido.id}</strong> guardado.
      Agora escolhe como queres enviar os detalhes à hamburgueria.
    </p>

    <div class="send-order-details">
      <span>Total do pedido</span>
      <strong>${formatarPreco(pedido.total)}</strong>
    </div>

    <button type="button" class="send-whatsapp-btn" id="send-whatsapp">
      Enviar pelo WhatsApp
    </button>

    <button type="button" class="send-sms-btn" id="send-sms">
      Enviar por SMS
    </button>

    <button type="button" class="finish-order-btn" id="finish-order">
      Já enviei — finalizar pedido
    </button>

    <small>
      O WhatsApp ou a aplicação de SMS abrirá com a mensagem preenchida.
      Confirma o envio na aplicação.
    </small>
  `;

  formulario.style.display = "none";
  painel.style.display = "block";

  // Enviar pelo WhatsApp
 document.getElementById("send-whatsapp").addEventListener("click", () => {
  const mensagem = criarMensagemPedido(pedido);

  const url = `https://web.whatsapp.com/send?phone=${telefoneLoja}&text=${encodeURIComponent(mensagem)}`;

  window.open(url, "_blank");
});

  // Enviar por SMS
  document.getElementById("send-sms").addEventListener("click", () => {
    const mensagem = criarMensagemPedido(pedido);
    const url = `sms:${telefoneLoja}?body=${encodeURIComponent(mensagem)}`;

    window.location.href = url;
  });

  // Finalizar depois de tentar enviar
  document.getElementById("finish-order").addEventListener("click", () => {
    const confirmar = confirm(
      "Já tentaste enviar o pedido pelo WhatsApp ou SMS?"
    );

    if (!confirmar) return;

    carrinho = [];
    pedidoPendente = null;

    guardarCarrinho();

    localStorage.removeItem("burgerexpress_pedido_pendente");

    atualizarCarrinho();

    painel.remove();
    formulario.style.display = "block";
    formulario.reset();

    alert(
      "Pedido finalizado! A hamburgueria poderá consultar o pedido na área do gerente."
    );
  });

  painel.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Eventos dos botões dos produtos e quantidades
document.addEventListener("click", event => {
  const adicionar = event.target.closest("[data-add]");
  const alterar = event.target.closest("[data-change]");

  if (adicionar) {
    adicionarAoCarrinho(adicionar.dataset.add);
  }

  if (alterar) {
    alterarQuantidade(
      alterar.dataset.id,
      Number(alterar.dataset.change)
    );
  }
});

// Preparar pedido
document.addEventListener("DOMContentLoaded", () => {
  atualizarCarrinho();

  const formulario = document.getElementById("checkout-form");

  if (!formulario) return;

  // Se já existe um pedido por enviar, voltar a mostrar as opções
  if (pedidoPendente) {
    mostrarOpcoesEnvio(pedidoPendente);
    return;
  }

  formulario.addEventListener("submit", event => {
    event.preventDefault();

    if (carrinho.length === 0) {
      alert("Adiciona pelo menos um produto ao carrinho.");
      return;
    }

    const nome = document.getElementById("customer-name").value.trim();
    const telefone = document.getElementById("customer-phone").value.trim();
    const endereco = document.getElementById("customer-address").value.trim();

    if (!nome || !telefone || !endereco) {
      alert("Preenche todos os dados para continuar.");
      return;
    }

    const pedido = {
      id: Date.now(),
      cliente: nome,
      telefone: telefone,
      endereco: endereco,
      produtos: [...carrinho],
      total: calcularSubtotal(),
      estado: "recebido",
      data: new Date().toISOString(),
      envio_confirmado: false
    };

    const registado = guardarPedido(pedido);

    if (!registado) {
      alert("Não foi possível registar o pedido. Tenta novamente.");
      return;
    }

    mostrarOpcoesEnvio(pedido);
  });
});
