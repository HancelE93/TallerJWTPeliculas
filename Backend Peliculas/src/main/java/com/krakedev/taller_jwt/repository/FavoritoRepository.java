package com.krakedev.taller_jwt.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.krakedev.taller_jwt.entidad.Favorito;

public interface FavoritoRepository extends JpaRepository<Favorito, Long> {

    List<Favorito> findByUsername(String username);

    Optional<Favorito> findByUsernameAndPeliculaId(String username, Integer peliculaId);

    @Transactional
    void deleteByPeliculaId(Integer peliculaId);
}
