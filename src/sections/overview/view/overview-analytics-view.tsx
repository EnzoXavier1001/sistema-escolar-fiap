import type { IPush } from 'src/@types/Push';

import { useState, useEffect } from 'react';

import Grid from '@mui/material/Grid';
import { Box, Card } from '@mui/material';
import Typography from '@mui/material/Typography';
import BarChartIcon from '@mui/icons-material/BarChart';

import { useAuth } from 'src/hooks/useAuth';

import { PushesService } from 'src/services/pushes';
import { StudentService } from 'src/services/student';
import { EnrollmentService } from 'src/services/enrollment';

import ilustrationImg from '../../../../public/assets/illustrations/illustration_seo.png'

type PushCardProps = {
  title: string;
  value: number | string;
  iconColor?: string;
  iconBgColor?: string;
};

export function OverviewAnalyticsView() {
  const { user, token } = useAuth();
  const [pushes, setPushes] = useState<IPush[]>([]);
  const [enrollments, setEnrollments] = useState<number>(0);
  const [students, setStudents] = useState<number>(0);

  useEffect(() => {
    async function fetchPushes() {
      try {
        const { data } = await PushesService.getAll(token!);
        console.log(data)
        setPushes(data);
      } catch (error) {
        console.error('Error fetching pushes:', error);
      }
    }
    fetchPushes();
    fetchEnrollments();
    fetchStudents();
  }, []);

  async function fetchEnrollments() {
    const { data } = await EnrollmentService.getAll(token!);
    setEnrollments(data.length);
  }

  async function fetchStudents() {
    const { data } = await StudentService.getAll();
    setStudents(data.length);
  }

const totalPushes = pushes
  .flatMap(push => push.push_to_send) 
  .filter(p => p.enviado)          
  .length;                     

  const pushesIcon = [
    { title: 'Total de push enviado', value: totalPushes, iconColor: '#00C853', iconBgColor: 'rgba(0, 200, 83, 0.1)' },
    { title: 'Alunos', value: students, iconColor: '#FFC107', iconBgColor: 'rgba(255, 193, 7, 0.1)' },
    { title: 'Matriculas', value: enrollments, iconColor: '#2979FF', iconBgColor: 'rgba(41, 121, 255, 0.1)' },
  ];

  return (
    <Box px={{ xs: 2, md: 4 }}>
      <Typography variant="h4" sx={{ mb: { xs: 3, md: 5 } }}>
        Olá, bem-vindo de volta{' '}
        <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>
          {user?.nomeProfessor}
        </Box>
      </Typography>

      <Card sx={{ display: 'flex', alignItems: 'center', marginBottom: 5, justifyContent: 'space-between', bgcolor: '#F1EDF9', p: { xs: 3, md: 4 }, borderRadius: 3, boxShadow: 'none', }} > <Box> <Typography variant="h5" sx={{ color: '#4B2E83', fontWeight: 700, lineHeight: 1.3, }} > Bem-vindo <br /> Ferramenta de Gestão </Typography> <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary', maxWidth: 340, }} > Nesta ferramenta você terá acesso à gestão da ferramenta </Typography> </Box> <Box component="img" src={ilustrationImg} alt="Ilustração de boas-vindas" sx={{ width: { xs: 120, md: 160 }, height: 'auto', }} /> </Card>

      <Grid container spacing={3}>
        {pushesIcon.map((push, index) => (
          <Grid size={4}key={index}>
            <Card
              sx={{
                p: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
              }}
            >
              <Box>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  {push.title}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {push.value}
                </Typography>
              </Box>

              <Box
                sx={{
                  bgcolor: push.iconBgColor,
                  color: push.iconColor,
                  borderRadius: '50%',
                  width: 60,
                  height: 60,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BarChartIcon sx={{ fontSize: 32 }} />
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
