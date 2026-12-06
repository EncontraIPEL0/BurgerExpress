// Catálogo de produtos será implementado na próxima etapa.

const produtosIniciais = [
  {
    id: 1,
    nome: "Burger Clássico",
    categoria: "hamburguers",
    descricao: "Hambúrguer, queijo, alface, tomate e molho especial.",
    preco: 3500,
    imagem: "assets/imagens/hamburguers/hamburguer.jpg",
    destaque: true
  },
  {
    id: 2,
    nome: "Burger Duplo",
    categoria: "hamburguers",
    descricao: "Dois hambúrgueres, queijo derretido e molho especial.",
    preco: 5000,
    imagem: "assets/imagens/hamburguers/hamburguer.jpg",
    destaque: true
  },
  {
    id: 3,
    nome: "Burger Especial",
    categoria: "hamburguers",
    descricao: "Uma combinação deliciosa para os mais exigentes.",
    preco: 4500,
    imagem: "assets/imagens/hamburguers/hamburguer.jpg",
    destaque: false
  },
  {
    id: 4,
    nome: "Batatas Fritas",
    categoria: "acompanhamentos",
    descricao: "Batatas douradas e crocantes.",
    preco: 1500,
    imagem: "assets/imagens/acompanhamentos/acompanhamento.jpg",
    destaque: true
  },
  {
    id: 5,
    nome: "Nuggets",
    categoria: "acompanhamentos",
    descricao: "Nuggets crocantes e deliciosos.",
    preco: 2200,
    imagem: "assets/imagens/acompanhamentos/acompanhamento.jpg",
    destaque: false
  },
  {
    id: 6,
    nome: "Combo de Acompanhamentos",
    categoria: "acompanhamentos",
    descricao: "Uma combinação de batatas e nuggets.",
    preco: 3000,
    imagem: "assets/imagens/acompanhamentos/acompanhamento.jpg",
    destaque: false
  },
  {
    id: 7,
    nome: "Refrigerante",
    categoria: "bebidas",
    descricao: "Bebida fresca para acompanhar a refeição.",
    preco: 1000,
    imagem: "assets/imagens/bebidas/bebida.jpg",
    destaque: true
  },
  {
    id: 8,
    nome: "Sumo Natural",
    categoria: "bebidas",
    descricao: "Uma opção refrescante e saborosa.",
    preco: 1500,
    imagem: "assets/imagens/bebidas/bebida.jpg",
    destaque: false
  },
  {
    id: 9,
    nome: "Água",
    categoria: "bebidas",
    descricao: "Água para acompanhar o teu pedido.",
    preco: 500,
    imagem: "assets/imagens/bebidas/bebida.jpg",
    destaque: false
  },
  {
    id: 10,
    nome: "Brownie com Gelado",
    categoria: "sobremesas",
    descricao: "Brownie de chocolate com gelado cremoso.",
    preco: 2500,
    imagem: "assets/imagens/sobremesas/sobremesa.jpg",
    destaque: true
  },
  {
    id: 11,
    nome: "Sobremesa de Chocolate",
    categoria: "sobremesas",
    descricao: "Uma sobremesa para adoçar o teu dia.",
    preco: 2000,
    imagem: "assets/imagens/sobremesas/sobremesa.jpg",
    destaque: false
  }
];

// Carrega os produtos guardados ou cria o catálogo inicial.
function obterProdutos() {
  const guardados = localStorage.getItem("burgerexpress_produtos");

  if (!guardados || JSON.parse(guardados).length === 0) {
    localStorage.setItem(
      "burgerexpress_produtos",
      JSON.stringify(produtosIniciais)
    );

    return produtosIniciais;
  }

  return JSON.parse(guardados);
}

function formatarPreco(valor) {
  return Number(valor).toLocaleString("pt-PT") + " Kz";
}

function mostrarProdutos(categoria = "todos") {
  const grid = document.getElementById("products-grid");

  if (!grid) return;

  const produtos = obterProdutos();

  const filtrados = categoria === "todos"
    ? produtos
    : produtos.filter(produto => produto.categoria === categoria);

  if (filtrados.length === 0) {
    grid.innerHTML = "<p>Não existem produtos nesta categoria.</p>";
    return;
  }

  grid.innerHTML = filtrados.map(produto => `
    <article class="product-card">

      <div class="product-image">
        <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">

        ${produto.destaque ? '<span class="product-badge">Destaque</span>' : ''}
      </div>

      <div class="product-info">
        <span class="product-category">${produto.categoria}</span>
        <h3>${produto.nome}</h3>
        <p>${produto.descricao}</p>

        <div class="product-bottom">
          <strong>${formatarPreco(produto.preco)}</strong>

          <button
            class="add-product-btn"
            type="button"
            data-add="${produto.id}"
            aria-label="Adicionar ${produto.nome}"
          >+</button>
        </div>
      </div>

    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  mostrarProdutos();

  document.querySelectorAll(".filter-btn").forEach(botao => {
    botao.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(item => {
        item.classList.remove("active");
      });

      botao.classList.add("active");
      mostrarProdutos(botao.dataset.category);
    });
  });
});
