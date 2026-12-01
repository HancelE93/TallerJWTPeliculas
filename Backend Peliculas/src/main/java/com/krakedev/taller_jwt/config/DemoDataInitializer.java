package com.krakedev.taller_jwt.config;

import java.io.IOException;
import java.util.Optional;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import com.krakedev.taller_jwt.entidad.Pelicula;
import com.krakedev.taller_jwt.entidad.Usuario;
import com.krakedev.taller_jwt.repository.PeliculaRepository;
import com.krakedev.taller_jwt.repository.UsuarioRepository;
import com.krakedev.taller_jwt.services.UsuarioService;

@Component
public class DemoDataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final PeliculaRepository peliculaRepository;

    public DemoDataInitializer(
            UsuarioRepository usuarioRepository,
            UsuarioService usuarioService,
            PeliculaRepository peliculaRepository) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.peliculaRepository = peliculaRepository;
    }

    @Override
    public void run(String... args) {
        crearSiNoExiste("demo", "demo1234", "USER");
        crearSiNoExiste("admin", "admin1234", "ADMIN");

        crearOActualizarPoster(
                "John Wick",
                "Chad Stahelski",
                2014,
                "Acción",
                "Un exasesino a sueldo regresa al inframundo criminal para vengar la pérdida de lo último que le quedaba de su esposa.",
                4.8,
                "https://www.youtube.com/watch?v=C0BMx-qxsP4",
                "posters/john-wick.jpg",
                "image/jpeg");

        crearOActualizarPoster(
                "Mad Max: Fury Road",
                "George Miller",
                2015,
                "Acción",
                "En un mundo postapocalíptico desértico, Max se une a Imperator Furiosa para escapar de un tirano en una persecución implacable.",
                4.9,
                "https://www.youtube.com/watch?v=hEJnMQG9ev8",
                "posters/mad-max.jpg",
                "image/jpeg");

        crearOActualizarPoster(
                "The Dark Knight",
                "Christopher Nolan",
                2008,
                "Superhéroes",
                "Batman debe enfrentar su mayor prueba psicológica y física cuando el Joker desata el caos absoluto en Gotham City.",
                5.0,
                "https://www.youtube.com/watch?v=EXeTwQWrcwY",
                "posters/dark-knight.jpg",
                "image/jpeg");

        crearOActualizarPoster(
                "Spider-Man: Across the Spider-Verse",
                "Joaquim Dos Santos",
                2023,
                "Superhéroes",
                "Miles Morales viaja a través del Multiverso y se encuentra con la Sociedad Arácnida mientras intenta reescribir su propio destino.",
                4.9,
                "https://www.youtube.com/watch?v=cqGjhVJWtEg",
                "posters/spider-verse.jpg",
                "image/jpeg");

        crearOActualizarPoster(
                "The Conjuring",
                "James Wan",
                2013,
                "Terror",
                "Los investigadores paranormales Ed y Lorraine Warren acuden a ayudar a una familia aterrorizada por una presencia oscura en su granja.",
                4.6,
                "https://www.youtube.com/watch?v=k10ETZ41q5o",
                "posters/conjuring.jpg",
                "image/jpeg");

        crearOActualizarPoster(
                "Hereditary",
                "Ari Aster",
                2018,
                "Terror",
                "Tras la muerte de la matriarca, una familia comienza a descubrir oscuros y perturbadores secretos sobre su linaje.",
                4.5,
                "https://www.youtube.com/watch?v=V6wWKNij_1M",
                "posters/hereditary.jpg",
                "image/png");
    }

    private void crearSiNoExiste(String username, String password, String rol) {
        if (usuarioRepository.findByUsername(username).isEmpty()) {
            Usuario usuario = new Usuario();
            usuario.setUsername(username);
            usuario.setPassword(password);
            usuario.setRol(rol);
            usuarioService.guardar(usuario);
        }
    }

    private void crearOActualizarPoster(
            String titulo,
            String director,
            int anio,
            String genero,
            String sinopsis,
            double calificacion,
            String trailerUrl,
            String posterPath,
            String mimeType) {
        byte[] posterBytes = cargarPoster(posterPath);
        if (posterBytes == null) {
            return;
        }

        Optional<Pelicula> existente = peliculaRepository.findByTituloIgnoreCase(titulo);
        if (existente.isPresent()) {
            Pelicula p = existente.get();
            if ("image/svg+xml".equalsIgnoreCase(p.getMimeType()) || p.getFoto() == null) {
                p.setFoto(posterBytes);
                p.setMimeType(mimeType);
                peliculaRepository.save(p);
            }
            return;
        }

        Pelicula p = new Pelicula();
        p.setTitulo(titulo);
        p.setDirector(director);
        p.setAnio(anio);
        p.setGenero(genero);
        p.setSinopsis(sinopsis);
        p.setCalificacion(calificacion);
        p.setCreadoPor("admin");
        p.setTrailerUrl(trailerUrl);
        p.setMimeType(mimeType);
        p.setFoto(posterBytes);
        peliculaRepository.save(p);
    }

    private byte[] cargarPoster(String path) {
        try {
            ClassPathResource resource = new ClassPathResource(path);
            return resource.getInputStream().readAllBytes();
        } catch (IOException e) {
            return null;
        }
    }
}
