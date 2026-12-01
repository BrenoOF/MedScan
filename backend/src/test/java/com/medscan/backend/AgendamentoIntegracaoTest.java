package com.medscan.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@EnabledIfEnvironmentVariable(named = "MEDSCAN_AGENDAMENTO_TEST_URL", matches = ".+")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=${MEDSCAN_AGENDAMENTO_TEST_URL}",
        "spring.datasource.username=${MEDSCAN_AGENDAMENTO_TEST_USERNAME}",
        "spring.datasource.password=${MEDSCAN_AGENDAMENTO_TEST_PASSWORD}"
})
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class AgendamentoIntegracaoTest {

    private static final String SENHA = "senha-de-teste";
    private static final long UBS_A = 9000001L;
    private static final long UBS_B = 9000002L;
    private static final long SERVICO_A = 101L;
    private static final long SERVICO_B = 102L;
    private static final long ATENDENTE_A = 11L;

    @LocalServerPort
    private int port;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ObjectMapper mapper;

    @Autowired
    private PasswordEncoder encoder;

    @BeforeAll
    void prepararBancoIsolado() {
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM usuario", Integer.class),
                "Use um banco de teste vazio e separado para os agendamentos.");
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM unidadesaude", Integer.class),
                "Use um banco de teste vazio e separado para os agendamentos.");

        jdbc.update("INSERT INTO funcao (id, nome) VALUES (901, 'Paciente'), (902, 'Atendente'), (903, 'Admin')");
        jdbc.update("""
                INSERT INTO nivelacesso (id, funcaoid, descricao)
                VALUES (901, 901, 'Paciente'), (902, 902, 'Atendente'), (903, 903, 'Admin')
                """);

        String senha = encoder.encode(SENHA);
        jdbc.update("""
                INSERT INTO usuario (id, email, senha, nome, nivelacessoid)
                VALUES (11, 'paciente-a@example.invalid', ?, 'Paciente A', 901),
                       (12, 'paciente-b@example.invalid', ?, 'Paciente B', 901),
                       (21, 'atendente-a@example.invalid', ?, 'Atendente A', 902),
                       (22, 'atendente-b@example.invalid', ?, 'Atendente B', 902),
                       (31, 'admin@example.invalid', ?, 'Administrador', 903)
                """, senha, senha, senha, senha, senha);

        jdbc.update("""
                INSERT INTO endereco (id, uf, cep, numero, bairro, cidade, logradouro)
                VALUES (11, 'SP', '16400000', '1', 'Centro', 'Lins', 'Rua Paciente A'),
                       (12, 'SP', '16400000', '2', 'Centro', 'Lins', 'Rua Paciente B'),
                       (21, 'SP', '16400000', '3', 'Centro', 'Lins', 'Rua UBS A'),
                       (22, 'SP', '16400000', '4', 'Centro', 'Lins', 'Rua UBS B')
                """);
        jdbc.update("INSERT INTO unidadesaude (cnes, enderecoid, nome) VALUES (?, 21, 'UBS A'), (?, 22, 'UBS B')",
                UBS_A, UBS_B);
        jdbc.update("""
                INSERT INTO paciente (id, datanascimento, enderecoid, usuarioid, cpf, genero)
                VALUES (11, '2000-01-01', 11, 11, '00000000001', 'Outro'),
                       (12, '2000-01-01', 12, 12, '00000000002', 'Outro')
                """);
        jdbc.update("INSERT INTO atendente (id, unidadesaudeid, usuarioid) VALUES (?, ?, 21), (12, ?, 22)",
                ATENDENTE_A, UBS_A, UBS_B);
        jdbc.update("INSERT INTO tipoagendamento (id, descricao) VALUES (11, 'Consulta')");
        jdbc.update("INSERT INTO tiposervico (id, tipoagendamentoid, unidadesaudeid) VALUES (?, 11, ?), (?, 11, ?)",
                SERVICO_A, UBS_A, SERVICO_B, UBS_B);
    }

    @Test
    void criaPendenteEAplicaEscopoPorPacienteEUnidade() throws Exception {
        HttpClient pacienteA = login("paciente-a");
        HttpClient pacienteB = login("paciente-b");
        HttpClient atendenteA = login("atendente-a");
        HttpClient atendenteB = login("atendente-b");
        HttpClient admin = login("admin");

        assertEquals(SERVICO_A, post(pacienteA, "/tipoServico/listarPorUnidade", Map.of("unidadeId", UBS_A), 200)
                .path("tipoServico").get(0).path("id").asLong());
        post(pacienteA, "/agendamento/agendamentoNew", solicitacao(UBS_A, SERVICO_B), 400);

        long pedidoA = criar(pacienteA, UBS_A, SERVICO_A);
        long pedidoB = criar(pacienteB, UBS_B, SERVICO_B);
        assertEquals(Set.of(pedidoA), ids(enviar(pacienteA, "/agendamento/agendamentoPacienteList", null, 200)));
        assertEquals(Set.of(pedidoB), ids(enviar(pacienteB, "/agendamento/agendamentoPacienteList", null, 200)));
        JsonNode filaA = post(atendenteA, "/agendamento/porUnidade", Map.of(), 200);
        assertEquals(Set.of(pedidoA), ids(filaA));
        assertEquals("Motivo de teste", filaA.path("agendamentos").get(0).path("descricaoBuscaAtiva").asText());
        assertEquals(Set.of(pedidoB), ids(post(atendenteB, "/agendamento/porUnidade", Map.of(), 200)));
        JsonNode filaAdmin = post(admin, "/agendamento/porUnidade", Map.of(), 200);
        assertEquals(Set.of(pedidoA, pedidoB), ids(filaAdmin));
        filaAdmin.path("agendamentos").forEach(registro -> assertTrue(!registro.hasNonNull("descricaoBuscaAtiva")));
        assertEquals(2, jdbc.queryForObject("SELECT COUNT(*) FROM busca_ativa", Integer.class));

        post(admin, "/agendamento/alterarStatus", Map.of("id", pedidoA, "status", "AGENDADO"), 403);
        post(atendenteB, "/agendamento/alterarStatus", Map.of("id", pedidoA, "status", "AGENDADO"), 403);
        assertEquals("Agendado", alterarStatus(atendenteA, pedidoA, "AGENDADO", 200));
        assertEquals(ATENDENTE_A, jdbc.queryForObject("SELECT atendenteid FROM agendamento WHERE id = ?", Long.class,
                pedidoA));
        post(atendenteA, "/agendamento/alterarStatus", Map.of("id", pedidoA, "status", "REJEITADO"), 409);
        assertEquals("Rejeitado", alterarStatus(atendenteB, pedidoB, "REJEITADO", 200));
        assertNull(jdbc.queryForObject("SELECT atendenteid FROM agendamento WHERE id = ?", Long.class, pedidoB));
    }

    private long criar(HttpClient paciente, long unidade, long servico) throws Exception {
        JsonNode agendamento = post(paciente, "/agendamento/agendamentoNew", solicitacao(unidade, servico), 201)
                .path("agendamento");
        assertEquals("PENDENTE", agendamento.path("status").asText());
        assertEquals(unidade, agendamento.path("unidadeSaude").path("cnes").asLong());
        assertEquals(servico, agendamento.path("tipoServico").path("id").asLong());
        long id = agendamento.path("id").asLong();
        assertNull(jdbc.queryForObject("SELECT atendenteid FROM agendamento WHERE id = ?", Long.class, id));
        return id;
    }

    private String alterarStatus(HttpClient atendente, long id, String status, int codigo) throws Exception {
        JsonNode resultado = post(atendente, "/agendamento/alterarStatus", Map.of("id", id, "status", status), codigo);
        assertEquals(status, resultado.path("agendamento").path("status").asText());
        return jdbc.queryForObject("SELECT status FROM agendamento WHERE id = ?", String.class, id);
    }

    private Map<String, Object> solicitacao(long unidade, long servico) {
        return Map.of(
                "unidadeCnes", unidade,
                "tipoServicoId", servico,
                "diaAgendamento", LocalDate.now().plusDays(2).toString(),
                "horaAgendamento", "10:00",
                "escalaDor", 2,
                "sintomas", "",
                "descricaoBuscaAtiva", "Motivo de teste"
        );
    }

    private Set<Long> ids(JsonNode resposta) {
        Set<Long> ids = new HashSet<>();
        resposta.path("agendamentos").forEach(registro -> ids.add(registro.path("id").asLong()));
        return ids;
    }

    private HttpClient login(String usuario) throws Exception {
        HttpClient client = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        post(client, "/usuario/usuarioLogin", Map.of("email", usuario + "@example.invalid", "senha", SENHA), 200);
        return client;
    }

    private JsonNode post(HttpClient client, String endpoint, Map<String, ?> corpo, int codigo) throws Exception {
        return enviar(client, endpoint, corpo, codigo);
    }

    private JsonNode enviar(HttpClient client, String endpoint, Map<String, ?> corpo, int codigo) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/MedScan" + endpoint));
        if (corpo == null) {
            request.GET();
        } else {
            request.header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(corpo)));
        }
        var response = client.send(request.build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(codigo, response.statusCode(), () -> endpoint + " " + response.body());
        return mapper.readTree(response.body());
    }
}
