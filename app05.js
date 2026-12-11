const inputBuscar = document.getElementById('input-buscar');
const selectMoneda = document.getElementById('select-moneda');
const btnActualizar = document.getElementById('btn-actualizar');
const gridCriptos = document.getElementById('grid-criptos');
const estadoCarga = document.getElementById('estado-carga');

let monedasData = [];

async function cargarCriptos() {
    const vsCurrency = selectMoneda.value;
    estadoCarga.textContent = 'Cargando criptomonedas...';
    gridCriptos.innerHTML = '';

    try {
        const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${vsCurrency}&order=market_cap_desc&per_page=24&page=1&sparkline=false&price_change_percentage=24h`;
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error();
        }
        monedasData = await res.json();
        estadoCarga.textContent = '';
        filtrarYRenderizar();
    } catch (err) {
        estadoCarga.textContent = 'No se pudieron cargar las monedas en este momento. Intenta de nuevo en unos segundos.';
    }
}

function filtrarYRenderizar() {
    const termino = inputBuscar.value.trim().toLowerCase();
    const vsCurrency = selectMoneda.value.toUpperCase();
    gridCriptos.innerHTML = '';

    const filtradas = monedasData.filter((coin) =>
        coin.name.toLowerCase().includes(termino) || coin.symbol.toLowerCase().includes(termino)
    );

    if (filtradas.length === 0) {
        estadoCarga.textContent = 'No hay criptomonedas que coincidan con tu búsqueda.';
        return;
    }

    estadoCarga.textContent = '';

    filtradas.forEach((coin) => {
        const cambio = coin.price_change_percentage_24h ?? 0;
        const claseCambio = cambio >= 0 ? 'cambio-positivo' : 'cambio-negativo';
        const signo = cambio >= 0 ? '+' : '';
        const precioFormateado = coin.current_price.toLocaleString('en-US', {
            minimumFractionDigits: coin.current_price < 1 ? 4 : 2,
            maximumFractionDigits: coin.current_price < 1 ? 4 : 2
        });
        const capFormateada = coin.market_cap.toLocaleString('en-US');

        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
            <div class="tarjeta-cabecera">
                <img src="${coin.image}" alt="${coin.name}">
                <div>
                    <h2>${coin.name}</h2>
                    <span>${coin.symbol}</span>
                </div>
            </div>
            <div class="precio">${precioFormateado} ${vsCurrency}</div>
            <div class="${claseCambio}">${signo}${cambio.toFixed(2)}% (24h)</div>
            <div class="dato-extra">Cap. de mercado: ${capFormateada} ${vsCurrency}</div>
        `;
        gridCriptos.appendChild(tarjeta);
    });
}

btnActualizar.addEventListener('click', cargarCriptos);
selectMoneda.addEventListener('change', cargarCriptos);
inputBuscar.addEventListener('input', filtrarYRenderizar);

cargarCriptos();