package com.krakedev.taller_jwt;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

import com.auth0.jwt.interfaces.DecodedJWT;

class JwtUtilTest {

    private final JwtUtil jwtUtil = new JwtUtil("ClaveDePruebaSeguraParaTestsUnitarios123456!", 3600000L);

    @Test
    void generarYValidarTokenExitosamente() {
        String token = jwtUtil.generarToken("demo", "USER");
        assertNotNull(token);

        DecodedJWT decoded = jwtUtil.validarToken(token);
        assertNotNull(decoded);
        assertEquals("demo", decoded.getSubject());
        assertEquals("USER", decoded.getClaim("rol").asString());
    }

    @Test
    void tokenInvalidoRetornaNull() {
        assertNull(jwtUtil.validarToken("token.invalido.123"));
    }

    @Test
    void tokenExpiradoRetornaNull() {
        JwtUtil jwtExpirado = new JwtUtil("ClaveDePruebaSeguraParaTestsUnitarios123456!", -1000L);
        String token = jwtExpirado.generarToken("demo", "USER");
        assertNull(jwtExpirado.validarToken(token));
    }
}
