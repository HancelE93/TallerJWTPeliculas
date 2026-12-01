package com.krakedev.taller_jwt.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.krakedev.taller_jwt.dto.PeliculaResponse;
import com.krakedev.taller_jwt.entidad.Favorito;
import com.krakedev.taller_jwt.entidad.Pelicula;
import com.krakedev.taller_jwt.repository.FavoritoRepository;
import com.krakedev.taller_jwt.repository.PeliculaRepository;

@RestController
@RequestMapping("/auth/peliculas")
public class PeliculaController {

	private final PeliculaRepository peliculaRepository;
	private final FavoritoRepository favoritoRepository;

	public PeliculaController(
			PeliculaRepository peliculaRepository,
			FavoritoRepository favoritoRepository) {
		this.peliculaRepository = peliculaRepository;
		this.favoritoRepository = favoritoRepository;
	}

	@PostMapping("/registrar")
	public ResponseEntity<?> registrarPelicula(
			@RequestParam("file") MultipartFile file,
			@RequestParam("titulo") String titulo,
			@RequestParam("director") String director,
			@RequestParam(value = "anio", required = false) Integer anio,
			@RequestParam(value = "genero", required = false) String genero,
			@RequestParam(value = "sinopsis", required = false) String sinopsis,
			@RequestParam(value = "calificacion", required = false) Double calificacion,
			@RequestParam(value = "trailerUrl", required = false) String trailerUrl) {

		if (titulo == null || titulo.isBlank() || director == null || director.isBlank()) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("error", "El título y el director son obligatorios"));
		}

		if (file == null || file.isEmpty() || !esImagenValida(file.getContentType())) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("error", "Debes subir un archivo de imagen válido"));
		}

		try {
			String username = usuarioActual();

			Pelicula pelicula = new Pelicula();
			pelicula.setTitulo(titulo.trim());
			pelicula.setDirector(director.trim());
			pelicula.setAnio(anio != null ? anio : 2024);
			pelicula.setGenero(genero != null && !genero.isBlank() ? genero.trim() : "General");
			pelicula.setSinopsis(sinopsis != null ? sinopsis.trim() : "");
			pelicula.setCalificacion(normalizarCalificacion(calificacion));
			pelicula.setCreadoPor(username);
			pelicula.setTrailerUrl(trailerUrl != null ? trailerUrl.trim() : "");
			pelicula.setMimeType(file.getContentType());
			pelicula.setFoto(file.getBytes());

			Pelicula guardada = peliculaRepository.save(pelicula);

			return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(guardada, false));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(Map.of("error", "Error al procesar el archivo"));
		}
	}

	@GetMapping
	public ResponseEntity<List<PeliculaResponse>> listarPelicula() {
		String username = usuarioActual();
		Set<Integer> favoritasIds = favoritoRepository.findByUsername(username).stream()
				.map(Favorito::getPeliculaId)
				.collect(Collectors.toSet());

		List<PeliculaResponse> lista = peliculaRepository.findAll().stream()
				.map(p -> toResponse(p, favoritasIds.contains(p.getId())))
				.toList();
		return ResponseEntity.ok(lista);
	}

	@GetMapping("/{id}/foto")
	public ResponseEntity<byte[]> obtenerFoto(@PathVariable Integer id) {
		Optional<Pelicula> opt = peliculaRepository.findById(id);
		if (opt.isEmpty() || opt.get().getFoto() == null) {
			return ResponseEntity.notFound().build();
		}

		Pelicula pelicula = opt.get();
		MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
		if (pelicula.getMimeType() != null && !pelicula.getMimeType().isBlank()) {
			try {
				mediaType = MediaType.parseMediaType(pelicula.getMimeType());
			} catch (Exception ignored) {
				mediaType = MediaType.APPLICATION_OCTET_STREAM;
			}
		}

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(mediaType);
		return new ResponseEntity<>(pelicula.getFoto(), headers, HttpStatus.OK);
	}

	@PutMapping("/{id}")
	public ResponseEntity<?> editarPelicula(
			@PathVariable Integer id,
			@RequestParam("titulo") String titulo,
			@RequestParam("director") String director,
			@RequestParam(value = "anio", required = false) Integer anio,
			@RequestParam(value = "genero", required = false) String genero,
			@RequestParam(value = "sinopsis", required = false) String sinopsis,
			@RequestParam(value = "calificacion", required = false) Double calificacion,
			@RequestParam(value = "trailerUrl", required = false) String trailerUrl,
			@RequestParam(value = "file", required = false) MultipartFile file) {

		if (titulo == null || titulo.isBlank() || director == null || director.isBlank()) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("error", "El título y el director son obligatorios"));
		}

		Optional<Pelicula> opt = peliculaRepository.findById(id);
		if (opt.isEmpty()) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(Map.of("error", "Película no encontrada"));
		}

		Pelicula pelicula = opt.get();
		if (!tienePermiso(pelicula)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN)
					.body(Map.of("error", "No tienes permiso para editar esta película"));
		}

		if (file != null && !file.isEmpty() && !esImagenValida(file.getContentType())) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("error", "El archivo debe ser una imagen válida"));
		}

		try {
			pelicula.setTitulo(titulo.trim());
			pelicula.setDirector(director.trim());
			if (anio != null) pelicula.setAnio(anio);
			if (genero != null && !genero.isBlank()) pelicula.setGenero(genero.trim());
			if (sinopsis != null) pelicula.setSinopsis(sinopsis.trim());
			if (calificacion != null) pelicula.setCalificacion(normalizarCalificacion(calificacion));
			if (trailerUrl != null) pelicula.setTrailerUrl(trailerUrl.trim());

			if (file != null && !file.isEmpty()) {
				pelicula.setMimeType(file.getContentType());
				pelicula.setFoto(file.getBytes());
			}

			Pelicula actualizada = peliculaRepository.save(pelicula);
			boolean esFav = favoritoRepository
					.findByUsernameAndPeliculaId(usuarioActual(), id)
					.isPresent();

			return ResponseEntity.ok(toResponse(actualizada, esFav));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(Map.of("error", "Error al actualizar la película"));
		}
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<?> eliminarPelicula(@PathVariable Integer id) {
		Optional<Pelicula> opt = peliculaRepository.findById(id);
		if (opt.isEmpty()) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(Map.of("error", "Película no encontrada"));
		}

		if (!tienePermiso(opt.get())) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN)
					.body(Map.of("error", "No tienes permiso para eliminar esta película"));
		}

		favoritoRepository.deleteByPeliculaId(id);
		peliculaRepository.deleteById(id);
		return ResponseEntity.ok(Map.of("mensaje", "Película eliminada correctamente"));
	}

	@PostMapping("/{id}/favorito")
	public ResponseEntity<?> toggleFavorito(@PathVariable Integer id) {
		if (!peliculaRepository.existsById(id)) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(Map.of("error", "Película no encontrada"));
		}

		String username = usuarioActual();
		Optional<Favorito> existente = favoritoRepository.findByUsernameAndPeliculaId(username, id);

		if (existente.isPresent()) {
			favoritoRepository.delete(existente.get());
			return ResponseEntity.ok(Map.of("esFavorita", false));
		}

		favoritoRepository.save(new Favorito(username, id));
		return ResponseEntity.ok(Map.of("esFavorita", true));
	}

	private PeliculaResponse toResponse(Pelicula p, boolean esFavorita) {
		return new PeliculaResponse(
				p.getId(),
				p.getTitulo(),
				p.getDirector(),
				p.getAnio(),
				p.getGenero() != null ? p.getGenero() : "General",
				p.getSinopsis() != null ? p.getSinopsis() : "",
				p.getCalificacion() != null ? p.getCalificacion() : 5.0,
				p.getCreadoPor(),
				p.getTrailerUrl() != null ? p.getTrailerUrl() : "",
				esFavorita,
				p.getMimeType()
		);
	}

	private String usuarioActual() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		return auth != null ? auth.getName() : "";
	}

	private boolean tienePermiso(Pelicula pelicula) {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		if (auth == null) return false;

		boolean esAdmin = auth.getAuthorities().stream()
				.anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
		if (esAdmin) return true;

		// Películas antiguas sin creador pueden editarse; las nuevas solo por su creador o ADMIN
		return pelicula.getCreadoPor() == null || pelicula.getCreadoPor().equals(auth.getName());
	}

	private double normalizarCalificacion(Double calificacion) {
		if (calificacion == null) return 5.0;
		return Math.max(1.0, Math.min(5.0, calificacion));
	}

	private boolean esImagenValida(String contentType) {
		return contentType != null && contentType.toLowerCase().startsWith("image/");
	}
}
