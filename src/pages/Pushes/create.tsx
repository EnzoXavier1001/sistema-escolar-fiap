import { z } from 'zod';
import Swal from 'sweetalert2';
import { useParams } from 'react-router-dom';
import { useMemo, useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';

import { useAuth } from 'src/hooks/useAuth';

import { PushesService } from 'src/services/pushes';
import { CourseService } from 'src/services/courses';
import { StudentService } from 'src/services/student';
import { DashboardContent } from 'src/layouts/dashboard';

export function PushesCreate() {
  const { token } = useAuth();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [courses, setCourses] = useState<{ idCurso: number; tituloCurso: string }[]>([]);
  const [students, setStudents] = useState<{ idAluno: number; nomeAluno: string }[]>([]);

  const schema = useMemo(
    () =>
      z.object({
        titulo: z.string().nonempty('Informe o título'),
        mensagem: z.string().nonempty('Informe a mensagem'),
        idCurso: z.number().min(1, 'Selecione um curso'),
        ...(isEmergencyMode
          ? {}
          : {
              idAlunos: z.array(z.number()).min(1, 'Selecione ao menos um aluno'),
              dtInicio: z.string().nonempty('Informe a data de início'),
              dtTermino: z.string().nonempty('Informe a data de término'),
              frequenciaDiaria: z.string(),
            }),
      }),
    [isEmergencyMode]
  );

  type PushesSchema = z.infer<typeof schema>;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PushesSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      titulo: '',
      idAlunos: [],
      idCurso: 0,
      dtInicio: '',
      dtTermino: '',
      frequenciaDiaria: '1',
      mensagem: '',
    } as any,
  });

  useEffect(() => {
    async function fetchOptions() {
      const coursesResponse = await CourseService.getAll();
      setCourses(coursesResponse.data);
      const studentsResponse = await StudentService.getAll();
      setStudents(studentsResponse.data);
    }
    fetchOptions();
  }, [token]);

  useEffect(() => {
    async function fetchPushData() {
      if (isEditing) {
        const response = await PushesService.getById(id!, token!);
        const alunosIds = response.data.push_to_send.every((p: any) => p.para_toda_turma)
          ? [0]
          : response.data.push_to_send
              .filter((p: any) => !p.para_toda_turma)
              .map((p: any) => Number(p.idAluno));

        reset({
          ...response.data,
          idAlunos: alunosIds,
          idCurso: response.data.idCurso || 0,
          dtInicio: response.data.dtInicio?.slice(0, 10) || '',
          dtTermino: response.data.dtTermino?.slice(0, 10) || '',
        });
      }
    }

    fetchPushData();
  }, [id, isEditing, reset, token]);

  async function sendForm(data: PushesSchema) {
    try {
      const idAlunos =
        (data as any).idAlunos?.includes(0) ?? false
          ? students.map((s) => s.idAluno)
          : (data as any).idAlunos;

      const payload = {
        ...(idAlunos ? { alunos: idAlunos } : {}),
        idCurso: data.idCurso,
        dtInicio: (data as any).dtInicio,
        dtTermino: (data as any).dtTermino,
        frequenciaDiaria: (data as any).frequenciaDiaria,
        mensagem: data.mensagem,
        titulo: data.titulo,
      };

      if (isEditing) {
        await PushesService.update(id!, payload, token!);
        Swal.fire({ icon: 'success', title: 'Sucesso!', text: 'Push atualizado com sucesso!' });
      } else {
        await PushesService.create(payload, token!);
        Swal.fire({ icon: 'success', title: 'Sucesso!', text: 'Push cadastrado com sucesso!' });
        reset();
      }
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: error.response?.data?.errors?.[0] || 'Erro desconhecido',
      });
    }
  }

  async function sendEmergency(data: PushesSchema) {
    if (!data.titulo || !data.mensagem || !data.idCurso) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos obrigatórios',
        text: 'Preencha o título, mensagem e selecione o curso.',
      });
      return;
    }

    const confirm = await Swal.fire({
      title: 'Enviar push de emergência?',
      text: 'Esta ação enviará imediatamente um aviso para todos os alunos deste curso.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sim, enviar agora',
      cancelButtonText: 'Cancelar',
    });

    if (!confirm.isConfirmed) return;

    try {
      await PushesService.createPushEmergency(
        { titulo: data.titulo, mensagem: data.mensagem, idCurso: data.idCurso },
        token!
      );

      Swal.fire({
        icon: 'success',
        title: 'Push de Emergência Enviado!',
        text: 'Mensagem enviada para todos os alunos do curso selecionado.',
      });
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: error.response?.data?.errors?.[0] || 'Erro desconhecido',
      });
    }
  }

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {isEditing ? 'Editar Push' : isEmergencyMode ? 'Push de Emergência' : 'Cadastrar Push'}
        </Typography>

        <Button
          variant={isEmergencyMode ? 'outlined' : 'contained'}
          color="error"
          onClick={() => setIsEmergencyMode(!isEmergencyMode)}
        >
          🚨 {isEmergencyMode ? 'Voltar ao modo normal' : 'Modo Emergência'}
        </Button>
      </Box>

      <Card sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(isEmergencyMode ? sendEmergency : sendForm)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <Controller
                name="titulo"
                control={control}
                render={({ field }) => <TextField {...field} label="Título" fullWidth />}
              />
              {errors.titulo && <Typography color="error">{errors.titulo.message}</Typography>}
            </Grid>

            <Grid size={12}>
              <Controller
                name="idCurso"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel id="curso-label">Curso</InputLabel>
                    <Select {...field} labelId="curso-label" label="Curso" value={field.value}>
                      <MenuItem value={0} disabled>
                        Selecione um curso
                      </MenuItem>
                      {courses.map((c) => (
                        <MenuItem key={c.idCurso} value={c.idCurso}>
                          {c.tituloCurso}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.idCurso && <Typography color="error">{errors.idCurso.message}</Typography>}
            </Grid>

            {!isEmergencyMode && (
              <>
                <Grid size={12}>
                  <Controller
                    name="idAlunos"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth>
                        <InputLabel id="aluno-label">Aluno(s)</InputLabel>
                        <Select
                          {...field}
                          labelId="aluno-label"
                          multiple
                          value={field.value || []}
                          onChange={(event) => {
                            const value = event.target.value as number[];
                            if (value.includes(0)) field.onChange([0]);
                            else field.onChange(value.filter((v) => v !== 0));
                          }}
                          renderValue={(selected) =>
                            selected.includes(0)
                              ? 'Todos'
                              : students
                                  .filter((s) => selected.includes(s.idAluno))
                                  .map((s) => s.nomeAluno)
                                  .join(', ')
                          }
                        >
                          <MenuItem value={0}>Todos</MenuItem>
                          {students.map((s) => (
                            <MenuItem
                              key={s.idAluno}
                              value={s.idAluno}
                              disabled={field.value.includes(0)}
                            >
                              {s.nomeAluno}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  />
                  {errors.idAlunos && (
                    <Typography color="error">{errors.idAlunos.message}</Typography>
                  )}
                </Grid>

                <Grid size={12}>
                  <Controller
                    name="dtInicio"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="date"
                        label="Data Início"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                    )}
                  />
                  {errors.dtInicio && (
                    <Typography color="error">{errors.dtInicio.message}</Typography>
                  )}
                </Grid>

                <Grid size={12}>
                  <Controller
                    name="dtTermino"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="date"
                        label="Data Fim"
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      />
                    )}
                  />
                  {errors.dtTermino && (
                    <Typography color="error">{errors.dtTermino.message}</Typography>
                  )}
                </Grid>

                <Grid size={12}>
                  <Controller
                    name="frequenciaDiaria"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="number"
                        label="Avisos por dia"
                        fullWidth
                        inputProps={{ min: 1 }}
                      />
                    )}
                  />
                  {errors.frequenciaDiaria && (
                    <Typography color="error">{errors.frequenciaDiaria.message}</Typography>
                  )}
                </Grid>
              </>
            )}

            <Grid size={12}>
              <Controller
                name="mensagem"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Mensagem" fullWidth multiline rows={3} />
                )}
              />
              {errors.mensagem && (
                <Typography color="error">{errors.mensagem.message}</Typography>
              )}
            </Grid>

            <Grid
              size={12}
              textAlign="right"
              sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}
            >
              {!isEmergencyMode && (
                <Button type="submit" variant="contained" color="success">
                  {isEditing ? 'Atualizar' : 'Salvar'}
                </Button>
              )}

              <Button
                type="submit"
                variant="contained"
                color="error"
                onClick={() => setIsEmergencyMode(true)}
              >
                🚨 Enviar Emergência
              </Button>
            </Grid>
          </Grid>
        </form>
      </Card>
    </DashboardContent>
  );
}
