const inputBuscar = document.getElementById('input-buscar');
const btnBuscar = document.getElementById('btn-buscar');
const btnTodos = document.getElementById('btn-todos');
const gridPokemones = document.getElementById('grid-pokemones');
const estadoCarga = document.getElementById('estado-carga');
const paginacion = document.getElementById('paginacion');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const infoPagina = document.getElementById('info-pagina');

const limite = 20;
let offset = 0;

async function cargarPagina() {
    estadoCarga.textContent = 'Cargando Pokémon...';
    gridPokemones.innerHTML = '';
    paginacion.classList.remove('oculto');

    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limite}&offset=${offset}`);
        const data = await res.json();

        const detalles = await Promise.all(
            data.results.map(async (item) => {
                const r = await fetch(item.url);
                return r.json();
            })
        );

        estadoCarga.textContent = '';
        renderizarPokemones(detalles);
        actualizarPaginacion(data.count);
    } catch (err) {
        estadoCarga.textContent = 'Error al conectar con PokeAPI.';
    }
}

async function buscarPokemon() {
    const query = inputBuscar.value.trim().toLowerCase();
    if (!query) {
        offset = 0;
        cargarPagina();
        return;
    }

    estadoCarga.textContent = 'Buscando Pokémon...';
    gridPokemones.innerHTML = '';
    paginacion.classList.add('oculto');

    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(query)}`);
        if (!res.ok) {
            estadoCarga.textContent = 'No se encontró ese Pokémon. Verifica el nombre o número.';
            return;
        }
        const poke = await res.json();
        estadoCarga.textContent = '';
        renderizarPokemones([poke]);
    } catch (err) {
        estadoCarga.textContent = 'Error al buscar el Pokémon.';
    }
}

function renderizarPokemones(lista) {
    gridPokemones.innerHTML = '';
    lista.forEach((poke) => {
        const imgUrl = poke.sprites.other['official-artwork'].front_default || poke.sprites.front_default;
        const tiposHtml = poke.types
            .map((t) => `<span class="tipo-badge">${t.type.name}</span>`)
            .join('');
        const hp = poke.stats.find((s) => s.stat.name === 'hp')?.base_stat ?? '-';
        const atk = poke.stats.find((s) => s.stat.name === 'attack')?.base_stat ?? '-';

        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
            <span class="numero-poke">#${String(poke.id).padStart(3, '0')}</span>
            <img src="${imgUrl}" alt="${poke.name}">
            <h2>${poke.name}</h2>
            <div class="tipos">${tiposHtml}</div>
            <div class="stats">HP: ${hp} | ATK: ${atk}</div>
        `;
        gridPokemones.appendChild(tarjeta);
    });
}

function actualizarPaginacion(total) {
    const paginaActual = Math.floor(offset / limite) + 1;
    const totalPaginas = Math.ceil(total / limite);
    infoPagina.textContent = `Página ${paginaActual} de ${totalPaginas}`;
    btnPrev.disabled = offset <= 0;
    btnNext.disabled = offset + limite >= total;
}

btnBuscar.addEventListener('click', buscarPokemon);
inputBuscar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') buscarPokemon();
});
btnTodos.addEventListener('click', () => {
    inputBuscar.value = '';
    offset = 0;
    cargarPagina();
});

btnPrev.addEventListener('click', () => {
    if (offset >= limite) {
        offset -= limite;
        cargarPagina();
    }
});

btnNext.addEventListener('click', () => {
    offset += limite;
    cargarPagina();
});

cargarPagina();