package com.krakedev.taller_jwt.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.krakedev.taller_jwt.entidad.Pelicula;

public interface PeliculaRepository extends JpaRepository<Pelicula, Integer> {

    boolean existsByTituloIgnoreCase(String titulo);

    Optional<Pelicula> findByTituloIgnoreCase(String titulo);
}
