const inputBuscar = document.getElementById('input-buscar');
const btnBuscar = document.getElementById('btn-buscar');
const btnTodos = document.getElementById('btn-todos');
const gridPersonajes = document.getElementById('grid-personajes');
const estadoCarga = document.getElementById('estado-carga');

let personajesCache = [];

async function cargarPersonajes() {
    estadoCarga.textContent = 'Cargando personajes...';
    gridPersonajes.innerHTML = '';

    try {
        const res = await fetch('https://breakingbadapi.com/api/characters');
        if (!res.ok) {
            throw new Error();
        }
        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) {
            throw new Error();
        }
        personajesCache = data;
        estadoCarga.textContent = '';
        renderizar(personajesCache);
    } catch (err) {
        estadoCarga.textContent = 'La API clásica de Breaking Bad no respondió; cargando respaldo...';
        cargarRespaldo();
    }
}

function cargarRespaldo() {
    personajesCache = [
        {
            char_id: 1,
            name: 'Walter White',
            nickname: 'Heisenberg',
            status: 'Presumed dead',
            portrayed: 'Bryan Cranston',
            occupation: ['Profesor de química', 'Fabricante'],
            img: 'https://images.amcnetworks.com/amc.com/wp-content/uploads/2015/04/cast_bb_700x1000_walter-white-lg.jpg'
        },
        {
            char_id: 2,
            name: 'Jesse Pinkman',
            nickname: "Cap'n Cook",
            status: 'Alive',
            portrayed: 'Aaron Paul',
            occupation: ['Cocinería', 'Socio'],
            img: 'https://images.amcnetworks.com/amc.com/wp-content/uploads/2015/04/cast_bb_700x1000_jesse-pinkman-lg.jpg'
        },
        {
            char_id: 3,
            name: 'Skyler White',
            nickname: 'Skyler',
            status: 'Alive',
            portrayed: 'Anna Gunn',
            occupation: ['Contadora'],
            img: 'https://images.amcnetworks.com/amc.com/wp-content/uploads/2015/04/cast_bb_700x1000_skyler-white-lg.jpg'
        },
        {
            char_id: 4,
            name: 'Hank Schrader',
            nickname: 'ASAC Schrader',
            status: 'Deceased',
            portrayed: 'Dean Norris',
            occupation: ['Agente de la DEA'],
            img: 'https://images.amcnetworks.com/amc.com/wp-content/uploads/2015/04/cast_bb_700x1000_hank-schrader-lg.jpg'
        },
        {
            char_id: 6,
            name: 'Mike Ehrmantraut',
            nickname: 'Mike',
            status: 'Deceased',
            portrayed: 'Jonathan Banks',
            occupation: ['Investigador privado', 'Seguridad'],
            img: 'https://images.amcnetworks.com/amc.com/wp-content/uploads/2015/04/cast_bb_700x1000_mike-ehrmantraut-lg.jpg'
        },
        {
            char_id: 8,
            name: 'Saul Goodman',
            nickname: 'Jimmy McGill',
            status: 'Alive',
            portrayed: 'Bob Odenkirk',
            occupation: ['Abogado criminalista'],
            img: 'https://images.amcnetworks.com/amc.com/wp-content/uploads/2015/04/cast_bb_700x1000_saul-goodman-lg.jpg'
        }
    ];
    estadoCarga.textContent = '';
    renderizar(personajesCache);
}

function renderizar(lista) {
    gridPersonajes.innerHTML = '';
    if (lista.length === 0) {
        estadoCarga.textContent = 'No se encontraron personajes con ese nombre.';
        return;
    }
    estadoCarga.textContent = '';

    lista.forEach((p) => {
        const ocupacion = Array.isArray(p.occupation) ? p.occupation.join(', ') : (p.occupation || 'N/A');
        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
            <img src="${p.img}" alt="${p.name}">
            <div class="tarjeta-cuerpo">
                <h2>${p.name}</h2>
                <p><strong>Apodo:</strong> ${p.nickname || 'N/A'}</p>
                <p><strong>Estado:</strong> ${p.status || 'N/A'}</p>
                <p><strong>Actor:</strong> ${p.portrayed || 'N/A'}</p>
                <p><strong>Ocupación:</strong> ${ocupacion}</p>
            </div>
        `;
        gridPersonajes.appendChild(tarjeta);
    });
}

function buscarPersonaje() {
    const q = inputBuscar.value.trim().toLowerCase();
    if (!q) {
        renderizar(personajesCache);
        return;
    }
    const filtrados = personajesCache.filter((p) =>
        p.name.toLowerCase().includes(q) || (p.nickname && p.nickname.toLowerCase().includes(q))
    );
    renderizar(filtrados);
}

btnBuscar.addEventListener('click', buscarPersonaje);
inputBuscar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') buscarPersonaje();
});
btnTodos.addEventListener('click', () => {
    inputBuscar.value = '';
    renderizar(personajesCache);
});

cargarPersonajes();