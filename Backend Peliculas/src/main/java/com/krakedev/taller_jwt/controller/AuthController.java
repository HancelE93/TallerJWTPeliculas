package com.krakedev.taller_jwt.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.krakedev.taller_jwt.JwtUtil;
import com.krakedev.taller_jwt.entidad.Usuario;
import com.krakedev.taller_jwt.repository.UsuarioRepository;
import com.krakedev.taller_jwt.services.TokenBlackListService;
import com.krakedev.taller_jwt.services.UsuarioService;

@RestController
@RequestMapping("/auth")
public class AuthController {

	private final UsuarioService usuarioService;
	private final UsuarioRepository usuarioRepository;
	private final TokenBlackListService blackListService;
	private final JwtUtil jwtUtil;

	public AuthController(
			UsuarioService usuarioService,
			UsuarioRepository usuarioRepository,
			TokenBlackListService blackListService,
			JwtUtil jwtUtil) {
		this.usuarioService = usuarioService;
		this.usuarioRepository = usuarioRepository;
		this.blackListService = blackListService;
		this.jwtUtil = jwtUtil;
	}

	@PostMapping("/registrar")
	public ResponseEntity<?> registrar(@RequestBody Usuario usuario) {
		if (usuario.getUsername() == null || usuario.getUsername().isBlank()
				|| usuario.getPassword() == null || usuario.getPassword().isBlank()) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("error", "Usuario y contraseña obligatorios"));
		}

		String username = usuario.getUsername().trim();
		if (usuarioRepository.findByUsername(username).isPresent()) {
			return ResponseEntity.status(HttpStatus.CONFLICT)
					.body(Map.of("error", "El nombre de usuario ya existe"));
		}

		// Por seguridad, el registro público siempre asigna rol USER
		usuario.setUsername(username);
		usuario.setRol("USER");

		Usuario usuarioNuevo = usuarioService.guardar(usuario);

		return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
				"id", usuarioNuevo.getId(),
				"username", usuarioNuevo.getUsername(),
				"rol", usuarioNuevo.getRol()
		));
	}

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody Map<String, String> credenciales) {
		String username = credenciales.get("username");
		String password = credenciales.get("password");

		if (username == null || username.isBlank() || password == null || password.isBlank()) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("error", "Debes ingresar usuario y contraseña"));
		}

		boolean autenticado = usuarioService.autenticar(username.trim(), password);

		if (autenticado) {
			Usuario usuario = usuarioRepository.findByUsername(username.trim()).orElseThrow();
			String token = jwtUtil.generarToken(usuario.getUsername(), usuario.getRol());
			return ResponseEntity.ok(Map.of("token", token));
		}

		return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.body(Map.of("error", "Usuario o contraseña incorrectos"));
	}

	@GetMapping("/perfil")
	public ResponseEntity<?> verPerfil() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		String usuario = auth.getName();
		String rol = auth.getAuthorities().stream()
				.findFirst()
				.map(a -> a.getAuthority())
				.orElse("ROLE_USER");

		return ResponseEntity.ok(Map.of(
				"mensaje", "Bienvenido al sistema protegido por Spring Security",
				"usuario", usuario,
				"rol", rol,
				"status", "activo"
		));
	}

	@PostMapping("/logout")
	public ResponseEntity<?> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
		if (authHeader != null && authHeader.startsWith("Bearer ")) {
			String token = authHeader.substring(7);
			blackListService.invalidarToken(token);
			return ResponseEntity.ok(Map.of("mensaje", "Sesión cerrada exitosamente"));
		}
		return ResponseEntity.status(HttpStatus.BAD_REQUEST)
				.body(Map.of("error", "Token no proporcionado"));
	}

	@GetMapping("/dashboard")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> adminDashboard() {
		String usuario = SecurityContextHolder.getContext().getAuthentication().getName();
		return ResponseEntity.ok(Map.of(
				"mensaje", "Bienvenido al panel de administradores",
				"admin", usuario
		));
	}
}
