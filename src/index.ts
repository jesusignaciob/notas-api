import express from "express";
import routes from "./api/routes";
import { errorHandler } from "./api/middleware";
import { getDb } from "./core/db";

const PORT = parseInt(process.env.PORT || "3000", 10);
const app = express();

app.use(express.json());

// Inicializar DB al arrancar
getDb();

// Archivos estáticos (UI)
app.use(express.static("src/public"));

// Routes
app.use("/api/v1", routes);

// Error handler (debe ir al final)
app.use(errorHandler);

// Solo iniciar el server si NO estamos en modo test
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Notas API corriendo en http://localhost:${PORT}`);
    console.log(`Endpoints: /api/v1/auth/*, /api/v1/notas/*`);
  });
}

export default app;
