
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.sql.*;

public class FactoryIQServer {

    private static final String DB_URL = "jdbc:sqlite:factoryiq.db";

    public static void main(String[] args) throws Exception {
        Class.forName("org.sqlite.JDBC");
        initializeDatabase();

        HttpServer server = HttpServer.create(
            new InetSocketAddress(8080), 0
        );

        server.createContext("/api/dashboard", exchange -> {
            send(exchange, """
                {
                  "activeProjects": 24,
                  "productionOutput": 8420,
                  "qualityScore": 96.8,
                  "openIssues": 12
                }
                """);
        });

        server.createContext("/api/projects", exchange -> {
            try {
                String method = exchange.getRequestMethod();

                if ("GET".equals(method)) {
                    send(exchange, getProjects());
                } else if ("POST".equals(method)) {
                    String body = new String(
                        exchange.getRequestBody().readAllBytes(),
                        StandardCharsets.UTF_8
                    );

                    String name = getJsonValue(body, "name");
                    String manager = getJsonValue(body, "manager");
                    String status = getJsonValue(body, "status");
                    String progressText = getJsonValue(body, "progress");

                    if (name.isBlank()) {
                        send(exchange, "{\"error\":\"Project name required\"}");
                        return;
                    }

                    int progress = 0;
                    try {
                        progress = Integer.parseInt(progressText);
                    } catch (NumberFormatException ignored) {}

                    try (Connection con = DriverManager.getConnection(DB_URL);
                         PreparedStatement ps = con.prepareStatement(
                             "INSERT INTO projects(name,manager,status,progress) VALUES(?,?,?,?)"
                         )) {
                        ps.setString(1, name);
                        ps.setString(2, manager);
                        ps.setString(3, status);
                        ps.setInt(4, progress);
                        ps.executeUpdate();
                    }

                    send(exchange, "{\"message\":\"Project added successfully\"}");
                } else {
                    send(exchange, "{\"error\":\"Method not supported\"}");
                }

            } catch (Exception e) {
                e.printStackTrace();
                send(exchange, "{\"error\":\"Request failed\"}");
            }
        });

        server.start();

        System.out.println("FactoryIQ Backend Started!");
        System.out.println("API: http://localhost:8080");
        System.out.println("Database: factoryiq.db");
    }

    private static void initializeDatabase() throws SQLException {
        try (Connection con = DriverManager.getConnection(DB_URL);
             Statement st = con.createStatement()) {

            st.execute("""
                CREATE TABLE IF NOT EXISTS projects (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    manager TEXT,
                    status TEXT,
                    progress INTEGER
                )
            """);

            try (ResultSet rs = st.executeQuery(
                "SELECT COUNT(*) FROM projects"
            )) {
                rs.next();

                if (rs.getInt(1) == 0) {
                    st.executeUpdate("""
                        INSERT INTO projects(name,manager,status,progress)
                        VALUES
                        ('Plant Optimization','John Smith','On Track',85),
                        ('Quality Improvement','Sarah Lee','In Progress',62),
                        ('Supply Chain Upgrade','David Kumar','Review',40)
                    """);
                }
            }
        }
    }

    private static String getProjects() throws SQLException {
        StringBuilder json = new StringBuilder("[");
        boolean first = true;

        try (Connection con = DriverManager.getConnection(DB_URL);
             Statement st = con.createStatement();
             ResultSet rs = st.executeQuery("SELECT * FROM projects")) {

            while (rs.next()) {
                if (!first) json.append(",");
                first = false;

                json.append("{")
                    .append("\"id\":").append(rs.getInt("id")).append(",")
                    .append("\"name\":\"").append(escape(rs.getString("name"))).append("\",")
                    .append("\"manager\":\"").append(escape(rs.getString("manager"))).append("\",")
                    .append("\"status\":\"").append(escape(rs.getString("status"))).append("\",")
                    .append("\"progress\":").append(rs.getInt("progress"))
                    .append("}");
            }
        }

        return json.append("]").toString();
    }

    private static String getJsonValue(String json, String key) {
        String search = "\"" + key + "\"";
        int start = json.indexOf(search);
        if (start < 0) return "";

        start = json.indexOf(":", start) + 1;
        while (start < json.length() && Character.isWhitespace(json.charAt(start))) {
            start++;
        }

        if (start >= json.length()) return "";

        if (json.charAt(start) == '"') {
            int end = json.indexOf('"', start + 1);
            return end < 0 ? "" : json.substring(start + 1, end);
        }

        int end = start;
        while (end < json.length() &&
               json.charAt(end) != ',' && json.charAt(end) != '}') {
            end++;
        }

        return json.substring(start, end).trim();
    }

    private static String escape(String value) {
        if (value == null) return "";

        return value.replace("\\", "\\\\")
                    .replace("\"", "\\\"");
    }

    private static void send(
        HttpExchange exchange, String response
    ) throws IOException {

        exchange.getResponseHeaders().set(
            "Content-Type", "application/json; charset=UTF-8"
        );
        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Origin", "*"
        );
        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Methods", "GET, POST, OPTIONS"
        );
        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Headers", "Content-Type"
        );

        if ("OPTIONS".equals(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(200, bytes.length);

        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }
}
