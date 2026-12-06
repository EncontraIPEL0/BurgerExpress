// Registo e acompanhamento de pedidos serão implementados na próxima etapa.

// ==========================================
// BURGEREXPRESS - GESTÃO DE PEDIDOS
// ==========================================

const CHAVE_PEDIDOS = "burgerexpress_pedidos";

// Obter todos os pedidos
function obterPedidos() {
    return JSON.parse(
        localStorage.getItem(CHAVE_PEDIDOS) || "[]"
    );
}

// Guardar lista de pedidos
function guardarPedidos(pedidos) {
    localStorage.setItem(
        CHAVE_PEDIDOS,
        JSON.stringify(pedidos)
    );
}

// Registar um novo pedido
function guardarPedido(pedido) {
    if (!pedido || !pedido.id) {
        console.error("Pedido inválido.");
        return false;
    }

    const pedidos = obterPedidos();

    // Evitar registar o mesmo pedido duas vezes
    const jaExiste = pedidos.some(
        item => String(item.id) === String(pedido.id)
    );

    if (jaExiste) {
        return false;
    }

    pedidos.push(pedido);
    guardarPedidos(pedidos);

    return true;
}

// Procurar pedido pelo número
function procurarPedido(id) {
    return obterPedidos().find(
        pedido => String(pedido.id) === String(id)
    ) || null;
}

// Actualizar estado de um pedido
function atualizarEstadoPedido(id, novoEstado) {
    const pedidos = obterPedidos();

    const indice = pedidos.findIndex(
        pedido => String(pedido.id) === String(id)
    );

    if (indice === -1) {
        return false;
    }

    pedidos[indice].estado = novoEstado;
    pedidos[indice].ultima_atualizacao = new Date().toISOString();

    guardarPedidos(pedidos);

    return true;
}

// Eliminar pedido pelo número
function eliminarPedido(id) {
    const pedidos = obterPedidos();

    const novaLista = pedidos.filter(
        pedido => String(pedido.id) !== String(id)
    );

    if (novaLista.length === pedidos.length) {
        return false;
    }

    guardarPedidos(novaLista);

    return true;
}
