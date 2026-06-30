package com.krakedev.taller_jwt.controller;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.krakedev.taller_jwt.entidad.Pelicula;
import com.krakedev.taller_jwt.repository.PeliculaRepository;

@RestController
@RequestMapping("/auth/peliculas")
@CrossOrigin(origins = "http://localhost:5173")
public class PeliculaController {

	 private final PeliculaRepository peliculaRepository;

	 public PeliculaController(PeliculaRepository peliculaRepository) {
		super();
		this.peliculaRepository = peliculaRepository;
	 }
	 
	 
	 @PostMapping("/registrar")
	    public ResponseEntity<?> registrarPelicula(
	            @RequestParam("file") MultipartFile file,
	            @RequestParam("titulo") String titulo,
	            @RequestParam("director") String director
	    ) {
	        try {
	            Pelicula pelicula = new Pelicula();

	            pelicula.setTitulo(titulo);
	            pelicula.setDirector(director);
	            pelicula.setMimeType(file.getContentType());
	            pelicula.setFoto(file.getBytes());

	            peliculaRepository.save(pelicula);

	            return ResponseEntity
	                    .status(HttpStatus.CREATED)
	                    .body("Pelicula registrada con éxito");

	        } catch (Exception e) {
	            return ResponseEntity
	                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
	                    .body("Error al procesar el archivo");
	        }
	    }

	    @GetMapping
	    public ResponseEntity<?> listarPelicula() {
	        List<Pelicula> lista = peliculaRepository.findAll();

	        for (Pelicula p : lista) {
	            p.setFoto(null);
	        }

	        return ResponseEntity.ok(lista);
	    }

	    @GetMapping("/{id}/foto")
	    public ResponseEntity<byte[]> obtenerFoto(@PathVariable Integer id) {

	        Pelicula pelicula = peliculaRepository.findById(id)
	                .orElseThrow(() -> new RuntimeException("Pelicula no encontrada"));

	        HttpHeaders headers = new HttpHeaders();
	        headers.setContentType(MediaType.parseMediaType(pelicula.getMimeType()));

	        return new ResponseEntity<>(
	                pelicula.getFoto(),
	                headers,
	                HttpStatus.OK
	        );
	    }
	    
	    @PutMapping("/{id}")
	    public ResponseEntity<?> editarPelicula(
	            @PathVariable Integer id,
	            @RequestParam("titulo") String titulo,
	            @RequestParam("director") String director,
	            @RequestParam(value = "file", required = false) MultipartFile file
	    ) {

	        try {

	            Pelicula pelicula = peliculaRepository.findById(id)
	                    .orElseThrow(() -> new RuntimeException("Película no encontrada"));

	            pelicula.setTitulo(titulo);
	            pelicula.setDirector(director);

	            // Solo actualiza la imagen si el usuario subió una nueva
	            if (file != null && !file.isEmpty()) {
	                pelicula.setMimeType(file.getContentType());
	                pelicula.setFoto(file.getBytes());
	            }

	            peliculaRepository.save(pelicula);

	            return ResponseEntity.ok("Película actualizada correctamente");

	        } catch (Exception e) {
	            return ResponseEntity
	                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
	                    .body("Error al actualizar la película");
	        }
	    }
	    
	    @DeleteMapping("/{id}")
	    public ResponseEntity<?> eliminarPelicula(@PathVariable Integer id) {

	        if (!peliculaRepository.existsById(id)) {
	            return ResponseEntity
	                    .status(HttpStatus.NOT_FOUND)
	                    .body("Película no encontrada");
	        }

	        peliculaRepository.deleteById(id);

	        return ResponseEntity.ok("Película eliminada correctamente");
	    }
	}
