const API = "https://jsonplaceholder.typicode.com";

const contenedor = document.getElementById("contenedor");
const titulo = document.getElementById("titulo");

document.addEventListener("DOMContentLoaded", () => {
    obtenerUsuarios();
});

async function obtenerUsuarios() {
    try {
        const respuesta = await fetch(`${API}/users`);
        const usuarios = await respuesta.json();

        contenedor.innerHTML = "";
        titulo.textContent = "Lista de usuarios";

        usuarios.forEach(usuario => {
            contenedor.innerHTML += `
                <div class="card" onclick="verMenuUsuario(${usuario.id}, '${usuario.name}')">
                    <h3>${usuario.name}</h3>
                    <p><strong>Usuario:</strong> ${usuario.username}</p>
                    <p><strong>Email:</strong> ${usuario.email}</p>
                    <p><strong>Ciudad:</strong> ${usuario.address.city}</p>
                    <p>Haz clic para ver sus opciones</p>
                </div>
            `;
        });
    } catch (error) {
        contenedor.innerHTML = "<p>Error al cargar los usuarios.</p>";
        console.log(error);
    }
}

function verMenuUsuario(userId, userName) {
    contenedor.innerHTML = `
        <div class="card" onclick="obtenerPosts(${userId})">
            <h3>Ver Publicaciones</h3>
            <p>Explora los posts escritos por ${userName}.</p>
        </div>
        <div class="card" onclick="obtenerAlbums(${userId})">
            <h3>Ver Álbumes</h3>
            <p>Explora las galerías de fotos de ${userName}.</p>
        </div>
    `;
    titulo.textContent = `Panel de: ${userName}`;
    mostrarBotonInicio();
}

async function obtenerPosts(userId) {
    try {
        const respuesta = await fetch(`${API}/posts?userId=${userId}`);
        const posts = await respuesta.json();

        contenedor.innerHTML = "";
        titulo.textContent = "Publicaciones del usuario";

        posts.forEach(post => {
            contenedor.innerHTML += `
                <div class="card" onclick="obtenerComentarios(${post.id}, ${userId})">
                    <h3>${post.title}</h3>
                    <p>${post.body}</p>
                    <p><strong>Haz clic para ver los comentarios</strong></p>
                </div>
            `;
        });

        mostrarBotonInicio();
    } catch (error) {
        console.log(error);
    }
}

async function obtenerComentarios(postId, userId) {
    try {
        const respuesta = await fetch(`${API}/comments?postId=${postId}`);
        const comentarios = await respuesta.json();

        contenedor.innerHTML = "";
        titulo.textContent = "Comentarios de la publicación";

        comentarios.forEach(comentario => {
            contenedor.innerHTML += `
                <div class="card">
                    <h3>${comentario.name}</h3>
                    <p><strong>Email:</strong> ${comentario.email}</p>
                    <p>${comentario.body}</p>
                </div>
            `;
        });

        mostrarBotonInicio();
    } catch (error) {
        console.log(error);
    }
}

async function obtenerAlbums(userId) {
    try {
        const respuesta = await fetch(`${API}/albums?userId=${userId}`);
        const albums = await respuesta.json();

        contenedor.innerHTML = "";
        titulo.textContent = "Álbumes del usuario";

        albums.forEach(album => {
            contenedor.innerHTML += `
                <div class="card" onclick="obtenerFotos(${album.id})">
                    <h3>${album.title}</h3>
                    <p>Álbum número: ${album.id}</p>
                    <p><strong>Haz clic para ver las fotos</strong></p>
                </div>
            `;
        });

        mostrarBotonInicio();
    } catch (error) {
        console.log(error);
    }
}

async function obtenerFotos(albumId) {
    try {
        const respuesta = await fetch(`${API}/photos?albumId=${albumId}`);
        const fotos = await respuesta.json();

        contenedor.innerHTML = "";
        titulo.textContent = "Fotos del álbum";

        fotos.forEach(foto => {
            contenedor.innerHTML += `
                <div class="card">
                    <img src="${foto.thumbnailUrl}" alt="${foto.title}">
                    <p>${foto.title}</p>
                </div>
            `;
        });

        mostrarBotonInicio();
    } catch (error) {
        console.log(error);
    }
}

function mostrarBotonInicio() {
    if (!document.getElementById("btnInicio")) {
        const main = document.querySelector("main");
        const boton = document.createElement("button");
        boton.id = "btnInicio";
        boton.className = "btn-subtle theme-accent";
        boton.textContent = "⬅ Volver a la lista de usuarios";
        boton.style.margin = "20px 0";
        boton.onclick = obtenerUsuarios;
        
        main.insertBefore(boton, contenedor);
    }
}