package com.krakedev.taller_jwt.dto;

public record PeliculaResponse(
		Integer id,
		String titulo,
		String director,
		Integer anio,
		String genero,
		String sinopsis,
		Double calificacion,
		String creadoPor,
		String trailerUrl,
		boolean esFavorita,
		String mimeType
) {}
