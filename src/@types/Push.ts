import type { ICourse } from "./Course";

export interface IPushToSend {
  idPushToSend: string;
  idPush: string;
  idAluno: string | null;
  para_toda_turma: boolean;
  enviado: boolean;
  enviado_em: string | null;
  created_at: string;
  updated_at: string;
}

export interface IPush {
  idPush: string;
  idCurso: string;
  dtInicio: string;
  dtTermino: string;
  cron: string;
  titulo: string;
  mensagem: string;
  ativo: boolean;
  created_at: string;
  updated_at: string;
  curso: ICourse;
  push_to_send: IPushToSend[];
}
