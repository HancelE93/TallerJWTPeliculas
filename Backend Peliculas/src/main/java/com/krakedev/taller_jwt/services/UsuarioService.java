package com.krakedev.taller_jwt.services;

import java.util.Optional;

import org.mindrot.jbcrypt.BCrypt;
import org.springframework.stereotype.Service;

import com.krakedev.taller_jwt.entidad.Usuario;
import com.krakedev.taller_jwt.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    // Inyección por constructor
    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    // Guardar usuario
    public Usuario guardar(Usuario usuario) {
    	String contrasenaEncriptada = BCrypt.hashpw(usuario.getPassword(), BCrypt.gensalt());
    	
    	usuario.setPassword(contrasenaEncriptada);
        return usuarioRepository.save(usuario);
    }

    // Autenticar usuario
    public boolean autenticar(String username, String password) {

        Optional<Usuario> usuarioEncontrado =
                usuarioRepository.findByUsername(username);

        if (usuarioEncontrado.isPresent()) {

            Usuario usuario = usuarioEncontrado.get();

            if (BCrypt.checkpw(password, usuario.getPassword())) {
                return true;
            }
        }

        return false;
    }
}
