import { join } from "node:path";

const BUILD_DIR = join(import.meta.dir, "../../../frontend/build");
// caminhos tratados pelas rotas da api, nunca pelo frontend
const BACKEND_PATHS = ["/api", "/socket.io", "/docs"];

function isBackendPath(pathname: string): boolean {
  return BACKEND_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

// lista os ficheiros do build uma vez no arranque
// so os ficheiros desta lista podem ser servidos
async function listBuildFiles(): Promise<Set<string>> {
  if (!(await Bun.file(join(BUILD_DIR, "index.html")).exists())) return new Set();
  const files = await Array.fromAsync(new Bun.Glob("**/*").scan({ cwd: BUILD_DIR, dot: true }));
  return new Set(files.map((file) => `/${file.replaceAll("\\", "/")}`));
}

// em producao o backend tambem serve o frontend, para ficarem no mesmo endereco
// devolve undefined quando o pedido e para a api ou quando o frontend nao foi compilado
export async function createFrontendHandler() {
  const files = await listBuildFiles();

  return (request: Request): Response | undefined => {
    if (files.size === 0 || (request.method !== "GET" && request.method !== "HEAD")) return;

    const { pathname } = new URL(request.url);
    if (isBackendPath(pathname)) return;

    if (files.has(pathname)) {
      // os ficheiros em immutable tem um hash no nome, por isso nunca mudam
      const isImmutable = pathname.startsWith("/_app/immutable/");
      return new Response(Bun.file(join(BUILD_DIR, pathname)), {
        headers: {
          "Cache-Control": isImmutable ? "public, max-age=31536000, immutable" : "no-cache",
        },
      });
    }

    if (pathname.startsWith("/_app/")) return new Response("Not found", { status: 404 });

    // as paginas sao todas abertas pelo index.html, que escolhe a rota no browser
    return new Response(Bun.file(join(BUILD_DIR, "index.html")), {
      headers: { "Cache-Control": "no-cache" },
    });
  };
}
