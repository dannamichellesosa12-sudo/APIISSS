const inputBuscar = document.getElementById('input-buscar');
const selectEstado = document.getElementById('select-estado');
const btnFiltrar = document.getElementById('btn-filtrar');
const gridPersonajes = document.getElementById('grid-personajes');
const estadoCarga = document.getElementById('estado-carga');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const infoPagina = document.getElementById('info-pagina');

let paginaActual = 1;
let totalPaginas = 1;
let nombreFiltro = '';
let estadoFiltro = '';

async function cargarPersonajes() {
    estadoCarga.textContent = 'Cargando personajes...';
    gridPersonajes.innerHTML = '';

    const params = new URLSearchParams();
    params.append('page', paginaActual);
    if (nombreFiltro) params.append('name', nombreFiltro);
    if (estadoFiltro) params.append('status', estadoFiltro);

    try {
        const res = await fetch(`https://rickandmortyapi.com/api/character?${params.toString()}`);
        const data = await res.json();

        if (!res.ok || data.error) {
            estadoCarga.textContent = 'No se encontraron personajes con ese filtro.';
            totalPaginas = 1;
            actualizarPaginacion();
            return;
        }

        totalPaginas = data.info.pages;
        estadoCarga.textContent = '';
        renderizarPersonajes(data.results);
        actualizarPaginacion();
    } catch (err) {
        estadoCarga.textContent = 'Error al conectar con la API de Rick and Morty.';
    }
}

function renderizarPersonajes(personajes) {
    personajes.forEach((personaje) => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
            <img src="${personaje.image}" alt="${personaje.name}">
            <div class="tarjeta-cuerpo">
                <h2>${personaje.name}</h2>
                <p><strong>Estado:</strong> ${personaje.status}</p>
                <p><strong>Especie:</strong> ${personaje.species}</p>
                <p><strong>Origen:</strong> ${personaje.origin.name}</p>
            </div>
        `;
        gridPersonajes.appendChild(tarjeta);
    });
}

function actualizarPaginacion() {
    infoPagina.textContent = `Página ${paginaActual} de ${totalPaginas}`;
    btnPrev.disabled = paginaActual <= 1;
    btnNext.disabled = paginaActual >= totalPaginas;
}

btnFiltrar.addEventListener('click', () => {
    paginaActual = 1;
    nombreFiltro = inputBuscar.value.trim();
    estadoFiltro = selectEstado.value;
    cargarPersonajes();
});

inputBuscar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        paginaActual = 1;
        nombreFiltro = inputBuscar.value.trim();
        estadoFiltro = selectEstado.value;
        cargarPersonajes();
    }
});

btnPrev.addEventListener('click', () => {
    if (paginaActual > 1) {
        paginaActual--;
        cargarPersonajes();
    }
});

btnNext.addEventListener('click', () => {
    if (paginaActual < totalPaginas) {
        paginaActual++;
        cargarPersonajes();
    }
});

cargarPersonajes();