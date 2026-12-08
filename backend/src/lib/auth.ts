import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError } from "better-auth/api";
import { admin } from "better-auth/plugins";
import { env } from "../config/env";
import { getCollections } from "../db/collections";
import { getDb } from "../db/mongo";

// so emails deste dominio podem criar conta
export const INSTITUTIONAL_EMAIL_DOMAIN = "@ipvc.pt";

// configuracao do better auth: contas com email e palavra passe, guardadas no mongo
// as sessoes ficam num cookie e sao validadas em cada pedido
export const auth = betterAuth({
  baseURL: env.betterAuthUrl,
  secret: env.betterAuthSecret,
  // o frontend pode fazer pedidos de autenticacao
  trustedOrigins: [env.webOrigin],
  database: mongodbAdapter(getDb()),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  databaseHooks: {
    user: {
      create: {
        // corre antes de criar qualquer conta (registo ou criada pelo admin)
        // recusa emails que nao sejam do dominio institucional
        before: async (user) => {
          if (!user.email.toLowerCase().endsWith(INSTITUTIONAL_EMAIL_DOMAIN)) {
            throw new APIError("BAD_REQUEST", {
              code: "INVALID_EMAIL_DOMAIN",
              message: `Email não permitido. Utiliza um endereço terminado em ${INSTITUTIONAL_EMAIL_DOMAIN}.`,
            });
          }
          // a foto so pode ser definida pela rota /me/avatar, que valida a imagem
          return { data: { ...user, image: null } };
        },
      },
      delete: {
        after: async (user) => {
          await getCollections().avatars.deleteOne({ _id: user.id });
        },
      },
      update: {
        before: async (user) => {
          if (user.image !== undefined) {
            throw new APIError("BAD_REQUEST", {
              code: "IMAGE_NOT_ALLOWED",
              message: "Altera a fotografia na página de Perfil.",
            });
          }
          // garante que a alteracao de email tambem respeita o dominio institucional
          if (
            typeof user.email === "string" &&
            !user.email.toLowerCase().endsWith(INSTITUTIONAL_EMAIL_DOMAIN)
          ) {
            throw new APIError("BAD_REQUEST", {
              code: "INVALID_EMAIL_DOMAIN",
              message: `Email não permitido. Utiliza um endereço terminado em ${INSTITUTIONAL_EMAIL_DOMAIN}.`,
            });
          }
        },
      },
    },
  },
  // plugin admin do better auth: junta o campo role ao utilizador
  // e da ao admin rotas para listar utilizadores e mudar papeis
  // contas novas ficam sempre como student
  plugins: [admin({ defaultRole: "student", adminRoles: ["admin"] })],
  // campos extra do utilizador, alem dos que o better auth ja tem
  // podem ser alterados pelo proprio utilizador com o updateUser
  user: {
    additionalFields: {
      studentNumber: {
        type: "string",
        required: false,
      },
      courseId: {
        type: "string",
        required: false,
      },
      curricularYear: {
        type: "number",
        required: false,
      },
      isWorkingStudent: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      // true depois de o aluno acabar a configuracao inicial
      onboardingCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      acceptedTermsAt: {
        type: "date",
        required: false,
      },
    },
  },
});
