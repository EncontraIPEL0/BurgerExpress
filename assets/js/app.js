// BurgerExpress - inicialização comum
document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Preparação do armazenamento local para as próximas etapas.
  if (!localStorage.getItem("burgerexpress_produtos")) {
    localStorage.setItem("burgerexpress_produtos", JSON.stringify([]));
  }
  if (!localStorage.getItem("burgerexpress_pedidos")) {
    localStorage.setItem("burgerexpress_pedidos", JSON.stringify([]));
  }
});
