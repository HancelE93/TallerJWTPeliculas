package com.krakedev.taller_jwt.security;

import java.io.IOException;
import java.util.Collections;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.krakedev.taller_jwt.JwtUtil;
import com.krakedev.taller_jwt.services.TokenBlackListService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final TokenBlackListService blackListService;
    private final JwtUtil jwtUtil;

    public JwtAuthenticationFilter(TokenBlackListService blackListService, JwtUtil jwtUtil) {
        this.blackListService = blackListService;
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        if (blackListService.estaInvalidado(token)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Acceso denegado: Sesion cerrada\"}");
            return;
        }

        DecodedJWT datosToken = jwtUtil.validarToken(token);

        if (datosToken != null) {
            String username = datosToken.getSubject();
            String rolOriginal = datosToken.getClaim("rol").asString();
            if (rolOriginal == null || rolOriginal.isBlank()) {
                rolOriginal = "USER";
            }

            String rolSpring = rolOriginal.startsWith("ROLE_")
                    ? rolOriginal
                    : "ROLE_" + rolOriginal;

            SimpleGrantedAuthority authority = new SimpleGrantedAuthority(rolSpring);

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            username,
                            null,
                            Collections.singleton(authority));

            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }
}
