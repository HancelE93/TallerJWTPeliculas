package com.krakedev.taller_jwt;

import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;

@Component
public class JwtUtil {

	private static final String EMISOR = "KrakeDevBackend";

	private final String claveSecreta;
	private final long tiempoExpiracion;

	public JwtUtil(
			@Value("${jwt.secret}") String claveSecreta,
			@Value("${jwt.expiration-ms:3600000}") long tiempoExpiracion) {
		this.claveSecreta = claveSecreta;
		this.tiempoExpiracion = tiempoExpiracion;
	}

	public String generarToken(String username, String rol) {
		Algorithm algoritmo = Algorithm.HMAC256(claveSecreta);
		long tiempoActual = System.currentTimeMillis();
		Date fechaExpiracion = new Date(tiempoActual + tiempoExpiracion);

		return JWT.create()
				.withIssuer(EMISOR)
				.withSubject(username)
				.withIssuedAt(new Date(tiempoActual))
				.withExpiresAt(fechaExpiracion)
				.withClaim("rol", rol)
				.sign(algoritmo);
	}

	public DecodedJWT validarToken(String token) {
		try {
			Algorithm algoritmo = Algorithm.HMAC256(claveSecreta);
			JWTVerifier verificador = JWT.require(algoritmo).withIssuer(EMISOR).build();
			return verificador.verify(token);
		} catch (Exception e) {
			return null;
		}
	}
}
