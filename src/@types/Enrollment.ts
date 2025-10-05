import type { ICourse } from "./Course";

export type IEnrollment = {
    idMatricula: string;
    aluno: {
        idAluno: string;
        nomeAluno: string;
    };
    curso: ICourse;
}