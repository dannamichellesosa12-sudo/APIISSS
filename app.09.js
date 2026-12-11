const inputBuscar = document.getElementById('input-buscar');
const inputPublicKey = document.getElementById('input-public-key');
const inputHash = document.getElementById('input-hash');
const btnBuscar = document.getElementById('btn-buscar');
const btnTodos = document.getElementById('btn-todos');
const gridPersonajes = document.getElementById('grid-personajes');
const estadoCarga = document.getElementById('estado-carga');

let personajesCache = [];

const personajesRespaldo = [
    {
        name: 'Spider-Man',
        description: 'Mordido por una araña radiactiva, Peter Parker obtiene habilidades arácnidas para proteger Nueva York.',
        thumbnail: { path: 'https://i.annihil.us/u/prod/marvel/i/mg/3/50/526548a343e4b', extension: 'jpg' },
        comics: { available: 4200 }
    },
    {
        name: 'Iron Man',
        description: 'El genio multimillonario Tony Stark construye una armadura motorizada de alta tecnología.',
        thumbnail: { path: 'https://i.annihil.us/u/prod/marvel/i/mg/9/c0/527bb7b37ff55', extension: 'jpg' },
        comics: { available: 2900 }
    },
    {
        name: 'Captain America',
        description: 'Steve Rogers recibe el suero del supersoldado y lucha por la libertad con su escudo de vibranio.',
        thumbnail: { path: 'https://i.annihil.us/u/prod/marvel/i/mg/3/50/537ba56d31087', extension: 'jpg' },
        comics: { available: 3400 }
    },
    {
        name: 'Thor',
        description: 'El príncipe asgardiano del trueno empuña el martillo Mjolnir en defensa de los Nueve Reinos.',
        thumbnail: { path: 'https://i.annihil.us/u/prod/marvel/i/mg/d/d0/5269657a74350', extension: 'jpg' },
        comics: { available: 2100 }
    },
    {
        name: 'Hulk',
        description: 'La exposición a rayos gamma transforma a Bruce Banner en un gigante de fuerza descomunal.',
        thumbnail: { path: 'https://i.annihil.us/u/prod/marvel/i/mg/5/a0/538615ca33ab0', extension: 'jpg' },
        comics: { available: 1850 }
    },
    {
        name: 'Black Widow',
        description: 'Natasha Romanoff es una experta espía y combatiente de élite de S.H.I.E.L.D. y los Vengadores.',
        thumbnail: { path: 'https://i.annihil.us/u/prod/marvel/i/mg/f/30/50fecad1f395b', extension: 'jpg' },
        comics: { available: 1100 }
    }
];

async function cargarPersonajes(nombre = '') {
    estadoCarga.textContent = 'Cargando personajes...';
    gridPersonajes.innerHTML = '';

    const pubKey = inputPublicKey.value.trim();
    const hash = inputHash.value.trim();

    if (pubKey && hash) {
        try {
            const ts = '1';
            const params = new URLSearchParams({ ts, apikey: pubKey, hash, limit: '20' });
            if (nombre) params.append('nameStartsWith', nombre);

            const res = await fetch(`https://gateway.marvel.com/v1/public/characters?${params.toString()}`);
            const data = await res.json();

            if (res.ok && data.data && Array.isArray(data.data.results) && data.data.results.length > 0) {
                personajesCache = data.data.results;
                renderizar(personajesCache);
                return;
            }
        } catch (err) {}
    }

    personajesCache = personajesRespaldo;
    const filtrados = nombre
        ? personajesCache.filter((p) => p.name.toLowerCase().includes(nombre.toLowerCase()))
        : personajesCache;

    if (filtrados.length === 0) {
        estadoCarga.textContent = 'No se encontraron personajes con ese nombre.';
        return;
    }

    estadoCarga.textContent = '';
    renderizar(filtrados);
}

function renderizar(lista) {
    gridPersonajes.innerHTML = '';
    estadoCarga.textContent = '';

    lista.forEach((p) => {
        const imgUrl = p.thumbnail && p.thumbnail.path
            ? `${p.thumbnail.path.replace('http://', 'https://')}.${p.thumbnail.extension}`
            : '';
        const comicsCount = p.comics && typeof p.comics.available === 'number' ? p.comics.available : 0;

        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
            <img src="${imgUrl}" alt="${p.name}">
            <div class="tarjeta-cuerpo">
                <h2>${p.name}</h2>
                <p>${p.description || 'Sin descripción disponible.'}</p>
                <p style="margin-top:8px;"><strong>Cómics:</strong> ${comicsCount}</p>
            </div>
        `;
        gridPersonajes.appendChild(tarjeta);
    });
}

btnBuscar.addEventListener('click', () => {
    cargarPersonajes(inputBuscar.value.trim());
});

inputBuscar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        cargarPersonajes(inputBuscar.value.trim());
    }
});

btnTodos.addEventListener('click', () => {
    inputBuscar.value = '';
    cargarPersonajes('');
});

cargarPersonajes('');