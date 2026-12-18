import prisma from "../db/prisma";
import { Usuario } from "../../generated/prisma";
import type { Endereco } from '../validators/userValidator';
import bcrypt from "bcryptjs";

export type UsuarioSemSenha = Omit<Usuario, "senha">; //Não retornar a senha

const usuarioService = {
    async criarRestaurante(
      responsavel: { nome: string; email: string; senha: string },
      restaurante: { nome: string; cnpj: string; endereco: string; descricao: string },
    ) {
      return prisma.usuario.create({
        data: {
          nome: responsavel.nome,
          email: responsavel.email,
          senha: await bcrypt.hash(responsavel.senha, 10),
          role: 'ROLE_RESTAURANTE',
          estabelecimentos: { create: restaurante },
        },
        select: { id: true, email: true, role: true, estabelecimentos: { select: { id: true } } },
      });
    },

    salvarEndereco(usuarioId: number, endereco: Endereco) {
      return prisma.enderecoCliente.upsert({
        where: { usuarioId },
        create: { usuarioId, ...endereco },
        update: endereco,
        select: { cidade: true, bairro: true, rua: true, numero: true },
      });
    },

    async createUsuario(data: {nome: string, email: string, senha: string, endereco?: Endereco}): Promise<UsuarioSemSenha> {
      const emailExists = await prisma.usuario.findUnique({
        where: {email: data.email}
      });

      if (emailExists) {
        throw new Error("Email já cadastrado.");
      };

      const hashedPassword = await bcrypt.hash(data.senha, 10);

      const novoUsuario = await prisma.usuario.create({
        data: {
            nome: data.nome,
            email: data.email,
            senha: hashedPassword,
            endereco: data.endereco ? { create: data.endereco } : undefined,
        },
      });

      const { senha, ...usuarioSemSenha} = novoUsuario;
      return usuarioSemSenha;
    }
};
    
export default usuarioService;

export const getUsuarioProfileService = async (usuarioId: number) => {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: {
      id: true,
      nome: true,
      email: true,
      role: true,
      endereco: { select: { cidade: true, bairro: true, rua: true, numero: true } },
      createdAt: true,
      updatedAt: true,
    }
  });

  if (!usuario) {
    throw new Error("Usuário não encontrado.");
  }

  return usuario;
}