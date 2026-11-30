package com.medscan.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medscan.backend.Model.Funcao;
import com.medscan.backend.Model.NivelAcesso;
import com.medscan.backend.Model.Usuario;
import com.medscan.backend.Repository.JPA.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class UsuarioSessaoTest {

    private static final String EMAIL = "usuario@example.com";

    @LocalServerPort
    private int port;

    @Autowired
    private ObjectMapper mapper;

    @Autowired
    private PasswordEncoder encoder;

    @MockitoBean
    private UsuarioRepository repository;

    private final HttpClient client = HttpClient.newHttpClient();

    @BeforeEach
    void cadastrarUsuarioDeTeste() {
        Funcao funcao = new Funcao();
        funcao.setNome("Paciente");
        NivelAcesso nivel = new NivelAcesso();
        nivel.setFuncao(funcao);
        Usuario usuario = new Usuario();
        usuario.setId(42L);
        usuario.setEmail(EMAIL);
        usuario.setSenha(encoder.encode("senha-valida"));
        usuario.setNivelAcesso(nivel);
        when(repository.findUsuarioByEmailEqualsIgnoreCase(EMAIL)).thenReturn(Optional.of(usuario));
    }

    @Test
    void loginMantemOMesmoUsuarioPeloCookie() throws Exception {
        var login = login(EMAIL, "senha-valida");
        assertEquals(200, login.statusCode());
        String cookie = login.headers().allValues("Set-Cookie").stream()
                .filter(value -> value.startsWith("JSESSIONID="))
                .findFirst().orElseThrow().split(";", 2)[0];

        var sessao = enviar(requisicao("usuarioSession").header("Cookie", cookie).GET().build());
        assertEquals(200, sessao.statusCode());
        var usuario = mapper.readTree(sessao.body()).path("usuario");
        assertEquals(mapper.readTree(login.body()).path("usuario"), usuario);
        assertEquals(42L, usuario.path("id").asLong());
        assertEquals(EMAIL, usuario.path("email").asText());
        assertEquals(401, enviar(requisicao("usuarioSession").GET().build()).statusCode());
    }

    @Test
    void rejeitaCredenciaisInvalidasSemEmitirCookieDeSessao() throws Exception {
        for (var login : new HttpResponse<?>[] {
                login(EMAIL, "senha-incorreta"), login("ausente@example.com", "senha-valida")}) {
            assertEquals(401, login.statusCode());
            assertTrue(login.headers().allValues("Set-Cookie").stream()
                    .noneMatch(value -> value.startsWith("JSESSIONID=")));
        }
    }

    private HttpResponse<String> login(String email, String senha) throws Exception {
        String body = mapper.writeValueAsString(Map.of("email", email, "senha", senha));
        return enviar(requisicao("usuarioLogin")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build());
    }

    private HttpRequest.Builder requisicao(String endpoint) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/MedScan/usuario/" + endpoint));
    }

    private HttpResponse<String> enviar(HttpRequest request) throws Exception {
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }
}